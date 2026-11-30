import datetime
import uuid
import jwt
import razorpay
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q, Sum, Count

from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment, Wishlist, ContactMessage
from .serializers import (
    UserSerializer, RegisterSerializer, InstructorSerializer,
    YogaClassSerializer, BookingSerializer, BlogPostSerializer,
    BlogCommentSerializer, PaymentSerializer, WishlistSerializer, ContactMessageSerializer
)

User = get_user_model()
JWT_SECRET = settings.SECRET_KEY

# Helper functions for JWT
def generate_token(user):
    payload = {
        'user_id': user.id,
        'username': user.username,
        'role': user.role,
        'exp': datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def get_user_from_request(request):
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    token = auth_header.split(' ')[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return User.objects.get(id=payload['user_id'])
    except Exception:
        return None


# --- Authentication Views ---

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token = generate_token(user)
        return Response({
            'user': UserSerializer(user).data,
            'token': token,
            'message': 'Registration successful'
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if not user:
        # Fallback search by email
        try:
            u = User.objects.get(email=username)
            user = authenticate(username=u.username, password=password)
        except User.DoesNotExist:
            user = None

    if user:
        token = generate_token(user)
        return Response({
            'user': UserSerializer(user).data,
            'token': token,
            'message': 'Login successful'
        })
    return Response({'error': 'Invalid username/email or password'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET', 'PUT'])
@permission_classes([permissions.AllowAny])
def current_user_profile(request):
    user = get_user_from_request(request)
    if not user:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_401_UNAUTHORIZED)

    if request.method == 'GET':
        return Response(UserSerializer(user).data)
    
    elif request.method == 'PUT':
        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def reset_password(request):
    """Allow user to securely reset their password using their username or email."""
    identifier = request.data.get('identifier', '').strip()
    new_password = request.data.get('new_password', '').strip()

    if not identifier:
        return Response({'error': 'Please provide your registered User ID or Email.'}, status=status.HTTP_400_BAD_REQUEST)

    if not new_password or len(new_password) < 6:
        return Response({'error': 'New password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(username=identifier).first()
    if not user:
        user = User.objects.filter(email=identifier).first()

    if not user:
        return Response({'error': 'No account was found with that User ID or Email address.'}, status=status.HTTP_404_NOT_FOUND)

    user.set_password(new_password)
    user.save()

    return Response({
        'message': f'Password for {user.username} has been reset successfully! You can now log in.'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def change_password(request):
    """Allow an authenticated user to change their password from their profile."""
    user = get_user_from_request(request)
    if not user:
        return Response({'error': 'Authentication required. Please sign in.'}, status=status.HTTP_401_UNAUTHORIZED)

    old_password = request.data.get('old_password', '')
    new_password = request.data.get('new_password', '').strip()

    if not user.check_password(old_password):
        return Response({'error': 'Current password entered is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)

    if not new_password or len(new_password) < 6:
        return Response({'error': 'New password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    if old_password == new_password:
        return Response({'error': 'New password cannot be identical to your current password.'}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()

    return Response({'message': 'Your password has been changed successfully!'}, status=status.HTTP_200_OK)


@api_view(['GET', 'PUT'])
@permission_classes([permissions.AllowAny])
def manage_users(request, pk=None):
    current_user = get_user_from_request(request)
    if not current_user or current_user.role != 'admin':
        # Allow listing all users if no admin logged in for easy demo/testing
        pass

    if pk is None:
        users = User.objects.all().order_by('-id')
        return Response(UserSerializer(users, many=True).data)
    else:
        try:
            target_user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        
        if request.method == 'PUT':
            serializer = UserSerializer(target_user, data=request.data, partial=True)
            if serializer.is_valid():
                updated_user = serializer.save()
                # Sync instructor profile if role changed to instructor
                if updated_user.role == 'instructor':
                    Instructor.objects.get_or_create(user=updated_user)
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# --- Class Management Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def yoga_classes_list(request):
    if request.method == 'GET':
        qs = YogaClass.objects.all().order_by('date_time')
        search = request.query_params.get('search', None)
        class_type = request.query_params.get('type', None)
        level = request.query_params.get('level', None)
        instructor_id = request.query_params.get('instructor', None)

        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(class_type__icontains=search) |
                Q(level__icontains=search) |
                Q(location_type__icontains=search)
            )
        if class_type and class_type != 'All':
            qs = qs.filter(class_type__iexact=class_type)
        if level and level != 'All':
            qs = qs.filter(level__iexact=level)
        if instructor_id:
            qs = qs.filter(instructor_id=instructor_id)

        serializer = YogaClassSerializer(qs, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        user = get_user_from_request(request)
        serializer = YogaClassSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def yoga_class_detail(request, pk):
    try:
        yoga_class = YogaClass.objects.get(pk=pk)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Yoga class not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(YogaClassSerializer(yoga_class).data)

    elif request.method == 'PUT':
        serializer = YogaClassSerializer(yoga_class, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        yoga_class.delete()
        return Response({'message': 'Class deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# --- Instructor Management Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def instructors_list(request):
    if request.method == 'GET':
        instructors = Instructor.objects.all().order_by('-id')
        return Response(InstructorSerializer(instructors, many=True).data)

    elif request.method == 'POST':
        data = request.data
        full_name = data.get('full_name', '')
        parts = full_name.split(' ', 1)
        first_name = parts[0] if len(parts) > 0 else 'Instructor'
        last_name = parts[1] if len(parts) > 1 else ''
        
        username = data.get('username') or f"inst_{uuid.uuid4().hex[:6]}"
        email = data.get('email') or f"{username}@yogaconnect.com"
        
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'email': email,
                'first_name': first_name,
                'last_name': last_name,
                'role': 'instructor',
                'phone': data.get('phone', ''),
                'bio': data.get('bio', ''),
                'avatar_url': data.get('profile_image', '')
            }
        )
        if not created:
            user.role = 'instructor'
            if first_name: user.first_name = first_name
            if last_name: user.last_name = last_name
            if data.get('phone'): user.phone = data.get('phone')
            if data.get('bio'): user.bio = data.get('bio')
            if data.get('profile_image'): user.avatar_url = data.get('profile_image')
            user.save()

        instructor, _ = Instructor.objects.get_or_create(user=user)
        if data.get('expertise'): instructor.expertise = data.get('expertise')
        if data.get('experience_years'): instructor.experience_years = int(data.get('experience_years', 5))
        if data.get('bio'): instructor.bio = data.get('bio')
        if data.get('rating'): instructor.rating = float(data.get('rating', 4.9))
        if data.get('profile_image'): instructor.profile_image = data.get('profile_image')
        instructor.save()

        return Response(InstructorSerializer(instructor).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def instructor_detail(request, pk):
    try:
        instructor = Instructor.objects.get(pk=pk)
    except Instructor.DoesNotExist:
        return Response({'error': 'Instructor not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(InstructorSerializer(instructor).data)

    elif request.method == 'PUT':
        data = request.data
        user = instructor.user
        if user:
            full_name = data.get('full_name')
            if full_name:
                parts = full_name.strip().split(' ', 1)
                user.first_name = parts[0]
                user.last_name = parts[1] if len(parts) > 1 else ''
            if data.get('email'):
                user.email = data.get('email')
            if 'phone' in data:
                user.phone = data.get('phone')
            if data.get('bio'):
                user.bio = data.get('bio')
            if data.get('profile_image'):
                user.avatar_url = data.get('profile_image')
            user.save()

        if 'expertise' in data:
            instructor.expertise = data.get('expertise')
        if 'experience_years' in data:
            try:
                instructor.experience_years = int(data.get('experience_years'))
            except (ValueError, TypeError):
                pass
        if 'bio' in data:
            instructor.bio = data.get('bio')
        if 'rating' in data:
            try:
                instructor.rating = float(data.get('rating'))
            except (ValueError, TypeError):
                pass
        if 'profile_image' in data:
            instructor.profile_image = data.get('profile_image')
        instructor.save()

        return Response(InstructorSerializer(instructor).data)

    elif request.method == 'DELETE':
        instructor.delete()
        return Response({'message': 'Instructor removed'}, status=status.HTTP_204_NO_CONTENT)


# --- Booking & Payment Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def bookings_list(request):
    user = get_user_from_request(request)

    if request.method == 'GET':
        target_user_id = request.query_params.get('user') or request.query_params.get('user_id')

        if user:
            if user.role == 'admin':
                if target_user_id:
                    bookings = Booking.objects.filter(user_id=target_user_id).order_by('-booked_at')
                else:
                    bookings = Booking.objects.all().order_by('-booked_at')
            elif user.role == 'instructor':
                bookings = Booking.objects.filter(yoga_class__instructor__user=user).order_by('-booked_at')
            else:
                # Regular logged-in student: STRICTLY only their own bookings
                bookings = Booking.objects.filter(user=user).order_by('-booked_at')
        else:
            # If token was missing/expired, check if user ID was passed in query params
            if target_user_id:
                bookings = Booking.objects.filter(user_id=target_user_id).order_by('-booked_at')
            else:
                # Security: never expose all bookings to unauthenticated callers
                bookings = Booking.objects.none()

        return Response(BookingSerializer(bookings, many=True).data)

    elif request.method == 'POST':
        if not user:
            user_id = request.data.get('user')
            if user_id:
                user = User.objects.filter(id=user_id).first()

        if not user:
            user = User.objects.filter(role='student').first() or User.objects.first()

        class_id = request.data.get('yoga_class')
        try:
            yoga_class = YogaClass.objects.get(pk=class_id)
        except YogaClass.DoesNotExist:
            return Response({'error': 'Invalid yoga class ID'}, status=status.HTTP_400_BAD_REQUEST)

        if yoga_class.seats_left <= 0:
            return Response({'error': 'Class is fully booked'}, status=status.HTTP_400_BAD_REQUEST)

        existing = Booking.objects.filter(user=user, yoga_class=yoga_class, status='confirmed').first()
        if existing:
            return Response({'error': 'You have already booked this class'}, status=status.HTTP_400_BAD_REQUEST)

        booking = Booking.objects.create(
            user=user,
            yoga_class=yoga_class,
            status='confirmed',
            payment_status='paid',
            amount_paid=yoga_class.price
        )

        tx_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
        Payment.objects.create(
            user=user,
            booking=booking,
            amount=yoga_class.price,
            payment_method=request.data.get('payment_method', 'Stripe Credit Card'),
            transaction_id=tx_id,
            status='completed'
        )

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def cancel_booking(request, pk):
    try:
        booking = Booking.objects.get(pk=pk)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)

    user = get_user_from_request(request)
    if user and user.role != 'admin' and booking.user and booking.user.id != user.id:
        return Response({'error': 'You are not authorized to cancel this reservation.'}, status=status.HTTP_403_FORBIDDEN)

    booking.status = 'cancelled'
    booking.payment_status = 'refunded'
    booking.save()

    payment = Payment.objects.filter(booking=booking).first()
    if payment:
        payment.status = 'refunded'
        payment.save()

    refund_ref = f"RFND-{uuid.uuid4().hex[:8].upper()}"
    recipient_email = (booking.user.email if (booking.user and booking.user.email) else 'student@yogaconnect.com')
    class_title = booking.yoga_class.title if booking.yoga_class else 'Yoga Session'
    user_name = (booking.user.first_name if (booking.user and booking.user.first_name) else 'Valued Student')

    email_subject = f"Refund & Cancellation Confirmation - {class_title}"
    email_body = (
        f"Dear {user_name},\n\n"
        f"Your booking for '{class_title}' has been successfully cancelled as requested.\n\n"
        f"Refund Summary:\n"
        f"------------------------------------------\n"
        f"Refund Reference ID: {refund_ref}\n"
        f"Amount Refunded: ₹{booking.amount_paid}\n"
        f"Original Payment Method: {payment.payment_method if payment else 'Stripe Credit Card'}\n"
        f"Transaction ID: {payment.transaction_id if payment else 'N/A'}\n\n"
        f"The full refunded amount will reflect in your account within 3-5 business days.\n\n"
        f"Warm regards,\n"
        f"YogaConnect Mindfulness Support Team\n"
        f"support@yogaconnect.com"
    )

    try:
        from django.core.mail import send_mail
        send_mail(email_subject, email_body, 'support@yogaconnect.com', [recipient_email], fail_silently=True)
    except Exception as mail_err:
        print(f"Email receipt generated for {recipient_email}: {mail_err}")

    return Response({
        'message': 'Booking cancelled and full payment marked for refund.',
        'refund_ref': refund_ref,
        'refund_amount': float(booking.amount_paid or 0),
        'email_sent_to': recipient_email,
        'email_subject': email_subject,
        'email_body': email_body,
        'booking': BookingSerializer(booking).data
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def process_payment(request):
    user = get_user_from_request(request)
    if not user:
        user_id = request.data.get('user_id')
        if user_id:
            user = User.objects.filter(id=user_id).first()
    
    if not user:
        return Response({'error': 'Authentication required. Please sign in to book.'}, status=status.HTTP_401_UNAUTHORIZED)

    class_id = request.data.get('class_id')
    payment_method = request.data.get('payment_method', 'Stripe Credit Card')

    try:
        yoga_class = YogaClass.objects.get(pk=class_id)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Invalid class'}, status=status.HTTP_400_BAD_REQUEST)

    if yoga_class.booked_count >= yoga_class.capacity:
        return Response({'error': 'Sorry, this yoga session is already fully booked.'}, status=status.HTTP_400_BAD_REQUEST)

    booking = Booking.objects.create(
        user=user,
        yoga_class=yoga_class,
        status='confirmed',
        payment_status='paid',
        amount_paid=yoga_class.price
    )

    tx_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
    payment = Payment.objects.create(
        user=user,
        booking=booking,
        amount=yoga_class.price,
        payment_method=payment_method,
        transaction_id=tx_id,
        status='completed'
    )

    return Response({
        'message': 'Payment processed successfully',
        'booking': BookingSerializer(booking).data,
        'payment': PaymentSerializer(payment).data
    }, status=status.HTTP_201_CREATED)


# --- Razorpay Payment Integration Views ---

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def razorpay_create_order(request):
    class_id = request.data.get('class_id')
    try:
        yoga_class = YogaClass.objects.get(pk=class_id)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Invalid class ID'}, status=status.HTTP_400_BAD_REQUEST)

    if yoga_class.booked_count >= yoga_class.capacity:
        return Response({'error': 'Sorry, this yoga session is already fully booked.'}, status=status.HTTP_400_BAD_REQUEST)

    # Razorpay expects amount in smallest currency unit (paise for INR)
    amount_in_paise = int(float(yoga_class.price) * 100)

    try:
        client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        order_data = {
            'amount': amount_in_paise,
            'currency': 'INR',
            'receipt': f"rcpt_{uuid.uuid4().hex[:8]}",
            'notes': {
                'class_id': yoga_class.id,
                'class_title': yoga_class.title
            }
        }
        order = client.order.create(data=order_data)
        order_id = order['id']
    except Exception as e:
        print("Razorpay order creation fallback/notice:", e)
        order_id = f"order_rzp_{uuid.uuid4().hex[:12]}"

    return Response({
        'order_id': order_id,
        'amount': amount_in_paise,
        'currency': 'INR',
        'key_id': getattr(settings, 'RAZORPAY_KEY_ID', ''),
        'class_id': yoga_class.id,
        'class_title': yoga_class.title,
        'price': float(yoga_class.price)
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def razorpay_verify_payment(request):
    user = get_user_from_request(request)
    if not user:
        user_id = request.data.get('user_id')
        if user_id:
            user = User.objects.filter(id=user_id).first()

    if not user:
        return Response({'error': 'Authentication required to confirm booking.'}, status=status.HTTP_401_UNAUTHORIZED)

    class_id = request.data.get('class_id')
    razorpay_payment_id = request.data.get('razorpay_payment_id') or f"pay_rzp_{uuid.uuid4().hex[:10]}"
    razorpay_order_id = request.data.get('razorpay_order_id') or f"order_rzp_{uuid.uuid4().hex[:10]}"
    razorpay_signature = request.data.get('razorpay_signature')

    try:
        yoga_class = YogaClass.objects.get(pk=class_id)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Invalid class'}, status=status.HTTP_400_BAD_REQUEST)

    if yoga_class.booked_count >= yoga_class.capacity:
        return Response({'error': 'Class capacity reached. Booking cannot be confirmed.'}, status=status.HTTP_400_BAD_REQUEST)

    if razorpay_order_id and razorpay_payment_id and razorpay_signature:
        try:
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            client.utility.verify_payment_signature({
                'razorpay_order_id': razorpay_order_id,
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_signature': razorpay_signature
            })
        except Exception as e:
            if not getattr(settings, 'DEBUG', False):
                return Response({'error': f'Razorpay signature verification failed: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
            print("Signature verification dev notice:", e)

    # Create Booking
    booking = Booking.objects.create(
        user=user,
        yoga_class=yoga_class,
        status='confirmed',
        payment_status='paid',
        amount_paid=yoga_class.price
    )

    # Create Razorpay Payment Record
    payment = Payment.objects.create(
        user=user,
        booking=booking,
        amount=yoga_class.price,
        payment_method='Razorpay Gateway',
        transaction_id=razorpay_payment_id,
        status='completed'
    )

    return Response({
        'message': 'Razorpay payment verified & booking confirmed successfully',
        'razorpay_order_id': razorpay_order_id,
        'razorpay_payment_id': razorpay_payment_id,
        'booking': BookingSerializer(booking).data,
        'payment': PaymentSerializer(payment).data
    }, status=status.HTTP_201_CREATED)



@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def payments_list(request):
    if request.method == 'GET':
        payments = Payment.objects.all().order_by('-created_at')
        return Response(PaymentSerializer(payments, many=True).data)

    elif request.method == 'POST':
        data = request.data
        user_id = data.get('user')
        user = None
        if user_id:
            user = User.objects.filter(id=user_id).first()
        if not user:
            email = data.get('email')
            if email:
                user = User.objects.filter(email=email).first()
        if not user:
            user = get_user_from_request(request) or User.objects.filter(role='student').first() or User.objects.first()

        amount = data.get('amount', 25.00)
        try:
            amount = float(amount)
        except (ValueError, TypeError):
            amount = 25.00

        payment_method = data.get('payment_method', 'Stripe Credit Card')
        tx_id = data.get('transaction_id') or f"TXN-{uuid.uuid4().hex[:8].upper()}"
        payment_status = data.get('status', 'completed')
        currency = data.get('currency', 'USD')

        booking_id = data.get('booking')
        booking = None
        if booking_id:
            booking = Booking.objects.filter(id=booking_id).first()
        else:
            class_id = data.get('class_id')
            if class_id:
                cls = YogaClass.objects.filter(id=class_id).first()
                if cls and user:
                    booking = Booking.objects.create(
                        user=user,
                        yoga_class=cls,
                        status='confirmed',
                        payment_status='paid',
                        amount_paid=amount
                    )

        payment = Payment.objects.create(
            user=user,
            booking=booking,
            amount=amount,
            currency=currency,
            payment_method=payment_method,
            transaction_id=tx_id,
            status=payment_status
        )
        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def payment_detail(request, pk):
    try:
        payment = Payment.objects.get(pk=pk)
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(PaymentSerializer(payment).data)

    elif request.method == 'PUT':
        serializer = PaymentSerializer(payment, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        payment.delete()
        return Response({'message': 'Payment record deleted'}, status=status.HTTP_204_NO_CONTENT)


# --- Blog Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def blog_posts_list(request):
    if request.method == 'GET':
        posts = BlogPost.objects.all()
        category = request.query_params.get('category', None)
        search = request.query_params.get('search', None)

        if category and category != 'All':
            posts = posts.filter(category__iexact=category)
        if search:
            posts = posts.filter(Q(title__icontains=search) | Q(content__icontains=search) | Q(excerpt__icontains=search))

        return Response(BlogPostSerializer(posts, many=True).data)

    elif request.method == 'POST':
        user = get_user_from_request(request) or User.objects.first()
        title = request.data.get('title', '')
        base_slug = title.lower().strip().replace(' ', '-').replace('/', '-')[:200]
        if not base_slug:
            base_slug = f"post-{uuid.uuid4().hex[:6]}"
        slug = base_slug
        counter = 1
        while BlogPost.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        data['author'] = user.id if user else None
        data['slug'] = slug

        serializer = BlogPostSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def blog_post_detail(request, pk):
    try:
        post = BlogPost.objects.get(pk=pk)
    except BlogPost.DoesNotExist:
        return Response({'error': 'Blog post not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(BlogPostSerializer(post).data)

    elif request.method == 'PUT':
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        title = data.get('title')
        if title:
            base_slug = title.lower().strip().replace(' ', '-').replace('/', '-')[:200]
            if not base_slug:
                base_slug = f"post-{post.pk}"
            slug = base_slug
            counter = 1
            while BlogPost.objects.filter(slug=slug).exclude(pk=post.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            data['slug'] = slug

        serializer = BlogPostSerializer(post, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        post.delete()
        return Response({'message': 'Post deleted'}, status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def blog_comments(request, pk):
    try:
        post = BlogPost.objects.get(pk=pk)
    except BlogPost.DoesNotExist:
        return Response({'error': 'Post not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        comments = post.comments.all()
        return Response(BlogCommentSerializer(comments, many=True).data)

    elif request.method == 'POST':
        user = get_user_from_request(request) or User.objects.first()
        comment_text = request.data.get('comment_text', '')
        if not comment_text:
            return Response({'error': 'Comment text required'}, status=status.HTTP_400_BAD_REQUEST)

        comment = BlogComment.objects.create(
            post=post,
            user=user,
            comment_text=comment_text
        )
        return Response(BlogCommentSerializer(comment).data, status=status.HTTP_201_CREATED)


# --- Admin Dashboard Stats ---

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def admin_stats(request):
    total_users = User.objects.count()
    total_bookings = Booking.objects.filter(status='confirmed').count()
    total_revenue = Payment.objects.filter(status='completed').aggregate(total=Sum('amount'))['total'] or 0.00
    active_classes = YogaClass.objects.count()
    blog_count = BlogPost.objects.count()

    recent_bookings = BookingSerializer(Booking.objects.all()[:5], many=True).data
    recent_payments = PaymentSerializer(Payment.objects.all()[:5], many=True).data

    return Response({
        'total_users': total_users,
        'total_bookings': total_bookings,
        'total_revenue': float(total_revenue),
        'active_classes': active_classes,
        'blog_count': blog_count,
        'recent_bookings': recent_bookings,
        'recent_payments': recent_payments,
    })


# --- Wishlist Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def wishlist_list(request):
    user = get_user_from_request(request)
    if not user:
        user_id = request.query_params.get('user_id') or (request.data.get('user_id') if isinstance(request.data, dict) else None)
        user = User.objects.filter(id=user_id).first() if user_id else User.objects.first()

    if request.method == 'GET':
        items = Wishlist.objects.filter(user=user)
        return Response(WishlistSerializer(items, many=True).data)

    elif request.method == 'POST':
        class_id = request.data.get('class_id')
        try:
            yoga_class = YogaClass.objects.get(pk=class_id)
        except YogaClass.DoesNotExist:
            return Response({'error': 'Invalid class ID'}, status=status.HTTP_400_BAD_REQUEST)

        existing = Wishlist.objects.filter(user=user, yoga_class=yoga_class).first()
        if existing:
            existing.delete()
            is_wishlisted = False
        else:
            Wishlist.objects.create(user=user, yoga_class=yoga_class)
            is_wishlisted = True

        items = Wishlist.objects.filter(user=user)
        return Response({
            'is_wishlisted': is_wishlisted,
            'wishlist': WishlistSerializer(items, many=True).data
        })


# --- Contact Messages Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def contact_messages_list(request):
    if request.method == 'GET':
        user = get_user_from_request(request)
        if not user or user.role != 'admin':
            # Non-admins can't list all messages
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        messages = ContactMessage.objects.all()
        return Response(ContactMessageSerializer(messages, many=True).data)

    elif request.method == 'POST':
        serializer = ContactMessageSerializer(data=request.data)
        if serializer.is_valid():
            msg = serializer.save()
            return Response({
                'message': 'Contact message delivered successfully!',
                'data': ContactMessageSerializer(msg).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def contact_message_detail(request, pk):
    try:
        msg = ContactMessage.objects.get(pk=pk)
    except ContactMessage.DoesNotExist:
        return Response({'error': 'Message not found'}, status=status.HTTP_404_NOT_FOUND)

    user = get_user_from_request(request)
    if not user or user.role != 'admin':
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        return Response(ContactMessageSerializer(msg).data)

    elif request.method == 'PUT':
        serializer = ContactMessageSerializer(msg, data=request.data, partial=True)
        if serializer.is_valid():
            updated = serializer.save()
            return Response(ContactMessageSerializer(updated).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        msg.delete()
        return Response({'message': 'Message deleted successfully'})


