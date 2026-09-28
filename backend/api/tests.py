import datetime
from django.test import TestCase
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from api.models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment

User = get_user_model()

class YogaConnectAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Create test users
        self.admin_user = User.objects.create_superuser(
            username='admin_test',
            email='admin@test.com',
            password='password123',
            role='admin'
        )

        self.student_user = User.objects.create_user(
            username='student_test',
            email='student@test.com',
            password='password123',
            role='student'
        )

        self.instructor_user = User.objects.create_user(
            username='instructor_test',
            email='instructor@test.com',
            password='password123',
            role='instructor',
            first_name='Maya',
            last_name='Lin'
        )

        self.instructor_profile = Instructor.objects.create(
            user=self.instructor_user,
            expertise='Vinyasa & Hatha',
            experience_years=8,
            bio='Experienced yoga teacher',
            rating=4.9
        )

        self.yoga_class = YogaClass.objects.create(
            title='Sunset Vinyasa Flow',
            description='Relaxing sunset flow session',
            class_type='Vinyasa',
            level='All Levels',
            instructor=self.instructor_profile,
            date_time=timezone.now() + datetime.timedelta(days=1),
            duration_minutes=60,
            price=25.00,
            capacity=15,
            location_type='Studio'
        )

        self.blog_post = BlogPost.objects.create(
            title='Benefits of Morning Yoga',
            slug='benefits-of-morning-yoga',
            excerpt='Discover how morning yoga energizes your mind.',
            content='Full content about morning yoga benefits.',
            author=self.admin_user,
            category='Wellness'
        )

    def test_user_registration_and_login(self):
        # Test Registration
        reg_response = self.client.post('/api/auth/register/', {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'Password123!',
            'role': 'student',
            'first_name': 'New',
            'last_name': 'User'
        }, format='json')
        self.assertEqual(reg_response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', reg_response.data)

        # Test Login
        login_response = self.client.post('/api/auth/login/', {
            'username': 'newuser',
            'password': 'Password123!'
        }, format='json')
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertIn('token', login_response.data)

    def test_classes_endpoints(self):
        # List classes
        res = self.client.get('/api/classes/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)

        # Filter classes by search
        res_search = self.client.get('/api/classes/?search=Sunset')
        self.assertEqual(res_search.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_search.data), 1)

        # Create class
        new_class_data = {
            'title': 'Morning Yin Yoga',
            'description': 'Deep stretch session',
            'class_type': 'Yin',
            'level': 'Beginner',
            'instructor': self.instructor_profile.id,
            'date_time': (timezone.now() + datetime.timedelta(days=2)).isoformat(),
            'duration_minutes': 45,
            'price': 20.00,
            'capacity': 10,
            'location_type': 'Online'
        }
        create_res = self.client.post('/api/classes/', new_class_data, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)

    def test_instructors_endpoints(self):
        res = self.client.get('/api/instructors/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 1)

    def test_booking_and_payment_flow(self):
        # Create booking
        booking_data = {
            'user': self.student_user.id,
            'yoga_class': self.yoga_class.id,
            'payment_method': 'Stripe Credit Card'
        }
        res = self.client.post('/api/bookings/', booking_data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['status'], 'confirmed')
        booking_id = res.data['id']

        # Check payment record created
        payments = Payment.objects.filter(booking_id=booking_id)
        self.assertEqual(payments.count(), 1)
        self.assertEqual(payments.first().status, 'completed')

        # Cancel booking
        cancel_res = self.client.post(f'/api/bookings/{booking_id}/cancel/')
        self.assertEqual(cancel_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_res.data['booking']['status'], 'cancelled')

    def test_blog_and_comment_endpoints(self):
        # List blogs
        res = self.client.get('/api/blogs/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)

        # Add comment
        comment_res = self.client.post(f'/api/blogs/{self.blog_post.id}/comments/', {
            'comment_text': 'Great article!'
        }, format='json')
        self.assertEqual(comment_res.status_code, status.HTTP_201_CREATED)

    def test_admin_stats(self):
        res = self.client.get('/api/admin/stats/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('total_users', res.data)
        self.assertIn('total_bookings', res.data)
        self.assertIn('total_revenue', res.data)
