from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
import datetime
from api.models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial sample data for YogaConnect application'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Seeding YogaConnect sample data...'))

        # 1. Admin User
        admin_user, _ = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@yogaconnect.com',
                'first_name': 'Aria',
                'last_name': 'Manager',
                'role': 'admin',
                'phone': '+1 (555) 019-2831',
                'bio': 'YogaConnect Head Administrator and Lead Wellness Coordinator.',
                'avatar_url': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80'
            }
        )
        admin_user.set_password('admin123')
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()

        # 2. Instructors & Users
        instructors_data = [
            {
                'username': 'maya_lin',
                'first_name': 'Maya',
                'last_name': 'Lin',
                'email': 'maya@yogaconnect.com',
                'expertise': 'Vinyasa Flow & Pranayama',
                'experience_years': 8,
                'rating': 4.9,
                'bio': 'Dedicated Vinyasa practitioner helping students find harmony between dynamic breath and mindful movement.',
                'avatar': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
            },
            {
                'username': 'julian_vance',
                'first_name': 'Julian',
                'last_name': 'Vance',
                'email': 'julian@yogaconnect.com',
                'expertise': 'Ashtanga & Power Yoga',
                'experience_years': 10,
                'rating': 4.8,
                'bio': 'Passionate about athletic discipline, core alignment, and energetic breath control in Ashtanga practice.',
                'avatar': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
            },
            {
                'username': 'serena_sage',
                'first_name': 'Serena',
                'last_name': 'Sage',
                'email': 'serena@yogaconnect.com',
                'expertise': 'Yin Yoga & Deep Meditation',
                'experience_years': 6,
                'rating': 5.0,
                'bio': 'Specializing in restorative mindfulness and deep connective tissue release for stress reduction.',
                'avatar': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
            }
        ]

        instructor_objs = []
        for idata in instructors_data:
            u, _ = User.objects.get_or_create(
                username=idata['username'],
                defaults={
                    'email': idata['email'],
                    'first_name': idata['first_name'],
                    'last_name': idata['last_name'],
                    'role': 'instructor',
                    'avatar_url': idata['avatar'],
                    'bio': idata['bio']
                }
            )
            u.set_password('instructor123')
            u.save()

            inst, _ = Instructor.objects.get_or_create(
                user=u,
                defaults={
                    'expertise': idata['expertise'],
                    'experience_years': idata['experience_years'],
                    'bio': idata['bio'],
                    'rating': idata['rating'],
                    'profile_image': idata['avatar']
                }
            )
            instructor_objs.append(inst)

        # 3. Student User
        student_user, _ = User.objects.get_or_create(
            username='student1',
            defaults={
                'email': 'student@yogaconnect.com',
                'first_name': 'Emma',
                'last_name': 'Watson',
                'role': 'student',
                'avatar_url': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
                'bio': 'Yoga enthusiast seeking balance, flexibility, and daily tranquility.'
            }
        )
        student_user.set_password('student123')
        student_user.save()

        # 4. Yoga Classes
        now = timezone.now()
        classes_data = [
            {
                'title': 'Morning Sunrise Vinyasa Flow',
                'description': 'Awaken your body with a invigorating morning vinyasa flow focused on breath synchronization, heart opening poses, and vitality.',
                'class_type': 'Vinyasa',
                'level': 'All Levels',
                'instructor': instructor_objs[0],
                'date_time': now + datetime.timedelta(days=1, hours=2),
                'duration_minutes': 60,
                'price': 22.00,
                'capacity': 18,
                'location_type': 'Studio',
                'location_address': 'Serene Studio A, 108 Shanti Way',
                'image_url': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'Candlelight Gentle Yin & Relaxation',
                'description': 'Surrender tension with floor postures held for 3-5 minutes, allowing deep connective fascia stretching in a calming, candlelit setting.',
                'class_type': 'Yin',
                'level': 'Beginner',
                'instructor': instructor_objs[2],
                'date_time': now + datetime.timedelta(days=2, hours=5),
                'duration_minutes': 75,
                'price': 26.00,
                'capacity': 15,
                'location_type': 'Studio',
                'location_address': 'Garden Shala, 108 Shanti Way',
                'image_url': 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'Dynamic Ashtanga Primary Series',
                'description': 'A traditional, structured sequence of standing and seated postures designed to build internal heat, strength, and concentration.',
                'class_type': 'Ashtanga',
                'level': 'Intermediate',
                'instructor': instructor_objs[1],
                'date_time': now + datetime.timedelta(days=3, hours=3),
                'duration_minutes': 90,
                'price': 30.00,
                'capacity': 12,
                'location_type': 'Online',
                'location_address': 'Zoom Live Stream Link',
                'image_url': 'https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'Chakra Balancing & Sound Meditation',
                'description': 'Immerse in crystal singing bowl vibrations, restorative postures, and guided visualization to clear energetic blocks.',
                'class_type': 'Meditation',
                'level': 'All Levels',
                'instructor': instructor_objs[2],
                'date_time': now + datetime.timedelta(days=4, hours=4),
                'duration_minutes': 60,
                'price': 25.00,
                'capacity': 20,
                'location_type': 'Studio',
                'location_address': 'Sound Sanctuary Room',
                'image_url': 'https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'Core Stability & Hatha Alignment',
                'description': 'Build grounding foundation through key standing postures, static holds, and targeted core engagement for pelvic & spinal health.',
                'class_type': 'Hatha',
                'level': 'Beginner',
                'instructor': instructor_objs[0],
                'date_time': now + datetime.timedelta(days=5, hours=1),
                'duration_minutes': 60,
                'price': 20.00,
                'capacity': 16,
                'location_type': 'Online',
                'location_address': 'Live HD Virtual Classroom',
                'image_url': 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80'
            }
        ]

        class_objs = []
        for cdata in classes_data:
            c, _ = YogaClass.objects.get_or_create(
                title=cdata['title'],
                defaults=cdata
            )
            class_objs.append(c)

        # 5. Sample Bookings & Payments
        if class_objs:
            booking, _ = Booking.objects.get_or_create(
                user=student_user,
                yoga_class=class_objs[0],
                defaults={
                    'status': 'confirmed',
                    'payment_status': 'paid',
                    'amount_paid': class_objs[0].price
                }
            )

            Payment.objects.get_or_create(
                booking=booking,
                defaults={
                    'user': student_user,
                    'amount': class_objs[0].price,
                    'payment_method': 'Stripe Credit Card',
                    'transaction_id': 'TXN-YOGA98214',
                    'status': 'completed'
                }
            )

        # 6. Sample Blog Posts & Comments
        blog_posts_data = [
            {
                'title': '5 Daily Pranayama Techniques for Reduced Anxiety',
                'slug': '5-daily-pranayama-techniques-for-reduced-anxiety',
                'category': 'Breathwork',
                'excerpt': 'Discover how targeted breathwork can regulate your nervous system and instantly soothe daily stress.',
                'content': 'Pranayama is the ancient practice of controlling the breath. In our modern fast-paced environment, shallow chest breathing keeps the body in a continuous state of mild flight-or-fight response. By practicing Nadi Shodhana (Alternate Nostril Breathing) and Box Breathing for just 5 to 10 minutes every morning, you lower cortisol levels, boost mental focus, and restore inner peace.',
                'image_url': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'The Science of Yin Yoga: Why Holding Poses Heals Connective Tissue',
                'slug': 'the-science-of-yin-yoga',
                'category': 'Philosophy',
                'excerpt': 'Learn how long-held passive stretches stimulate collagen production and improve long-term joint flexibility.',
                'content': 'Unlike dynamic Vinyasa style yoga which targets muscle fibers, Yin Yoga works deeper into the fascia, ligaments, and joints. Holding poses in a relaxed state allows micro-stress on collagen networks, signaling the body to repair and strengthen connective tissue. It is also a powerful practice of mindfulness, teaching patience and sitting with discomfort.',
                'image_url': 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80'
            },
            {
                'title': 'Creating a Serene Sacred Yoga Space at Home',
                'slug': 'creating-a-serene-sacred-yoga-space-at-home',
                'category': 'Lifestyle',
                'excerpt': 'Transform a corner of your home into a calming retreat for consistent daily practice.',
                'content': 'You don’t need a massive dedicated room to build a personal sanctuary. Choose a well-lit spot free from clutter, add a comfortable non-slip mat, natural elements like small potted plants or crystals, and soft natural incense or essential oils. Having a dedicated space signals to your brain that it is time to step back from screens and connect inward.',
                'image_url': 'https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800&auto=format&fit=crop&q=80'
            }
        ]

        for bdata in blog_posts_data:
            post, created = BlogPost.objects.get_or_create(
                slug=bdata['slug'],
                defaults={
                    'title': bdata['title'],
                    'category': bdata['category'],
                    'excerpt': bdata['excerpt'],
                    'content': bdata['content'],
                    'author': admin_user,
                    'image_url': bdata['image_url']
                }
            )
            if created:
                BlogComment.objects.create(
                    post=post,
                    user=student_user,
                    comment_text='This article was extremely helpful! Incorporating these practices daily has made a noticeable difference.'
                )

        self.stdout.write(self.style.SUCCESS('YogaConnect seed data created successfully!'))
