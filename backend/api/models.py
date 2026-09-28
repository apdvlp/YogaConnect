from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    ROLE_CHOICES = (
        ('student', 'Student'),
        ('instructor', 'Instructor'),
        ('admin', 'Admin'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    phone = models.CharField(max_length=20, blank=True, null=True)
    avatar_url = models.TextField(blank=True, null=True)
    bio = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class Instructor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='instructor_profile')
    expertise = models.CharField(max_length=255, default='Hatha & Vinyasa Yoga')
    experience_years = models.IntegerField(default=5)
    bio = models.TextField(blank=True, default='')
    rating = models.FloatField(default=4.9)
    profile_image = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} - {self.expertise}"


class YogaClass(models.Model):
    CLASS_TYPES = (
        ('Hatha', 'Hatha Yoga'),
        ('Vinyasa', 'Vinyasa Flow'),
        ('Yin', 'Yin Yoga'),
        ('Restorative', 'Restorative Yoga'),
        ('Ashtanga', 'Ashtanga Yoga'),
        ('Power', 'Power Yoga'),
        ('Meditation', 'Guided Meditation'),
    )
    LEVEL_CHOICES = (
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
        ('All Levels', 'All Levels'),
    )

    title = models.CharField(max_length=200)
    description = models.TextField()
    class_type = models.CharField(max_length=50, choices=CLASS_TYPES, default='Vinyasa')
    level = models.CharField(max_length=50, choices=LEVEL_CHOICES, default='All Levels')
    instructor = models.ForeignKey(Instructor, on_delete=models.CASCADE, related_name='classes')
    date_time = models.DateTimeField()
    duration_minutes = models.IntegerField(default=60)
    price = models.DecimalField(max_digits=8, decimal_places=2, default=25.00)
    capacity = models.IntegerField(default=20)
    location_type = models.CharField(max_length=50, default='Studio') # 'Online' or 'Studio'
    location_address = models.CharField(max_length=255, blank=True, default='Serene Studio A, 108 Shanti Way')
    image_url = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def booked_count(self):
        return self.bookings.filter(status='confirmed').count()

    @property
    def seats_left(self):
        return max(0, self.capacity - self.booked_count)

    def __str__(self):
        return f"{self.title} ({self.class_type}) - {self.date_time.strftime('%Y-%m-%d %H:%M')}"


class Booking(models.Model):
    STATUS_CHOICES = (
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
    )
    PAYMENT_STATUS_CHOICES = (
        ('paid', 'Paid'),
        ('pending', 'Pending'),
        ('refunded', 'Refunded'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    yoga_class = models.ForeignKey(YogaClass, on_delete=models.CASCADE, related_name='bookings')
    booked_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='paid')
    amount_paid = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)

    class Meta:
        ordering = ['-booked_at']

    def __str__(self):
        return f"Booking #{self.id} - {self.user.username} for {self.yoga_class.title}"


class BlogPost(models.Model):
    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True, max_length=250)
    excerpt = models.TextField()
    content = models.TextField()
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='blog_posts')
    category = models.CharField(max_length=100, default='Wellness')
    image_url = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class BlogComment(models.Model):
    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    comment_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment by {self.user.username} on {self.post.title}"


class Payment(models.Model):
    STATUS_CHOICES = (
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    booking = models.ForeignKey(Booking, on_delete=models.SET_NULL, null=True, blank=True, related_name='payments')
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    payment_method = models.CharField(max_length=50, default='Stripe Credit Card')
    transaction_id = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='completed')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment {self.transaction_id} - ₹{self.amount} ({self.status})"


class Wishlist(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wishlist_items')
    yoga_class = models.ForeignKey(YogaClass, on_delete=models.CASCADE, related_name='wishlisted_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'yoga_class')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} saved {self.yoga_class.title}"


class ContactMessage(models.Model):
    TOPIC_CHOICES = (
        ('General Inquiry', 'General Inquiry'),
        ('Class Schedule & Bookings', 'Class Schedule & Bookings'),
        ('Memberships & Pricing', 'Memberships & Pricing'),
        ('Private Session Request', 'Private Session Request'),
        ('Technical Support', 'Technical Support'),
    )

    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True, default='')
    topic = models.CharField(max_length=100, choices=TOPIC_CHOICES, default='General Inquiry')
    subject = models.CharField(max_length=255)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Message #{self.id} - {self.name} ({self.subject})"


