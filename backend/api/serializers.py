from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment, Wishlist, ContactMessage

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'avatar_url', 'bio']
        read_only_fields = ['id']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'role', 'phone', 'bio', 'avatar_url']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'student'),
            phone=validated_data.get('phone', ''),
            bio=validated_data.get('bio', ''),
            avatar_url=validated_data.get('avatar_url', '')
        )
        if user.role == 'instructor':
            Instructor.objects.get_or_create(
                user=user,
                defaults={'bio': user.bio or 'Experienced Yoga Instructor'}
            )
        return user


class InstructorSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Instructor
        fields = ['id', 'user', 'full_name', 'expertise', 'experience_years', 'bio', 'rating', 'profile_image']

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class YogaClassSerializer(serializers.ModelSerializer):
    instructor_detail = InstructorSerializer(source='instructor', read_only=True)
    booked_count = serializers.IntegerField(read_only=True)
    seats_left = serializers.IntegerField(read_only=True)

    class Meta:
        model = YogaClass
        fields = [
            'id', 'title', 'description', 'class_type', 'level', 'instructor',
            'instructor_detail', 'date_time', 'duration_minutes', 'price', 'capacity',
            'booked_count', 'seats_left', 'location_type', 'location_address',
            'image_url', 'created_at'
        ]


class BookingSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)
    class_detail = YogaClassSerializer(source='yoga_class', read_only=True)
    yoga_class_detail = YogaClassSerializer(source='yoga_class', read_only=True)
    course_title = serializers.CharField(source='yoga_class.title', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'user_detail', 'yoga_class', 'class_detail',
            'yoga_class_detail', 'course_title', 'booked_at', 'status',
            'payment_status', 'amount_paid'
        ]
        read_only_fields = ['id', 'booked_at']


class BlogCommentSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)

    class Meta:
        model = BlogComment
        fields = ['id', 'post', 'user', 'user_detail', 'comment_text', 'created_at']
        read_only_fields = ['id', 'created_at']


class BlogPostSerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)
    comments = BlogCommentSerializer(many=True, read_only=True)
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = ['id', 'title', 'slug', 'excerpt', 'content', 'author', 'author_detail', 'category', 'image_url', 'comments', 'comment_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_comment_count(self, obj):
        return obj.comments.count()


class PaymentSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)
    booking_detail = BookingSerializer(source='booking', read_only=True)
    course_title = serializers.SerializerMethodField()
    yoga_class_detail = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            'id', 'user', 'user_detail', 'booking', 'booking_detail',
            'course_title', 'yoga_class_detail', 'amount', 'currency',
            'payment_method', 'transaction_id', 'status', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_course_title(self, obj):
        if obj.booking and obj.booking.yoga_class:
            return obj.booking.yoga_class.title
        return getattr(obj, '_cached_course_title', 'Yoga Course')

    def get_yoga_class_detail(self, obj):
        if obj.booking and obj.booking.yoga_class:
            return YogaClassSerializer(obj.booking.yoga_class).data
        return None


class WishlistSerializer(serializers.ModelSerializer):
    class_detail = YogaClassSerializer(source='yoga_class', read_only=True)

    class Meta:
        model = Wishlist
        fields = ['id', 'user', 'yoga_class', 'class_detail', 'created_at']
        read_only_fields = ['id', 'created_at']


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'topic', 'subject', 'message', 'is_resolved', 'created_at']
        read_only_fields = ['id', 'created_at']


