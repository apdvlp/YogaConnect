import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';

// Pages
import Home from './pages/Home';
import Classes from './pages/Classes';
import ClassDetail from './pages/ClassDetail';
import Instructors from './pages/Instructors';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [bookingModalClass, setBookingModalClass] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleBookClass = (yogaClass) => {
    setBookingModalClass(yogaClass);
  };

  const renderCurrentPage = () => {
    switch (activePage) {
      case 'home':
        return (
          <Home
            setActivePage={setActivePage}
            setSelectedClassId={setSelectedClassId}
            setSelectedBlogId={setSelectedBlogId}
            onBookClass={handleBookClass}
          />
        );
      case 'classes':
        return (
          <Classes
            setActivePage={setActivePage}
            setSelectedClassId={setSelectedClassId}
            onBookClass={handleBookClass}
          />
        );
      case 'classDetail':
        return (
          <ClassDetail
            classId={selectedClassId}
            setActivePage={setActivePage}
            onBookClass={handleBookClass}
          />
        );
      case 'instructors':
        return (
          <Instructors
            setActivePage={setActivePage}
            setSelectedClassId={setSelectedClassId}
            onBookClass={handleBookClass}
          />
        );
      case 'bookings':
        return <Bookings setActivePage={setActivePage} />;
      case 'profile':
        return <Profile />;
      case 'blog':
        return (
          <Blog
            setActivePage={setActivePage}
            setSelectedBlogId={setSelectedBlogId}
          />
        );
      case 'blogDetail':
        return (
          <BlogDetail
            blogId={selectedBlogId}
            setActivePage={setActivePage}
          />
        );
      case 'about':
        return <About />;
      case 'contact':
        return <Contact />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return (
          <Home
            setActivePage={setActivePage}
            setSelectedClassId={setSelectedClassId}
            setSelectedBlogId={setSelectedBlogId}
            onBookClass={handleBookClass}
          />
        );
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col justify-between bg-[#fdfbf7]">
        <div>
          <Navbar activePage={activePage} setActivePage={setActivePage} onOpenAuth={() => setAuthModalOpen(true)} />
          <main className="animate-fadeIn">
            {renderCurrentPage()}
          </main>
        </div>
        <Footer setActivePage={setActivePage} />

        {/* Global Booking & Payment Modal */}
        {bookingModalClass && (
          <BookingModal
            yogaClass={bookingModalClass}
            onClose={() => setBookingModalClass(null)}
            onBookingSuccess={(b) => {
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
    </AuthProvider>
  );
}

