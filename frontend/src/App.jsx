import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';

// Pages
import Home from './pages/Home';
import Classes from './pages/Classes';
import ClassDetail from './pages/ClassDetail';
import Instructors from './pages/Instructors';
import InstructorDetail from './pages/InstructorDetail';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import UserLogin from './pages/UserLogin';
import AdminLogin from './pages/AdminLogin';
import PaymentConfirmation from './pages/PaymentConfirmation';
import PaymentCancel from './pages/PaymentCancel';
import Cart from './pages/Cart';

function AdminRouteGuard() {
  const { user } = useAuth();
  const isPort5174 = typeof window !== 'undefined' && window.location.port === '5174';

  // Admin Panel is strictly isolated to Port 5174!
  if (!isPort5174) {
    return <UserLogin />;
  }

  if (user && user.role === 'admin') {
    return <AdminDashboard />;
  }
  return <AdminLogin />;
}

function MainAppContent() {
  const { user } = useAuth();
  const location = useLocation();
  const isPort5174 = typeof window !== 'undefined' && window.location.port === '5174';
  const isAdminPage = isPort5174;
  const isPaymentPage = location.pathname.startsWith('/payment');
  const isAuthPage = !isPort5174 && (
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    (!user && !isPaymentPage)
  );
  const showHeaderFooter = !isAdminPage && !isAuthPage;

  // Automatically scroll to the top of the page on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [bookingModalClass, setBookingModalClass] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const navigate = useNavigate();

  const handleBookClass = (yogaClass) => {
    setBookingModalClass(yogaClass);
  };

  const handleSetActivePage = (page, id) => {
    switch (page) {
      case 'home':
        navigate('/');
        break;
      case 'classes':
        navigate('/classes');
        break;
      case 'classDetail':
        {
          const cId = id || selectedClassId;
          if (cId) navigate(`/classes/${cId}`);
          else navigate('/classes');
        }
        break;
      case 'instructors':
        navigate('/instructors');
        break;
      case 'bookings':
        navigate('/bookings');
        break;
      case 'profile':
        navigate('/profile');
        break;
      case 'blog':
        navigate('/blog');
        break;
      case 'blogDetail':
        {
          const bId = id || selectedBlogId;
          if (bId) navigate(`/blog/${bId}`);
          else navigate('/blog');
        }
        break;
      case 'about':
        navigate('/about');
        break;
      case 'contact':
        navigate('/contact');
        break;
      case 'admin':
        window.location.href = 'http://localhost:5174';
        break;
      default:
        navigate('/');
        break;
    }
  };

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col justify-between bg-[#fdfbf7]">
        <div className={isAuthPage ? "flex-1 flex flex-col justify-center" : ""}>
          {showHeaderFooter && <Navbar setActivePage={handleSetActivePage} onOpenAuth={() => setAuthModalOpen(true)} />}
          <main className={`animate-fadeIn ${isAuthPage ? 'flex-1 flex flex-col justify-center' : ''}`}>
            <Routes>
              <Route
                path="/"
                element={
                  isPort5174 ? (
                    <AdminRouteGuard />
                  ) : user ? (
                    <Home
                      setActivePage={handleSetActivePage}
                      setSelectedClassId={setSelectedClassId}
                      setSelectedBlogId={setSelectedBlogId}
                      onBookClass={handleBookClass}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route
                path="/classes"
                element={
                  user ? (
                    <Classes
                      setActivePage={handleSetActivePage}
                      setSelectedClassId={setSelectedClassId}
                      onBookClass={handleBookClass}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route
                path="/classes/:id"
                element={
                  user ? (
                    <ClassDetail
                      classId={selectedClassId}
                      setActivePage={handleSetActivePage}
                      onBookClass={handleBookClass}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route
                path="/instructors"
                element={
                  user ? (
                    <Instructors
                      setActivePage={handleSetActivePage}
                      setSelectedClassId={setSelectedClassId}
                      onBookClass={handleBookClass}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route
                path="/instructors/:id"
                element={user ? <InstructorDetail onBookClass={handleBookClass} /> : <UserLogin />}
              />
              <Route
                path="/blog"
                element={
                  user ? (
                    <Blog
                      setActivePage={handleSetActivePage}
                      setSelectedBlogId={setSelectedBlogId}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route
                path="/blog/:id"
                element={
                  user ? (
                    <BlogDetail
                      blogId={selectedBlogId}
                      setActivePage={handleSetActivePage}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
              <Route path="/about" element={user ? <About /> : <UserLogin />} />
              <Route path="/contact" element={user ? <Contact /> : <UserLogin />} />
              <Route path="/bookings" element={user ? <Bookings setActivePage={handleSetActivePage} /> : <UserLogin />} />
              <Route path="/profile" element={user ? <Profile /> : <UserLogin />} />
              <Route path="/login" element={<UserLogin initialMode="login" />} />
              <Route path="/register" element={<UserLogin initialMode="register" />} />
              <Route path="/cart" element={user ? <Cart onBookClass={handleBookClass} /> : <UserLogin />} />
              <Route path="/payment/confirmation" element={<PaymentConfirmation />} />
              <Route path="/payment/cancel" element={<PaymentCancel />} />
              <Route
                path="*"
                element={
                  isPort5174 ? (
                    <AdminRouteGuard />
                  ) : user ? (
                    <Home
                      setActivePage={handleSetActivePage}
                      setSelectedClassId={setSelectedClassId}
                      setSelectedBlogId={setSelectedBlogId}
                      onBookClass={handleBookClass}
                    />
                  ) : (
                    <UserLogin />
                  )
                }
              />
            </Routes>
          </main>
        </div>
        {showHeaderFooter && <Footer setActivePage={handleSetActivePage} />}

        {/* Global Booking & Payment Modal */}
        {bookingModalClass && (
          <BookingModal
            yogaClass={bookingModalClass}
            onClose={() => setBookingModalClass(null)}
            onBookingSuccess={() => {
              // Optional callback after booking success
            }}
          />
        )}

        {/* Global Auth Modal */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      </div>
    </CartProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
