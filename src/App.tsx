import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import About from './components/About';
import Departments from './components/Departments';
import Doctors from './components/Doctors';
import Booking from './components/Booking';
import Portal from './components/Portal';

import {
  PRELOADED_APPOINTMENTS,
  PRELOADED_RECORDS,
  PRELOADED_PRESCRIPTIONS,
  PRELOADED_METRICS,
  DEFAULT_USER
} from './data';
import { Appointment, MedicalRecord, Prescription, HealthMetric, UserProfile, UserRole } from './types';

export default function App() {
  const [tab, setTab] = useState<string>('home');
  const [role, setRole] = useState<UserRole>('patient');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);

  // Secure User State (Default to Jane Doe logged in for instant high-fidelity experience, or null for login gate)
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('meditrust_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER; // Default to Jane Doe preloaded
  });

  // Global Patient records & metrics syncing
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('meditrust_appointments');
    return saved ? JSON.parse(saved) : PRELOADED_APPOINTMENTS;
  });

  const [records, setRecords] = useState<MedicalRecord[]>(() => {
    const saved = localStorage.getItem('meditrust_records');
    return saved ? JSON.parse(saved) : PRELOADED_RECORDS;
  });

  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => {
    const saved = localStorage.getItem('meditrust_prescriptions');
    return saved ? JSON.parse(saved) : PRELOADED_PRESCRIPTIONS;
  });

  const [metrics, setMetrics] = useState<HealthMetric[]>(() => {
    const saved = localStorage.getItem('meditrust_metrics');
    return saved ? JSON.parse(saved) : PRELOADED_METRICS;
  });

  // Effects to synchronize with localStorage
  useEffect(() => {
    localStorage.setItem('meditrust_user', user ? JSON.stringify(user) : '');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('meditrust_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('meditrust_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('meditrust_prescriptions', JSON.stringify(prescriptions));
  }, [prescriptions]);

  useEffect(() => {
    localStorage.setItem('meditrust_metrics', JSON.stringify(metrics));
  }, [metrics]);

  // Hook up booking callback
  const handleAddAppointment = (newApt: Appointment) => {
    setAppointments((prev) => [newApt, ...prev]);
  };

  // Render matching page
  const renderPageContent = () => {
    switch (tab) {
      case 'home':
        return (
          <Home
            setTab={setTab}
            setSelectedDeptId={setSelectedDeptId}
          />
        );
      case 'about':
        return <About />;
      case 'departments':
        return (
          <Departments
            selectedDeptId={selectedDeptId}
            setSelectedDeptId={setSelectedDeptId}
            setTab={setTab}
            setSelectedDoctorId={setSelectedDoctorId}
          />
        );
      case 'doctors':
        return (
          <Doctors
            selectedDoctorId={selectedDoctorId}
            setSelectedDoctorId={setSelectedDoctorId}
            setTab={setTab}
          />
        );
      case 'booking':
        return (
          <Booking
            selectedDoctorId={selectedDoctorId}
            setSelectedDoctorId={setSelectedDoctorId}
            user={user}
            setUser={setUser}
            onAddAppointment={handleAddAppointment}
            setTab={setTab}
            appointments={appointments}
          />
        );
      case 'portal':
        return (
          <Portal
            user={user}
            setUser={setUser}
            appointments={appointments}
            setAppointments={setAppointments}
            records={records}
            setRecords={setRecords}
            prescriptions={prescriptions}
            setPrescriptions={setPrescriptions}
            metrics={metrics}
            setMetrics={setMetrics}
            setTab={setTab}
            role={role}
            setRole={setRole}
          />
        );
      default:
        return <Home setTab={setTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans selection:bg-teal-500 selection:text-white" id="meditrust-app">
      <div>
        {/* Role Switcher Simulator Bar */}
        <div className="bg-slate-900 text-slate-100 py-3 px-4 text-xs font-sans border-b border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center z-50 relative shadow-inner">
          <div className="flex items-center gap-2.5">
            <div className="p-1 bg-blue-600/20 border border-blue-500/30 rounded-lg text-blue-400">
              <ShieldAlert className="w-4 h-4 text-blue-400 animate-pulse" />
            </div>
            <div>
              <p className="font-extrabold text-slate-200">MediTrust Role Simulator Hub</p>
              <p className="text-[10px] text-slate-400 font-medium">Click any perspective below to immediately audit role-based access controls:</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {([
              { id: 'patient', label: 'Patient View' },
              { id: 'doctor', label: 'Doctor View' },
              { id: 'receptionist', label: 'Receptionist View' },
              { id: 'admin', label: 'Admin & Analytics' }
            ] as { id: UserRole; label: string }[]).map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    setRole(r.id);
                    setTab('portal');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-3.5 py-1.5 rounded-xl font-extrabold uppercase tracking-wider text-[10px] transition cursor-pointer border ${
                    active 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                      : 'bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 border-slate-700/80'
                  }`}
                  id={`role-btn-${r.id}`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Header */}
        <Navbar
          currentTab={tab}
          setTab={setTab}
          user={user}
        />

        {/* Transition Wrapper */}
        <main className="relative" id="main-content-layout">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              id="animated-page-wrapper"
            >
              {renderPageContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Structured Footer */}
      <Footer setTab={setTab} />
    </div>
  );
}
