import { Heart, MapPin, Phone, Mail, Clock } from 'lucide-react';

interface FooterProps {
  setTab: (tab: string) => void;
}

export default function Footer({ setTab }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleNavClick = (tabId: string) => {
    setTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 font-sans" id="main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Col */}
          <div className="space-y-4" id="footer-brand-col">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-950 rounded-xl border border-blue-900">
                <Heart className="w-6 h-6 text-blue-400 fill-blue-950 animate-pulse" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                Medi<span className="text-blue-400">Trust</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Providing compassionate, patient-centered healthcare driven by clinical excellence, state-of-the-art technology, and a dedicated team of medical experts.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/50 border border-red-900/60 rounded-full text-xs font-semibold text-red-400">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                Emergency Line: +1 (555) 911-0000
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4" id="footer-links-col">
            <h3 className="text-white font-semibold text-base tracking-wide uppercase">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => handleNavClick('home')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  Home Page
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('about')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  About Our Hospital
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  Medical Departments
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('doctors')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  Find a Doctor
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('portal')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  Patient Portal Login
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('booking')} className="hover:text-blue-400 transition-colors cursor-pointer">
                  Request Appointment
                </button>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div className="space-y-4" id="footer-deps-col">
            <h3 className="text-white font-semibold text-base tracking-wide uppercase">Our Specialities</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors text-left cursor-pointer">
                  Cardiology & Vascular
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors text-left cursor-pointer">
                  Pediatrics & Child Health
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors text-left cursor-pointer">
                  Neurology & Brain Sciences
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors text-left cursor-pointer">
                  Orthopedics & Joint Surgery
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('departments')} className="hover:text-blue-400 transition-colors text-left cursor-pointer">
                  General Diagnostic Lab
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4" id="footer-contact-col">
            <h3 className="text-white font-semibold text-base tracking-wide uppercase">Contact Info</h3>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <span>100 Medical Plaza Blvd, Suite 400, Metro City, MC 90210</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>info@meditrust-hospital.org</span>
              </li>
              <li className="flex items-start gap-3 border-t border-slate-800 pt-3">
                <Clock className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                <div>
                  <p className="text-white font-medium">Outpatient Hours:</p>
                  <p className="text-xs text-slate-500">Mon - Fri: 7:00 AM - 8:00 PM</p>
                  <p className="text-xs text-slate-500">Sat - Sun: 8:00 AM - 4:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4" id="footer-bottom">
          <p className="text-xs text-slate-500 text-center sm:text-left">
            &copy; {currentYear} MediTrust Healthcare Inc. All rights reserved. Built with advanced electronic health record compliance.
          </p>
          <div className="flex space-x-6 text-xs text-slate-500">
            <a href="#" className="hover:text-blue-400">Privacy Policy</a>
            <a href="#" className="hover:text-blue-400">Terms of Use</a>
            <a href="#" className="hover:text-blue-400">EHR Patient Guidelines</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
