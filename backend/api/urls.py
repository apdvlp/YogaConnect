from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.register_user, name='auth_register'),
    path('auth/register', views.register_user),
    path('auth/login/', views.login_user, name='auth_login'),
    path('auth/login', views.login_user),
    path('auth/me/', views.current_user_profile, name='auth_me'),
    path('auth/me', views.current_user_profile),
    path('auth/reset-password/', views.reset_password, name='auth_reset_password'),
    path('auth/reset-password', views.reset_password),
    path('auth/change-password/', views.change_password, name='auth_change_password'),
    path('auth/change-password', views.change_password),
    
    # Users Management
    path('users/', views.manage_users, name='users_list'),
    path('users', views.manage_users),
    path('users/<int:pk>/', views.manage_users, name='user_detail'),
    path('users/<int:pk>', views.manage_users),

    # Classes
    path('classes/', views.yoga_classes_list, name='classes_list'),
    path('classes', views.yoga_classes_list),
    path('classes/<int:pk>/', views.yoga_class_detail, name='class_detail'),
    path('classes/<int:pk>', views.yoga_class_detail),

    # Instructors
    path('instructors/', views.instructors_list, name='instructors_list'),
    path('instructors', views.instructors_list),
    path('instructors/<int:pk>/', views.instructor_detail, name='instructor_detail'),
    path('instructors/<int:pk>', views.instructor_detail),

    # Bookings & Payments
    path('bookings/', views.bookings_list, name='bookings_list'),
    path('bookings', views.bookings_list),
    path('bookings/<int:pk>/cancel/', views.cancel_booking, name='cancel_booking'),
    path('bookings/<int:pk>/cancel', views.cancel_booking),
    path('payments/', views.payments_list, name='payments_list'),
    path('payments', views.payments_list),
    path('payments/<int:pk>/', views.payment_detail, name='payment_detail'),
    path('payments/<int:pk>', views.payment_detail),
    path('payments/process/', views.process_payment, name='process_payment'),
    path('payments/process', views.process_payment),

    # Razorpay Payment Gateway Endpoints
    path('payments/razorpay/create-order/', views.razorpay_create_order, name='razorpay_create_order'),
    path('payments/razorpay/create-order', views.razorpay_create_order),
    path('payments/razorpay/verify/', views.razorpay_verify_payment, name='razorpay_verify_payment'),
    path('payments/razorpay/verify', views.razorpay_verify_payment),

    # Blog
    path('blogs/', views.blog_posts_list, name='blog_posts_list'),
    path('blogs', views.blog_posts_list),
    path('blogs/<int:pk>/', views.blog_post_detail, name='blog_post_detail'),
    path('blogs/<int:pk>', views.blog_post_detail),
    path('blogs/<int:pk>/comments/', views.blog_comments, name='blog_comments'),
    path('blogs/<int:pk>/comments', views.blog_comments),

    # Wishlist
    path('wishlist/', views.wishlist_list, name='wishlist_list'),
    path('wishlist', views.wishlist_list),

    # Contact Messages
    path('contact/', views.contact_messages_list, name='contact_messages_list'),
    path('contact', views.contact_messages_list),
    path('contact/<int:pk>/', views.contact_message_detail, name='contact_message_detail'),
    path('contact/<int:pk>', views.contact_message_detail),

    # Admin
    path('admin/stats/', views.admin_stats, name='admin_stats'),
    path('admin/stats', views.admin_stats),
]
