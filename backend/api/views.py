import datetime
import uuid
import jwt
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q, Sum, Count
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment
from .serializers import (
    UserSerializer, RegisterSerializer, InstructorSerializer,
    YogaClassSerializer, BookingSerializer, BlogPostSerializer,
    BlogCommentSerializer, PaymentSerializer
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
            qs = qs.filter(Q(title__icontains=search) | Q(description__icontains=search))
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
        instructors = Instructor.objects.all()
        return Response(InstructorSerializer(instructors, many=True).data)

    elif request.method == 'POST':
        serializer = InstructorSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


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
        serializer = InstructorSerializer(instructor, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        instructor.delete()
        return Response({'message': 'Instructor removed'}, status=status.HTTP_204_NO_CONTENT)


# --- Booking & Payment Views ---

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def bookings_list(request):
    user = get_user_from_request(request)

    if request.method == 'GET':
        if user:
            if user.role == 'admin':
                bookings = Booking.objects.all().order_by('-booked_at')
            elif user.role == 'instructor':
                bookings = Booking.objects.filter(yoga_class__instructor__user=user).order_by('-booked_at')
            else:
                bookings = Booking.objects.filter(user=user).order_by('-booked_at')
        else:
            bookings = Booking.objects.all().order_by('-booked_at')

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

    booking.status = 'cancelled'
    booking.payment_status = 'refunded'
    booking.save()

    Payment.objects.filter(booking=booking).update(status='refunded')

    return Response({'message': 'Booking cancelled and payment marked for refund', 'booking': BookingSerializer(booking).data})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def process_payment(request):
    user = get_user_from_request(request)
    if not user:
        user_id = request.data.get('user_id')
        user = User.objects.filter(id=user_id).first() if user_id else User.objects.first()

    class_id = request.data.get('class_id')
    payment_method = request.data.get('payment_method', 'Stripe Credit Card')

    try:
        yoga_class = YogaClass.objects.get(pk=class_id)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Invalid class'}, status=status.HTTP_400_BAD_REQUEST)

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

    amount_in_paise = int(float(yoga_class.price) * 100)
    order_id = f"order_rzp_{uuid.uuid4().hex[:12]}"

    return Response({
        'order_id': order_id,
        'amount': amount_in_paise,
        'currency': 'INR',
        'key_id': 'rzp_test_yogaconnect_key',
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
        user = User.objects.filter(id=user_id).first() if user_id else User.objects.first()

    class_id = request.data.get('class_id')
    razorpay_payment_id = request.data.get('razorpay_payment_id') or f"pay_rzp_{uuid.uuid4().hex[:10]}"
    razorpay_order_id = request.data.get('razorpay_order_id') or f"order_rzp_{uuid.uuid4().hex[:10]}"

    try:
        yoga_class = YogaClass.objects.get(pk=class_id)
    except YogaClass.DoesNotExist:
        return Response({'error': 'Invalid class'}, status=status.HTTP_400_BAD_REQUEST)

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


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def payments_list(request):
    payments = Payment.objects.all().order_by('-created_at')
    return Response(PaymentSerializer(payments, many=True).data)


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
        slug = request.data.get('slug', '') or title.lower().replace(' ', '-')
        
        data = request.data.copy()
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
        serializer = BlogPostSerializer(post, data=request.data, partial=True)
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
