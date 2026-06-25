import { useState } from 'react';
import { Heart, User, Calendar, Menu, X } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: UserProfile | null;
}

export default function Navbar({ currentTab, setTab, user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'departments', label: 'Departments' },
    { id: 'doctors', label: 'Doctors' },
  ];

  const handleNavClick = (tabId: string) => {
    setTab(tabId);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo */}
          <div className="flex items-center">
            <button
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2.5 text-2xl font-bold text-blue-600 transition hover:opacity-90"
              id="nav-logo"
            >
              <div className="p-2 bg-blue-50 rounded-xl border border-blue-100">
                <Heart className="w-6 h-6 text-blue-600 fill-blue-100 animate-pulse" />
              </div>
              <span className="font-sans tracking-tight text-slate-800">
                Medi<span className="text-blue-600">Trust</span>
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`font-semibold text-sm transition-colors relative py-1 ${
                  currentTab === item.id
                    ? 'text-blue-600'
                    : 'text-slate-600 hover:text-blue-600'
                }`}
                id={`nav-item-${item.id}`}
              >
                {item.label}
                {currentTab === item.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Desktop Call to Action buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => handleNavClick('portal')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                currentTab === 'portal'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
              id="nav-portal-btn"
            >
              <User className="w-4 h-4" />
              <span>{user ? 'Patient Portal' : 'Sign In'}</span>
            </button>
            <button
              onClick={() => handleNavClick('booking')}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold shadow-sm shadow-blue-100 transition duration-150 hover:shadow-md"
              id="nav-booking-btn"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
              aria-label="Toggle navigation menu"
              id="nav-mobile-toggle"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white" id="mobile-nav-menu">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`block w-full text-left px-4 py-2.5 rounded-xl font-semibold text-base ${
                  currentTab === item.id
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                }`}
                id={`mobile-nav-item-${item.id}`}
              >
                {item.label}
              </button>
            ))}
            <div className="border-t border-slate-200 my-4 pt-4 space-y-3 px-2">
              <button
                onClick={() => handleNavClick('portal')}
                className={`flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl font-semibold text-base transition ${
                  currentTab === 'portal'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
                id="mobile-nav-portal-btn"
              >
                <User className="w-5 h-5" />
                <span>{user ? 'Patient Portal' : 'Sign In'}</span>
              </button>
              <button
                onClick={() => handleNavClick('booking')}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold shadow-sm transition"
                id="mobile-nav-booking-btn"
              >
                <Calendar className="w-5 h-5" />
                <span>Book Appointment</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
