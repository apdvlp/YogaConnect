from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.register_user, name='auth_register'),
    path('auth/login/', views.login_user, name='auth_login'),
    path('auth/me/', views.current_user_profile, name='auth_me'),
    
    # Users Management
    path('users/', views.manage_users, name='users_list'),
    path('users/<int:pk>/', views.manage_users, name='user_detail'),

    # Classes
    path('classes/', views.yoga_classes_list, name='classes_list'),
    path('classes/<int:pk>/', views.yoga_class_detail, name='class_detail'),

    # Instructors
    path('instructors/', views.instructors_list, name='instructors_list'),
    path('instructors/<int:pk>/', views.instructor_detail, name='instructor_detail'),

    # Bookings & Payments
    path('bookings/', views.bookings_list, name='bookings_list'),
    path('bookings/<int:pk>/cancel/', views.cancel_booking, name='cancel_booking'),
    path('payments/', views.payments_list, name='payments_list'),
    path('payments/process/', views.process_payment, name='process_payment'),

    # Razorpay Payment Gateway Endpoints
    path('payments/razorpay/create-order/', views.razorpay_create_order, name='razorpay_create_order'),
    path('payments/razorpay/verify/', views.razorpay_verify_payment, name='razorpay_verify_payment'),

    # Blog
    path('blogs/', views.blog_posts_list, name='blog_posts_list'),
    path('blogs/<int:pk>/', views.blog_post_detail, name='blog_post_detail'),
    path('blogs/<int:pk>/comments/', views.blog_comments, name='blog_comments'),

    # Admin
    path('admin/stats/', views.admin_stats, name='admin_stats'),
]
