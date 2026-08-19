# YogaConnect - Web-Based Yoga Application

YogaConnect is a full-stack web application designed for booking online and studio yoga classes, exploring certified instructor profiles, reading wellness blog posts, processing payments, and managing the platform through an intuitive admin dashboard.

---

## Tech Stack & Architecture

- **Backend**: Python Django 6.x + Django REST Framework + SQLite Database
- **Frontend**: React 18+ (Vite) + Tailwind CSS + Lucide Icons
- **Authentication**: JWT token authentication with role-based permissions (Student, Instructor, Admin)
- **Payment Processing**: Simulated Stripe & PayPal Express checkout integration with instant confirmation receipts.

---

## System Components

```
YogaConnect/
├── backend/                  # Django REST Framework Backend
│   ├── manage.py
│   ├── db.sqlite3            # SQLite DB (pre-populated with seed data)
│   ├── yogaconnect/          # Project settings & root URLs
│   └── api/                  # REST API app (Models, Views, Serializers)
│       └── management/
│           └── commands/
│               └── seed_data.py # Seed data script
└── frontend/                 # React + Tailwind CSS Frontend
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/       # Navbar, Footer, BookingModal
        ├── pages/            # Home, Classes, ClassDetail, Instructors, Bookings, Profile, Blog, BlogDetail, About, Contact, AdminDashboard
        ├── context/          # AuthContext with 1-click Demo Role Switcher
        └── services/         # Axios API service client
```

---

## Quick Start Guide

### 1. Backend Server (Django REST Framework)
```bash
cd backend
python manage.py migrate
python manage.py seed_data   # Populates sample classes, instructors & blog posts
python manage.py runserver 8000
```
- API Base URL: `http://127.0.0.1:8000/api/`

### 2. Frontend Application (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Frontend Web App: `http://localhost:3000/`

---

## Demo Credentials & Role Switcher

The application features a **1-click Demo Role Switcher** at the top header to easily test different user permissions:

- **Student Role**: Explore classes, filter schedule, book sessions, process checkout, view booking history, cancel reservations, comment on blog posts.
- **Instructor Role**: View teaching assignments, schedule, student bookings.
- **Admin Role**: Full administrative dashboard with metric widgets (Users, Bookings, Gross Revenue, Active Classes, Articles), Class CRUD, User Role Manager, Blog Publisher, and Payment Transaction Logs.
