import React, { useState, useMemo } from 'react';
import {
  User, Calendar, Clock, FileText, Activity, TrendingUp, Plus, Search,
  Lock, Upload, Trash2, AlertCircle, Check, LogOut, Heart, HeartPulse,
  Info, Sparkles
} from 'lucide-react';
import { UserProfile, Appointment, MedicalRecord, Prescription, HealthMetric, UserRole } from '../types';
import { DEFAULT_USER, DEPARTMENTS, DOCTORS } from '../data';
import AiAssistant from './AiAssistant';
import DoctorDashboard from './DoctorDashboard';
import ReceptionistDashboard from './ReceptionistDashboard';
import AdminDashboard from './AdminDashboard';
import FirebaseAuthGate from './FirebaseAuthGate';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface PortalProps {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  records: MedicalRecord[];
  setRecords: React.Dispatch<React.SetStateAction<MedicalRecord[]>>;
  prescriptions: Prescription[];
  setPrescriptions: React.Dispatch<React.SetStateAction<Prescription[]>>;
  metrics: HealthMetric[];
  setMetrics: React.Dispatch<React.SetStateAction<HealthMetric[]>>;
  setTab: (tab: string) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
}

export default function Portal({
  user,
  setUser,
  appointments,
  setAppointments,
  records,
  setRecords,
  prescriptions,
  setPrescriptions,
  metrics,
  setMetrics,
  setTab,
  role,
  setRole
}: PortalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'ai_assistant' | 'appointments' | 'records' | 'analytics' | 'prescriptions'>('dashboard');
  
  // Search & Filters inside sub-tabs
  const [recordSearch, setRecordSearch] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState('all');

  // Secure Mock Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regBlood, setRegBlood] = useState('O+');
  const [regGender, setRegGender] = useState('Female');

  // State to toggle modals or add-item forms
  const [showAddRecordForm, setShowAddRecordForm] = useState(false);
  const [newRecTitle, setNewRecTitle] = useState('');
  const [newRecType, setNewRecType] = useState<MedicalRecord['type']>('Lab Report');
  const [newRecDoctor, setNewRecDoctor] = useState('');
  const [newRecDept, setNewRecDept] = useState('');
  const [newRecNotes, setNewRecNotes] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Health Metrics Entry state
  const [showAddMetricForm, setShowAddMetricForm] = useState(false);
  const [newSystolic, setNewSystolic] = useState('');
  const [newDiastolic, setNewDiastolic] = useState('');
  const [newHeartRate, setNewHeartRate] = useState('');
  const [newBloodSugar, setNewBloodSugar] = useState('');
  const [newWeight, setNewWeight] = useState('');

  // Prescription refill click state
  const [refillStatus, setRefillStatus] = useState<Record<string, string>>({});

  // Auth Handling
  const handleDemoSignIn = () => {
    setUser(DEFAULT_USER);
    setLoginEmail(DEFAULT_USER.email);
  };

  const handleCustomSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) return;
    
    // Simple custom profile simulation
    const customUser: UserProfile = {
      id: `patient-custom-${Date.now()}`,
      name: loginEmail.split('@')[0].toUpperCase(),
      email: loginEmail,
      phone: '+1 (555) 231-9080',
      dob: '1988-11-22',
      bloodGroup: 'B+',
      gender: 'Male',
      allergies: ['Dust Mites'],
      emergencyContact: {
        name: 'Jane Smith',
        phone: '+1 (555) 231-9000',
        relationship: 'Sibling'
      }
    };
    setUser(customUser);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPhone || !regDob) return;

    const registeredUser: UserProfile = {
      id: `patient-reg-${Date.now()}`,
      name: regName,
      email: regEmail,
      phone: regPhone,
      dob: regDob,
      bloodGroup: regBlood,
      gender: regGender,
      allergies: [],
      emergencyContact: {
        name: 'Family Member',
        phone: regPhone,
        relationship: 'Relative'
      }
    };
    setUser(registeredUser);
    setIsRegistering(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Failed to sign out from Firebase', err);
    }
    setUser(null);
    setLoginEmail('');
    setActiveSubTab('dashboard');
  };

  // Appointment Actions
  const handleCancelAppointment = (aptId: string) => {
    setAppointments(prev =>
      prev.map(apt => apt.id === aptId ? { ...apt, status: 'cancelled' } : apt)
    );
  };

  // Record Simulating Ingestion
  const simulateFileUpload = () => {
    setIsUploading(true);
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + 30;
      });
    }, 200);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      });
      simulateFileUpload();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      });
      simulateFileUpload();
    }
  };

  const handleAddRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecTitle || !newRecDoctor || !newRecDept || !newRecNotes) return;

    const newRec: MedicalRecord = {
      id: `rec-${Date.now()}`,
      patientId: user?.id || 'guest',
      type: newRecType,
      title: newRecTitle,
      date: new Date().toISOString().split('T')[0],
      doctorName: newRecDoctor,
      department: newRecDept,
      notes: newRecNotes,
      fileName: uploadedFile?.name || 'uploaded_clinical_summary.pdf',
      fileSize: uploadedFile?.size || '450 KB'
    };

    setRecords(prev => [newRec, ...prev]);
    setShowAddRecordForm(false);
    setNewRecTitle('');
    setNewRecDoctor('');
    setNewRecDept('');
    setNewRecNotes('');
    setUploadedFile(null);
    setUploadProgress(0);
  };

  // Health Metrics Addition
  const handleAddMetricSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSystolic || !newDiastolic || !newHeartRate || !newBloodSugar || !newWeight) return;

    const today = new Date();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedDate = `${monthNames[today.getMonth()]} ${today.getFullYear()}`;

    const newMetric: HealthMetric = {
      date: formattedDate,
      bloodPressureSystolic: parseInt(newSystolic),
      bloodPressureDiastolic: parseInt(newDiastolic),
      heartRate: parseInt(newHeartRate),
      bloodSugar: parseInt(newBloodSugar),
      weight: parseFloat(newWeight)
    };

    setMetrics(prev => [...prev, newMetric]);
    setShowAddMetricForm(false);
    setNewSystolic('');
    setNewDiastolic('');
    setNewHeartRate('');
    setNewBloodSugar('');
    setNewWeight('');
  };

  // Medication Refill simulation
  const handleRequestRefill = (rxId: string) => {
    setRefillStatus(prev => ({ ...prev, [rxId]: 'requesting' }));
    setTimeout(() => {
      setRefillStatus(prev => ({ ...prev, [rxId]: 'requested' }));
      setPrescriptions(prev =>
        prev.map(rx => rx.id === rxId && rx.refillsRemaining > 0
          ? { ...rx, refillsRemaining: rx.refillsRemaining - 1 }
          : rx
        )
      );
    }, 1500);
  };

  // Filter lists based on patient identity
  const patientAppointments = useMemo(() => {
    return appointments.filter(apt => apt.patientId === user?.id);
  }, [appointments, user]);

  const upcomingAppointment = useMemo(() => {
    return patientAppointments.find(apt => apt.status === 'scheduled');
  }, [patientAppointments]);

  const patientRecords = useMemo(() => {
    return records.filter(rec => rec.patientId === user?.id)
      .filter(rec => {
        const matchesSearch = rec.title.toLowerCase().includes(recordSearch.toLowerCase()) ||
          rec.doctorName.toLowerCase().includes(recordSearch.toLowerCase()) ||
          rec.notes.toLowerCase().includes(recordSearch.toLowerCase());
        const matchesType = recordTypeFilter === 'all' || rec.type === recordTypeFilter;
        return matchesSearch && matchesType;
      });
  }, [records, user, recordSearch, recordTypeFilter]);

  const patientPrescriptions = useMemo(() => {
    return prescriptions.filter(rx => rx.patientId === user?.id);
  }, [prescriptions, user]);

  // SVG Chart Geometry Calculations (Draws beautiful trend lines)
  const chartPoints = useMemo(() => {
    if (metrics.length === 0) return { sys: '', dia: '', hr: '', labels: [] };
    
    const width = 500;
    const height = 150;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = 160; // Max BP reference line
    const minVal = 50;  // Min reference line
    const valRange = maxVal - minVal;

    const xStep = chartWidth / (metrics.length - 1 || 1);

    const getX = (i: number) => padding + i * xStep;
    const getY = (val: number) => padding + chartHeight - ((val - minVal) / valRange) * chartHeight;

    const sysPoints: string[] = [];
    const diaPoints: string[] = [];
    const hrPoints: string[] = [];

    metrics.forEach((m, idx) => {
      const x = getX(idx);
      sysPoints.push(`${x},${getY(m.bloodPressureSystolic)}`);
      diaPoints.push(`${x},${getY(m.bloodPressureDiastolic)}`);
      hrPoints.push(`${x},${getY(m.heartRate)}`);
    });

    return {
      sys: `M ${sysPoints.join(' L ')}`,
      dia: `M ${diaPoints.join(' L ')}`,
      hr: `M ${hrPoints.join(' L ')}`,
      coordList: metrics.map((m, idx) => ({
        label: m.date,
        x: getX(idx),
        ySys: getY(m.bloodPressureSystolic),
        yDia: getY(m.bloodPressureDiastolic),
        yHr: getY(m.heartRate),
        sys: m.bloodPressureSystolic,
        dia: m.bloodPressureDiastolic,
        hr: m.heartRate
      }))
    };
  }, [metrics]);

  // Clinician Role Router Interceptors
  if (role === 'doctor') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans" id="doctor-portal-workspace">
        <DoctorDashboard
          appointments={appointments}
          setAppointments={setAppointments}
          records={records}
          setRecords={setRecords}
          prescriptions={prescriptions}
          setPrescriptions={setPrescriptions}
          metrics={metrics}
          user={user}
        />
      </div>
    );
  }

  if (role === 'receptionist') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans" id="receptionist-portal-workspace">
        <ReceptionistDashboard
          appointments={appointments}
          setAppointments={setAppointments}
          setTab={setTab}
        />
      </div>
    );
  }

  if (role === 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans" id="admin-portal-workspace">
        <AdminDashboard
          appointments={appointments}
          setAppointments={setAppointments}
        />
      </div>
    );
  }

  // Auth Gate Screen
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 font-sans flex flex-col items-center justify-center min-h-[70vh]" id="auth-gate-container">
        <FirebaseAuthGate 
          onAuthSuccess={(profile) => setUser(profile)} 
          title="Secure Patient Login"
          description="Access your secure medical charts, prescriptions, and digital EHR wallet."
        />
        <div className="mt-6 text-center space-y-3">
          <div className="relative flex py-2 items-center w-64 mx-auto" id="auth-divider">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Or Simulation</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>
          <button
            onClick={handleDemoSignIn}
            type="button"
            className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition duration-150 cursor-pointer"
            id="one-click-demo-btn"
          >
            One-Click Sign In as Jane Doe (Demo Profile)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans" id="patient-portal-container">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Navigation Sidebar */}
        <div className="lg:col-span-3 bg-white border border-slate-150 p-6 rounded-3xl space-y-6 shadow-sm" id="portal-sidebar">
          {/* Patient Header Card */}
          <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5" id="patient-sidebar-header">
            <div className="w-12 h-12 bg-blue-100 border border-blue-200 rounded-xl flex items-center justify-center font-bold text-blue-800 text-lg">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-slate-900 text-base leading-tight truncate">{user.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5 truncate">{user.email}</p>
              <p className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-wider">MRN: MT-2026-{user.id.split('-').pop()}</p>
            </div>
          </div>

          {/* Nav Links */}
          <div className="space-y-1" id="portal-sub-nav">
            {[
              { id: 'dashboard', label: 'EHR Dashboard', icon: Activity },
              { id: 'ai_assistant', label: 'AI Doctor Assistant', icon: Sparkles },
              { id: 'appointments', label: 'My Appointments', icon: Calendar },
              { id: 'records', label: 'Medical Records', icon: FileText },
              { id: 'analytics', label: 'Vitals & Analytics', icon: TrendingUp },
              { id: 'prescriptions', label: 'My Prescriptions', icon: Heart }
            ].map(sub => {
              const isActive = activeSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    setActiveSubTab(sub.id as any);
                    setShowAddRecordForm(false);
                    setShowAddMetricForm(false);
                  }}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold text-left transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-50'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                  id={`portal-nav-${sub.id}`}
                >
                  <sub.icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Stats sidebar footer */}
          <div className="border-t border-slate-100 pt-5 space-y-3 text-xs" id="patient-demographics-sidebar">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Blood Group:</span>
              <span className="font-extrabold text-slate-800 bg-red-50 border border-red-100 text-red-600 px-2 py-0.5 rounded-md">{user.bloodGroup}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">DOB:</span>
              <span className="font-bold text-slate-800">{user.dob}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Emergency:</span>
              <span className="font-bold text-slate-800 text-right">{user.emergencyContact.name} ({user.emergencyContact.relationship})</span>
            </div>
            <div className="flex justify-between text-[11px] font-medium text-red-500 bg-red-50 border border-red-100/50 p-2.5 rounded-xl">
              <span className="shrink-0 font-bold uppercase tracking-wider">Allergies:</span>
              <span className="text-right ml-1 font-bold">{user.allergies.length > 0 ? user.allergies.join(', ') : 'None Reported'}</span>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center justify-center gap-2 w-full py-2.5 border border-slate-200 hover:border-red-200 text-slate-600 hover:text-red-600 rounded-xl text-xs font-bold transition"
            id="portal-signout-btn"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Securely</span>
          </button>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-9" id="portal-content-panel">
          
          {/* AI Doctor Assistant Subtab */}
          {activeSubTab === 'ai_assistant' && (
            <div className="space-y-6 animate-fadeIn" id="subtab-ai-assistant-view">
              <AiAssistant user={user} />
            </div>
          )}

          {/* 1. DASHBOARD SUB-TAB */}
          {activeSubTab === 'dashboard' && (
            <div className="space-y-6" id="subtab-dashboard-view">
              {/* Header card */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
                <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none">
                  <HeartPulse className="w-72 h-72 translate-x-12 translate-y-12" />
                </div>
                <div className="relative z-10 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase bg-blue-400/30 border border-blue-300/30 px-3 py-1 rounded-full">
                    Official Electronic Health Record
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Welcome, {user.name}!</h2>
                  <p className="text-blue-100 text-xs sm:text-sm max-w-xl leading-relaxed font-medium">
                    You are logged into the secure MediTrust EHR engine. Access your validated lab results, manage active prescriptions, or review vitals curves from our outpatient centers.
                  </p>
                </div>
              </div>

              {/* Grid Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Upcoming appointment */}
                <div className="bg-white border border-slate-150 p-6 rounded-2xl flex flex-col justify-between shadow-sm" id="dash-appointment-card">
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start">
                      <span className="p-2.5 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl">
                        <Calendar className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 uppercase tracking-wider">
                        Active Slot
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Next Appointment</p>
                      {upcomingAppointment ? (
                        <div className="mt-1.5 space-y-1">
                          <p className="font-extrabold text-slate-800 text-sm sm:text-base leading-none">
                            {DOCTORS.find(d => d.id === upcomingAppointment.doctorId)?.name}
                          </p>
                          <p className="text-slate-500 text-xs font-medium">
                            {upcomingAppointment.date} at {upcomingAppointment.timeSlot}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 font-bold text-sm mt-1.5">No upcoming visits scheduled.</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (upcomingAppointment) {
                        setActiveSubTab('appointments');
                      } else {
                        setTab('booking');
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 text-left mt-6 pt-4 border-t border-slate-50 cursor-pointer"
                  >
                    <span>{upcomingAppointment ? 'Manage Appts' : 'Schedule Appt Now'}</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Latest vital parameters */}
                <div className="bg-white border border-slate-150 p-6 rounded-2xl flex flex-col justify-between shadow-sm" id="dash-vitals-card">
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start">
                      <span className="p-2.5 bg-rose-50 border border-rose-100 text-rose-500 rounded-xl">
                        <Activity className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100 uppercase tracking-wider">
                        Normal range
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Latest BP & Vitals</p>
                      {metrics.length > 0 ? (
                        <div className="mt-1.5 space-y-1">
                          <p className="font-extrabold text-slate-800 text-base leading-none">
                            {metrics[metrics.length - 1].bloodPressureSystolic}/{metrics[metrics.length - 1].bloodPressureDiastolic} <span className="text-xs text-slate-400 font-medium">mmHg</span>
                          </p>
                          <p className="text-slate-500 text-xs font-medium">
                            Pulse: {metrics[metrics.length - 1].heartRate} bpm | Glucose: {metrics[metrics.length - 1].bloodSugar} mg/dL
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 font-bold text-sm mt-1.5">No logs recorded yet.</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveSubTab('analytics')}
                    className="flex items-center justify-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 text-left mt-6 pt-4 border-t border-slate-50"
                  >
                    <span>Check Vitals Analytics</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Prescription summaries */}
                <div className="bg-white border border-slate-150 p-6 rounded-2xl flex flex-col justify-between shadow-sm" id="dash-prescriptions-card">
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start">
                      <span className="p-2.5 bg-blue-50 border border-blue-100 text-blue-500 rounded-xl">
                        <FileText className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 uppercase tracking-wider">
                        {patientPrescriptions.filter(rx => rx.refillsRemaining > 0).length} Refills
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Medications</p>
                      {patientPrescriptions.length > 0 ? (
                        <div className="mt-1.5 space-y-1">
                          <p className="font-extrabold text-slate-800 text-sm sm:text-base leading-none">
                            {patientPrescriptions[0].drugName}
                          </p>
                          <p className="text-slate-500 text-xs font-medium">
                            {patientPrescriptions[0].dosage} ({patientPrescriptions[0].frequency})
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 font-bold text-sm mt-1.5">No active medications.</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveSubTab('prescriptions')}
                    className="flex items-center justify-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 text-left mt-6 pt-4 border-t border-slate-50"
                  >
                    <span>Request Medication Refills</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Safety notice/Info */}
              <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-slate-700 text-xs leading-relaxed" id="dash-safety-tip">
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-800">Health Practitioner Advice Note</p>
                  <p className="text-slate-600 mt-0.5">
                    Remember to upload and record any diagnostic tests taken outside MediTrust facilities to keep your unified EHR profile up to date. Direct message capabilities can be simulated via clinic receipts.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 2. APPOINTMENTS SUB-TAB */}
          {activeSubTab === 'appointments' && (
            <div className="space-y-6" id="subtab-appointments-view">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Outpatient Consultations</h2>
                  <p className="text-slate-500 text-xs">Verify scheduled consult slots, cancellations, or complete logs.</p>
                </div>
                <button
                  onClick={() => setTab('booking')}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition cursor-pointer"
                  id="schedule-new-appt-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Request Consultation</span>
                </button>
              </div>

              {patientAppointments.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 font-medium">You have no scheduled clinical consultations.</p>
                  <button onClick={() => setTab('booking')} className="text-blue-600 font-bold text-xs mt-1 underline cursor-pointer">
                    Book Your First Slot
                  </button>
                </div>
              ) : (
                <div className="space-y-4" id="appointments-list">
                  {patientAppointments.map((apt) => {
                    const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                    const isUpcoming = apt.status === 'scheduled';
                    return (
                      <div
                        key={apt.id}
                        className={`bg-white border p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition ${
                          apt.status === 'cancelled'
                            ? 'border-slate-150 bg-slate-50/50 opacity-60'
                            : 'border-slate-150 hover:shadow-sm'
                        }`}
                        id={`apt-item-${apt.id}`}
                      >
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0">
                            {doc && (
                              <img
                                src={doc.image}
                                alt={doc.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">{doc?.name}</h4>
                            <p className="text-xs text-slate-400 font-semibold">{doc?.specialty}</p>
                            <div className="flex items-center gap-4 text-[11px] sm:text-xs text-slate-500 mt-2 font-medium">
                              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-blue-600" /> {apt.date}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-600" /> {apt.timeSlot}</span>
                            </div>
                            <p className="text-slate-600 text-[11px] sm:text-xs leading-normal font-medium mt-2 max-w-lg bg-slate-50 p-2.5 rounded-lg">
                              <span className="font-bold text-slate-700">Reason:</span> {apt.reason}
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-end gap-2.5 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-3.5 sm:pt-0 shrink-0">
                          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border tracking-wider ${
                            apt.status === 'scheduled'
                              ? 'bg-blue-50 border-blue-100 text-blue-700'
                              : apt.status === 'completed'
                                ? 'bg-slate-100 border-slate-200 text-slate-600'
                                : 'bg-red-50 border-red-150 text-red-600'
                          }`}>
                            {apt.status}
                          </span>
                          
                          {isUpcoming && (
                            <button
                              onClick={() => handleCancelAppointment(apt.id)}
                              className="px-3 py-1.5 border border-red-100 hover:border-red-200 bg-red-50/20 hover:bg-red-50 text-red-600 hover:text-red-700 rounded-lg text-xs font-bold transition ml-auto sm:ml-0"
                              id={`cancel-btn-${apt.id}`}
                            >
                              Cancel Booking
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. MEDICAL RECORDS SUB-TAB */}
          {activeSubTab === 'records' && (
            <div className="space-y-6" id="subtab-records-view">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Clinical Documents Wallet</h2>
                  <p className="text-slate-500 text-xs">Access verified physician notes, lipid panels, laboratory data, and radiography files.</p>
                </div>
                <button
                  onClick={() => setShowAddRecordForm(!showAddRecordForm)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-sm shrink-0 cursor-pointer"
                  id="show-add-record-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddRecordForm ? 'Close Upload Panel' : 'Ingest External Record'}</span>
                </button>
              </div>

              {/* Upload panel (simulates Drag-and-Drop) */}
              {showAddRecordForm && (
                <form onSubmit={handleAddRecordSubmit} className="bg-slate-50 border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-6 animate-in slide-in-from-top-4 duration-150" id="add-record-form">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Ingest External Clinical Document</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="rec-title">Record Title <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="rec-title"
                        required
                        placeholder="e.g. Metabolic Blood Profile"
                        value={newRecTitle}
                        onChange={(e) => setNewRecTitle(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="rec-type">Record Category <span className="text-red-500">*</span></label>
                      <select
                        id="rec-type"
                        required
                        value={newRecType}
                        onChange={(e) => setNewRecType(e.target.value as any)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none rounded-xl text-sm cursor-pointer"
                      >
                        <option value="Lab Report">Lab Report</option>
                        <option value="Imaging">Imaging (X-Ray, MRI)</option>
                        <option value="Vaccination">Vaccination Card</option>
                        <option value="Prescription">Prescription</option>
                        <option value="Clinical Note">Clinical Note</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="rec-doctor">Attending Doctor <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="rec-doctor"
                        required
                        placeholder="e.g. Dr. Sarah Jenkins"
                        value={newRecDoctor}
                        onChange={(e) => setNewRecDoctor(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="rec-dept">Clinic Department <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="rec-dept"
                        required
                        placeholder="e.g. Cardiology"
                        value={newRecDept}
                        onChange={(e) => setNewRecDept(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm transition"
                      />
                    </div>
                  </div>

                  {/* Drag and Drop Box */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Secure Document Attachment</span>
                    <div
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-white p-6 rounded-2xl text-center space-y-2 cursor-pointer transition flex flex-col items-center justify-center relative"
                      id="drag-drop-zone"
                    >
                      <input
                        type="file"
                        id="file-attachment"
                        onChange={handleFileSelect}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept=".pdf,.png,.jpg,.jpeg"
                      />
                      <Upload className="w-8 h-8 text-slate-400" />
                      <p className="text-xs font-bold text-slate-700">Drag & Drop clinical file or <span className="text-blue-600 underline">Browse files</span></p>
                      <p className="text-[10px] text-slate-400">Supports PDF, PNG, or JPEG formats up to 10MB</p>
                    </div>
                  </div>

                  {/* Progress bar simulation */}
                  {uploadedFile && (
                    <div className="bg-white border border-slate-150 p-4 rounded-xl space-y-2.5 text-xs">
                      <div className="flex justify-between items-center font-semibold text-slate-700">
                        <span className="truncate max-w-xs">{uploadedFile.name} ({uploadedFile.size})</span>
                        <span className="text-blue-600 font-bold">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all duration-150"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="rec-notes">Clinical Notes / Findings <span className="text-red-500">*</span></label>
                    <textarea
                      id="rec-notes"
                      rows={3}
                      required
                      placeholder="Input diagnostic findings, recommended supplements or physician advises..."
                      value={newRecNotes}
                      onChange={(e) => setNewRecNotes(e.target.value)}
                      className="w-full p-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm transition resize-none"
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => setShowAddRecordForm(false)}
                      type="button"
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-150 text-slate-700 rounded-xl text-xs font-bold transition"
                    >
                      Cancel Ingestion
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-sm cursor-pointer"
                      id="save-record-btn"
                    >
                      Validate & Save Document
                    </button>
                  </div>
                </form>
              )}

              {/* Filters & Search Row */}
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3" id="records-filters-row">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search documents, doctors..."
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 w-full sm:w-auto justify-start sm:justify-end">
                  {['all', 'Lab Report', 'Imaging', 'Vaccination', 'Prescription'].map(type => (
                    <button
                      key={type}
                      onClick={() => setRecordTypeFilter(type)}
                      className={`px-3 py-1.5 text-[11px] font-bold rounded-lg border transition ${
                        recordTypeFilter === type
                          ? 'bg-slate-800 border-slate-800 text-white'
                          : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                      id={`type-filter-${type.replace(' ', '-')}`}
                    >
                      {type === 'all' ? 'All Records' : type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Records Accordions */}
              {patientRecords.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 font-medium">No matching clinical records found.</p>
                </div>
              ) : (
                <div className="space-y-4" id="records-accordion-list">
                  {patientRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="bg-white border border-slate-150 rounded-2xl overflow-hidden hover:border-slate-300 transition"
                      id={`rec-item-${rec.id}`}
                    >
                      {/* Accordion header */}
                      <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50">
                        <div className="space-y-1 min-w-0">
                          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            rec.type === 'Lab Report'
                              ? 'bg-blue-50 border-blue-100 text-blue-700'
                              : rec.type === 'Imaging'
                                ? 'bg-purple-50 border-purple-100 text-purple-700'
                                : rec.type === 'Vaccination'
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                  : 'bg-slate-100 border-slate-250 text-slate-600'
                          }`}>
                            {rec.type}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug mt-1.5 truncate">{rec.title}</h4>
                          <p className="text-xs text-slate-400 font-semibold">Attending: {rec.doctorName} ({rec.department})</p>
                        </div>
                        
                        <div className="flex sm:flex-col items-end gap-1 shrink-0 text-right">
                          <span className="text-xs font-bold text-slate-700">{rec.date}</span>
                          {rec.fileName && (
                            <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                              {rec.fileName}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Accordion Content */}
                      <div className="p-5 bg-slate-50/50 space-y-3 border-t border-slate-50">
                        <div className="space-y-1">
                          <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">EHR Diagnostic Summary / Clinical Notes</p>
                          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium">
                            {rec.notes}
                          </p>
                        </div>

                        {rec.fileName && (
                          <div className="flex items-center justify-between border-t border-slate-200/60 pt-3.5 mt-4">
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                              <span className="font-semibold truncate max-w-[200px]">{rec.fileName} ({rec.fileSize})</span>
                            </div>
                            <button
                              onClick={() => alert(`Simulated secure file download initiated for: ${rec.fileName}`)}
                              className="px-3.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-250 hover:border-slate-350 text-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-1"
                            >
                              <span>Download PDF</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. HEALTH ANALYTICS SUB-TAB */}
          {activeSubTab === 'analytics' && (
            <div className="space-y-6" id="subtab-analytics-view">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Vitals & Health Trends</h2>
                  <p className="text-slate-500 text-xs font-semibold">Continuous tracking of patient blood pressure trends, heart rate parameters, and systemic weight charts.</p>
                </div>
                <button
                  onClick={() => setShowAddMetricForm(!showAddMetricForm)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-sm shrink-0 cursor-pointer"
                  id="show-add-vitals-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddMetricForm ? 'Close Entry Form' : 'Log Daily Vitals'}</span>
                </button>
              </div>

              {/* Add Vitals Log Panel */}
              {showAddMetricForm && (
                <form onSubmit={handleAddMetricSubmit} className="bg-slate-50 border border-slate-200 p-6 rounded-2xl space-y-6 animate-in slide-in-from-top-4 duration-150" id="add-vitals-form">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Log Current Physical Vitals</h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="vital-sys">Systolic BP <span className="text-slate-400">(mmHg)</span></label>
                      <input
                        type="number"
                        id="vital-sys"
                        required
                        placeholder="e.g. 120"
                        value={newSystolic}
                        onChange={(e) => setNewSystolic(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-sm font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="vital-dia">Diastolic BP <span className="text-slate-400">(mmHg)</span></label>
                      <input
                        type="number"
                        id="vital-dia"
                        required
                        placeholder="e.g. 80"
                        value={newDiastolic}
                        onChange={(e) => setNewDiastolic(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-sm font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="vital-pulse">Heart Rate <span className="text-slate-400">(BPM)</span></label>
                      <input
                        type="number"
                        id="vital-pulse"
                        required
                        placeholder="e.g. 72"
                        value={newHeartRate}
                        onChange={(e) => setNewHeartRate(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-sm font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="vital-sugar">Blood Sugar <span className="text-slate-400">(mg/dL)</span></label>
                      <input
                        type="number"
                        id="vital-sugar"
                        required
                        placeholder="e.g. 90"
                        value={newBloodSugar}
                        onChange={(e) => setNewBloodSugar(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-sm font-bold"
                      />
                    </div>
                    <div className="space-y-1 col-span-2 sm:col-span-1">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="vital-weight">Weight <span className="text-slate-400">(lbs)</span></label>
                      <input
                        type="number"
                        step="0.1"
                        id="vital-weight"
                        required
                        placeholder="e.g. 140"
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-sm font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      onClick={() => setShowAddMetricForm(false)}
                      type="button"
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-150 text-slate-700 rounded-xl text-xs font-bold transition"
                    >
                      Cancel Entry
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-sm cursor-pointer"
                      id="save-vitals-btn"
                    >
                      Log Medical Parameters
                    </button>
                  </div>
                </form>
              )}

              {/* Beautiful Interactive SVG Charts */}
              <div className="bg-white border border-slate-150 p-6 sm:p-8 rounded-3xl space-y-6 shadow-sm" id="health-analytics-trends">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">Blood Pressure & Heart Rate Trends</h3>
                    <p className="text-slate-500 text-xs">Chronological graph overlay tracking outpatient clinical logs.</p>
                  </div>
                  
                  {/* Legend */}
                  <div className="flex items-center gap-4 text-xs font-bold pt-1.5 sm:pt-0">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-blue-500 rounded-full inline-block" /> Systolic</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-indigo-500 rounded-full inline-block" /> Diastolic</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-rose-500 rounded-full inline-block animate-pulse" /> Heart Rate</span>
                  </div>
                </div>

                {/* Draw SVG Chart */}
                <div className="relative overflow-x-auto" id="svg-trend-graph">
                  <svg className="w-full min-w-[500px] h-[180px] bg-slate-50/50 rounded-2xl border border-slate-100 p-2" viewBox="0 0 500 150">
                    {/* Draw background grids */}
                    {[50, 80, 110, 140].map((v, i) => {
                      const y = 30 + (150 - 30 * 2) - ((v - 50) / 110) * (150 - 30 * 2);
                      return (
                        <g key={i}>
                          <line x1="30" y1={y} x2="470" y2={y} stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3,3" />
                          <text x="12" y={y + 3} fill="#94a3b8" fontSize="8" fontWeight="bold">{v}</text>
                        </g>
                      );
                    })}

                    {/* Chart lines */}
                    {metrics.length > 1 && (
                      <>
                        {/* Systolic Line */}
                        <path d={chartPoints.sys} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        {/* Diastolic Line */}
                        <path d={chartPoints.dia} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        {/* Heart Rate Line */}
                        <path d={chartPoints.hr} fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4,2" strokeLinecap="round" strokeLinejoin="round" />
                      </>
                    )}

                    {/* Plot points & Intersections */}
                    {chartPoints.coordList?.map((pt, i) => (
                      <g key={i}>
                        {/* Systolic dot */}
                        <circle cx={pt.x} cy={pt.ySys} r="4" fill="#ffffff" stroke="#3b82f6" strokeWidth="2.5" />
                        {/* Diastolic dot */}
                        <circle cx={pt.x} cy={pt.yDia} r="4" fill="#ffffff" stroke="#6366f1" strokeWidth="2.5" />
                        {/* Heart rate dot */}
                        <circle cx={pt.x} cy={pt.yHr} r="3" fill="#f43f5e" />

                        {/* Labels */}
                        <text x={pt.x} y="145" fill="#64748b" fontSize="8" fontWeight="bold" textAnchor="middle">{pt.label}</text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Vitals History List */}
              <div className="bg-white border border-slate-150 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm" id="health-analytics-list">
                <h3 className="font-extrabold text-slate-900 text-base">Recorded Outpatient Measurements</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse" id="vitals-table">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="pb-3 text-[10px]">Log Month</th>
                        <th className="pb-3 text-[10px]">BP (Systolic / Diastolic)</th>
                        <th className="pb-3 text-[10px]">Heart Pulse (BPM)</th>
                        <th className="pb-3 text-[10px]">Blood Glucose (mg/dL)</th>
                        <th className="pb-3 text-[10px]">Weight (lbs)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {metrics.slice().reverse().map((m, i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="py-3 text-slate-800 font-extrabold">{m.date}</td>
                          <td className="py-3">
                            <span className="text-blue-600">{m.bloodPressureSystolic}</span> / <span className="text-indigo-600">{m.bloodPressureDiastolic}</span> mmHg
                          </td>
                          <td className="py-3 text-rose-500">{m.heartRate} bpm</td>
                          <td className="py-3 text-amber-600">{m.bloodSugar} mg/dL</td>
                          <td className="py-3 text-slate-600">{m.weight} lbs</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* 5. PRESCRIPTIONS SUB-TAB */}
          {activeSubTab === 'prescriptions' && (
            <div className="space-y-6" id="subtab-prescriptions-view">
              
              {/* Header */}
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Active Medications</h2>
                <p className="text-slate-500 text-xs">Verify prescription dosages, refill dates, and request refills directly from pharmacy dispensers.</p>
              </div>

              {patientPrescriptions.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 font-medium">No active medical prescriptions on file.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="prescriptions-grid">
                  {patientPrescriptions.map((rx) => {
                    const status = refillStatus[rx.id] || 'idle';
                    const hasRefills = rx.refillsRemaining > 0;
                    return (
                      <div
                        key={rx.id}
                        className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                        id={`rx-item-${rx.id}`}
                      >
                        <div className="space-y-4">
                          <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold tracking-wider bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded uppercase">
                                Rx Active
                              </span>
                              <h4 className="font-extrabold text-slate-950 text-base mt-2 truncate">{rx.drugName}</h4>
                              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Authorized: {rx.doctorName}</p>
                            </div>
                            <span className="text-[10px] text-slate-400 font-extrabold font-mono bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded">
                              ID: {rx.id}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
                            <div className="space-y-1">
                              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Dosage Level</span>
                              <p className="text-slate-800 font-extrabold">{rx.dosage}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Frequency</span>
                              <p className="text-slate-800 font-extrabold">{rx.frequency}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Course Duration</span>
                              <p className="text-slate-800 font-extrabold">{rx.duration}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Remaining Refills</span>
                              <p className={`font-extrabold ${hasRefills ? 'text-blue-600' : 'text-red-500'}`}>{rx.refillsRemaining} Refills</p>
                            </div>
                          </div>

                          <div className="border-t border-slate-50 pt-4 text-xs">
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Pharmacy Instructions</p>
                            <p className="text-slate-600 font-medium leading-relaxed mt-1">{rx.instructions}</p>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 pt-4 mt-6 flex justify-between items-center gap-3">
                          <span className="text-[10px] text-slate-400 font-medium">Valid {rx.startDate} to {rx.endDate}</span>
                          
                          <button
                            onClick={() => handleRequestRefill(rx.id)}
                            disabled={!hasRefills || status === 'requesting' || status === 'requested'}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                              status === 'requested'
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-600 cursor-default'
                                : status === 'requesting'
                                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : hasRefills
                                    ? 'bg-blue-600 hover:bg-blue-700 border-blue-600 text-white shadow-sm'
                                    : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                            id={`refill-btn-${rx.id}`}
                          >
                            {status === 'requested' ? (
                              <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Refill Authorized</span>
                            ) : status === 'requesting' ? (
                              <span>Contacting Pharmacy...</span>
                            ) : hasRefills ? (
                              <span>Request Online Refill</span>
                            ) : (
                              <span>No Refills Available</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
