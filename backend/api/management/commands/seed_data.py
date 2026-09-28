from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
import datetime
from api.models import Instructor, YogaClass, Booking, BlogPost, BlogComment, Payment

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial sample data for YogaConnect application with 10+ classes per instructor'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Seeding YogaConnect sample data with 10+ classes per instructor...'))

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

        # 4. Yoga Classes - 10+ Classes per Instructor
        now = timezone.now()

        # Templates for 10 classes per instructor
        maya_classes = [
            ("Morning Sunrise Vinyasa Flow", "Vinyasa", "All Levels", 60, 22.00, "Studio", "Serene Studio A, 108 Shanti Way", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Pranayama Breath & Heart Opening Flow", "Vinyasa", "Intermediate", 60, 24.00, "Online", "Zoom HD Live Stream", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Sunset Mindful Flow & Stretch", "Vinyasa", "Beginner", 45, 20.00, "Studio", "Garden Shala, 108 Shanti Way", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
            ("Core-Awakening Vinyasa Flow", "Vinyasa", "Advanced", 75, 28.00, "Studio", "Serene Studio B", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
            ("Gentle Hatha Morning Alignment", "Hatha", "Beginner", 60, 20.00, "Online", "Virtual Yoga Sanctuary Link", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Vinyasa Energizing Noon Reset", "Vinyasa", "All Levels", 45, 18.00, "Studio", "Serene Studio A", "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800"),
            ("Detoxifying Power Vinyasa Sequence", "Power", "Intermediate", 75, 26.00, "Studio", "Hot Shala Studio 2", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Guided Breathwork & Sacred Chant", "Meditation", "All Levels", 60, 22.00, "Online", "Live Zoom Sanctum", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
            ("Restorative Vinyasa & Deep Release", "Restorative", "All Levels", 60, 25.00, "Studio", "Lotus Room C", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
            ("Weekend Sunrise Vinyasa Masterclass", "Vinyasa", "Advanced", 90, 32.00, "Studio", "Grand Shala Auditorium", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
        ]

        julian_classes = [
            ("Dynamic Ashtanga Primary Series", "Ashtanga", "Intermediate", 90, 30.00, "Online", "Zoom Live Stream Link", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
            ("Power Athletic Strength Yoga", "Power", "Advanced", 60, 28.00, "Studio", "Athletic Studio B", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Inversion & Arm Balance Workshop", "Ashtanga", "Advanced", 90, 35.00, "Studio", "Main Arena Shala", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Full Body Hatha Strength & Mobility", "Hatha", "All Levels", 60, 22.00, "Online", "HD Live Stream Room 1", "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800"),
            ("Ashtanga Half-Primary Fundamentals", "Ashtanga", "Beginner", 60, 24.00, "Studio", "Studio A, 108 Shanti Way", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
            ("High-Intensity Power Vinyasa", "Power", "Intermediate", 60, 26.00, "Online", "Zoom Live Room 2", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
            ("Core Alignment & Spine Conditioning", "Hatha", "All Levels", 60, 20.00, "Studio", "Serene Studio B", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Evening Ashtanga Mysore Style", "Ashtanga", "Intermediate", 75, 29.00, "Studio", "Private Practice Loft", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Power Warrior Balance & Stability", "Power", "Intermediate", 60, 25.00, "Online", "Virtual Sanctuary Stream", "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800"),
            ("Weekend Ashtanga Conditioning Clinic", "Ashtanga", "Advanced", 90, 34.00, "Studio", "Main Arena Shala", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
        ]

        serena_classes = [
            ("Candlelight Gentle Yin & Relaxation", "Yin", "Beginner", 75, 26.00, "Studio", "Garden Shala, 108 Shanti Way", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
            ("Chakra Balancing & Sound Meditation", "Meditation", "All Levels", 60, 25.00, "Studio", "Sound Sanctuary Room", "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800"),
            ("Deep Restorative Fascia Release", "Restorative", "All Levels", 60, 22.00, "Online", "Zoom Healing Sanctuary", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Guided Yoga Nidra & Psychic Sleep", "Meditation", "Beginner", 60, 20.00, "Online", "Virtual Zen Stream", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Yin & Singing Bowl Acoustic Immersion", "Yin", "All Levels", 90, 32.00, "Studio", "Acoustic Healing Dome", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
            ("Restorative Tension Surrender Flow", "Restorative", "Beginner", 60, 23.00, "Studio", "Serene Garden Loft", "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800"),
            ("Mindful Breathwork & Tibetan Bowls", "Meditation", "All Levels", 45, 18.00, "Online", "Live Stream Sanctuary", "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800"),
            ("Yin Meridians & Joint Flexibility", "Yin", "Intermediate", 75, 27.00, "Studio", "Studio A, 108 Shanti Way", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"),
            ("Restorative Bedtime Stretch & Calm", "Restorative", "All Levels", 45, 19.00, "Online", "Night Time Virtual Room", "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800"),
            ("Full Moon Meditation & Sound Bath Ceremony", "Meditation", "All Levels", 90, 35.00, "Studio", "Grand Moonlight Pavilion", "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=800"),
        ]

        all_class_tuples = [
            (instructor_objs[0], maya_classes),
            (instructor_objs[1], julian_classes),
            (instructor_objs[2], serena_classes),
        ]

        class_objs = []
        day_offset = 1

        for inst_obj, c_list in all_class_tuples:
            for idx, (title, ctype, level, dur, price, loctype, locaddr, img) in enumerate(c_list):
                dt = now + datetime.timedelta(days=(day_offset + idx % 10), hours=(idx % 8 + 1))
                c, _ = YogaClass.objects.get_or_create(
                    title=title,
                    defaults={
                        'description': f"Experience {title} guided by {inst_obj.user.get_full_name() or inst_obj.user.username}. Designed for {level} practitioners.",
                        'class_type': ctype,
                        'level': level,
                        'instructor': inst_obj,
                        'date_time': dt,
                        'duration_minutes': dur,
                        'price': price,
                        'capacity': 18,
                        'location_type': loctype,
                        'location_address': locaddr,
                        'image_url': img
                    }
                )
                class_objs.append(c)
            day_offset += 2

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

        self.stdout.write(self.style.SUCCESS(f'YogaConnect seed data created successfully! Total {len(class_objs)} classes seeded across {len(instructor_objs)} instructors.'))
