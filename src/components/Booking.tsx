import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Stethoscope, CheckCircle, ArrowRight, ArrowLeft, User, Mail, Phone, Info, Building } from 'lucide-react';
import { DEPARTMENTS, DOCTORS, BRANCHES } from '../data';
import { Appointment, UserProfile, Branch } from '../types';
import FirebaseAuthGate from './FirebaseAuthGate';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface BookingProps {
  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  onAddAppointment: (apt: Appointment) => void;
  setTab: (tab: string) => void;
  appointments: Appointment[];
}

const TIME_SLOTS = [
  '09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM',
  '01:30 PM', '02:15 PM', '03:00 PM', '03:45 PM'
];

export default function Booking({
  selectedDoctorId,
  setSelectedDoctorId,
  user,
  setUser,
  onAddAppointment,
  setTab,
  appointments
}: BookingProps) {
  const [step, setStep] = useState(1);
  const [branchId, setBranchId] = useState('branch-central');
  const [departmentId, setDepartmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  
  // Patient details
  const [patientName, setPatientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');

  // Confirmation state
  const [bookingRef, setBookingRef] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  // If a doctor was selected from another page, auto-set their branch, department, and ID
  useEffect(() => {
    if (selectedDoctorId) {
      const doc = DOCTORS.find((d) => d.id === selectedDoctorId);
      if (doc) {
        setBranchId(doc.branchId || 'branch-central');
        setDepartmentId(doc.departmentId);
        setDoctorId(doc.id);
      }
    }
  }, [selectedDoctorId]);

  // If patient profile changes, autofill details
  useEffect(() => {
    if (user) {
      setPatientName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
    }
  }, [user]);

  // Handle branch changes
  const handleBranchChange = (newBId: string) => {
    setBranchId(newBId);
    // Reset doctor selection since they might not belong to this branch
    setDoctorId('');
    setSelectedDoctorId(null);
  };

  // Handle department changes - reset selected doctor unless they are in the newly selected department
  const handleDepartmentChange = (deptId: string) => {
    setDepartmentId(deptId);
    const selectedDoc = DOCTORS.find((d) => d.id === doctorId);
    if (!selectedDoc || selectedDoc.departmentId !== deptId || selectedDoc.branchId !== branchId) {
      setDoctorId('');
      setSelectedDoctorId(null);
    }
  };

  // Filter doctors based on selected branch AND department
  const availableDoctors = DOCTORS.filter((doc) => 
    (!branchId || doc.branchId === branchId) &&
    (!departmentId || doc.departmentId === departmentId)
  );
  
  const activeDoctor = DOCTORS.find((d) => d.id === doctorId);
  const activeBranch = BRANCHES.find((b) => b.id === (activeDoctor?.branchId || branchId));

  // Determine if a specific timeslot is already booked on the selected date for this doctor
  const isSlotBooked = (slot: string) => {
    if (!doctorId || !date) return false;
    return appointments.some(
      (apt) => apt.doctorId === doctorId && apt.date === date && apt.timeSlot === slot && apt.status !== 'cancelled'
    );
  };

  // Auto suggest first available timeslot when date changes
  useEffect(() => {
    if (date && doctorId) {
      // Find the first unbooked slot
      const firstAvailable = TIME_SLOTS.find(slot => !isSlotBooked(slot));
      if (firstAvailable) {
        setTimeSlot(firstAvailable);
      } else {
        setTimeSlot(''); // All slots booked
      }
    }
  }, [date, doctorId]);

  const handleNextStep = () => {
    if (step === 1 && (!branchId || !departmentId || !doctorId)) return;
    if (step === 2 && (!date || !timeSlot)) return;
    if (step === 3 && (!patientName || !email || !phone || !reason)) return;
    
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId || !departmentId || !doctorId || !date || !timeSlot || !patientName || !email || !phone || !reason) {
      return;
    }

    const refId = `MT-${Math.floor(100000 + Math.random() * 900000)}`;
    const newApt: Appointment = {
      id: refId,
      patientId: user?.id || 'patient-guest',
      patientName,
      email,
      phone,
      departmentId,
      doctorId,
      date,
      timeSlot,
      reason,
      status: 'scheduled'
    };

    onAddAppointment(newApt);
    setBookingRef(refId);
    setIsConfirmed(true);

    // Save appointment to Firestore
    try {
      await setDoc(doc(db, 'appointments', refId), newApt);
    } catch (err) {
      console.error('Failed to save appointment to Firestore', err);
    }

    // Send Real-Time Transactional Email Confirmation to Outbox API
    try {
      const docName = activeDoctor?.name || 'MediTrust Staff Physician';
      const branchLabel = activeBranch?.name || 'MediTrust Central Clinic';
      await fetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          subject: `Confirmed: Clinical Appointment with ${docName}`,
          body: `Dear ${patientName},\n\nYour clinical consultation at ${branchLabel} has been successfully scheduled and locked:\n\nPhysician Specialist: ${docName}\nClinical Appointment Code: ${refId}\nScheduled Date: ${date}\nAssigned Arrival Time: ${timeSlot}\nReason for Visit: ${reason}\n\nPlease arrive 10 minutes prior to your slot to complete standard diagnostic pre-checks. If you need to cancel or reschedule, please access the interactive MediTrust Patient Portal.\n\nWarm regards,\nMediTrust Desk Services Division`,
          type: 'confirmation',
          patientName: patientName
        })
      });
    } catch (err) {
      console.error('Failed to dispatch booking notification email', err);
    }
  };

  const handleGoToPortal = () => {
    // Clear selections
    setDepartmentId('');
    setDoctorId('');
    setSelectedDoctorId(null);
    setDate('');
    setTimeSlot('');
    setReason('');
    setStep(1);
    setIsConfirmed(false);
    
    setTab('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasAvailableSlotsOnDate = TIME_SLOTS.some(slot => !isSlotBooked(slot));

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh]" id="booking-auth-gate-view">
        <FirebaseAuthGate
          onAuthSuccess={(profile) => setUser(profile)}
          title="Sign In to Book Appointment"
          description="Access clinical scheduling and synchronize medical records across your devices instantly."
        />
      </div>
    );
  }

  if (isConfirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 font-sans text-center space-y-8 animate-fadeIn" id="booking-confirmation-view">
        <div className="inline-flex p-4 bg-emerald-50 border border-emerald-150 text-emerald-600 rounded-full animate-bounce">
          <CheckCircle className="w-16 h-16 fill-emerald-50" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Appointment Booked Successfully!</h1>
          <p className="text-slate-500 text-base max-w-lg mx-auto leading-relaxed font-medium">
            Your slot has been reserved. A confirmation email and secure credentials have been routed to <span className="font-extrabold text-slate-800">{email}</span>.
          </p>
        </div>

        {/* Receipt Slip */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-4 max-w-md mx-auto shadow-sm" id="confirmation-receipt">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3">
            <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Booking Code</span>
            <span className="text-sm font-extrabold text-blue-600 font-mono bg-blue-50/80 px-2.5 py-1 rounded-md border border-blue-100">{bookingRef}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Specialist Physician</span>
              <p className="font-bold text-slate-800">{activeDoctor?.name}</p>
              <p className="text-slate-500 text-xs mt-0.5">{activeDoctor?.specialty}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Clinic Branch</span>
              <p className="font-bold text-slate-800">{activeBranch?.name}</p>
              <p className="text-slate-500 text-xs mt-0.5">{activeBranch?.city}</p>
            </div>
            <div className="space-y-1 pt-2">
              <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Scheduled Date</span>
              <p className="font-extrabold text-slate-800">{date}</p>
            </div>
            <div className="space-y-1 pt-2">
              <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Assigned Time Slot</span>
              <p className="font-extrabold text-slate-800">{timeSlot}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto pt-4">
          <button
            onClick={handleGoToPortal}
            className="flex-1 px-5 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-extrabold transition shadow-md cursor-pointer"
            id="confirm-portal-btn"
          >
            Go to Patient Portal
          </button>
          <button
            onClick={() => {
              setIsConfirmed(false);
              setStep(1);
              setDepartmentId('');
              setDoctorId('');
              setSelectedDoctorId(null);
              setDate('');
              setTimeSlot('');
              setReason('');
            }}
            className="flex-1 px-5 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-full text-sm font-bold transition cursor-pointer"
            id="confirm-another-btn"
          >
            Book Another Slot
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 font-sans" id="booking-wizard-page">
      <div className="space-y-8">
        
        {/* Step progress indicators */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-6" id="booking-progress-header">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Request an Appointment</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">Book your clinical consultation slots in 4 simple steps.</p>
          </div>
          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
            Step {step} of 4
          </span>
        </div>

        {/* Segment Tabs */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 font-semibold" id="wizard-progress-bar">
          <span className={`${step >= 1 ? 'text-blue-600 font-bold' : ''}`}>1. Physician</span>
          <ArrowRight className="w-3 h-3" />
          <span className={`${step >= 2 ? 'text-blue-600 font-bold' : ''}`}>2. Date & Time</span>
          <ArrowRight className="w-3 h-3" />
          <span className={`${step >= 3 ? 'text-blue-600 font-bold' : ''}`}>3. Patient Details</span>
          <ArrowRight className="w-3 h-3" />
          <span className={`${step >= 4 ? 'text-blue-600 font-bold' : ''}`}>4. Confirm</span>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-8 bg-white border border-slate-200 p-6 sm:p-10 rounded-3xl shadow-sm animate-fadeIn" id="booking-wizard-form">
          
          {/* STEP 1: Branch, Department & Doctor */}
          {step === 1 && (
            <div className="space-y-6" id="wizard-step-1">
              
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-branch-select">
                  Select Hospital Branch Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <select
                    id="booking-branch-select"
                    value={branchId}
                    onChange={(e) => handleBranchChange(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition appearance-none cursor-pointer"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-dept-select">
                  Select Medical Department <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Stethoscope className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <select
                    id="booking-dept-select"
                    value={departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition appearance-none cursor-pointer"
                  >
                    <option value="">-- Choose Speciality Division --</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>{dept.name} Clinic</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-doc-select">
                  Select Physician <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <select
                    id="booking-doc-select"
                    value={doctorId}
                    onChange={(e) => {
                      setDoctorId(e.target.value);
                      setSelectedDoctorId(e.target.value);
                    }}
                    required
                    disabled={availableDoctors.length === 0}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition appearance-none cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {availableDoctors.length === 0 
                        ? '-- No doctors match branch & department criteria --' 
                        : '-- Choose Physician Specialist --'}
                    </option>
                    {availableDoctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} ({doc.specialty})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Doctor Quick Preview card */}
              {activeDoctor && (
                <div className="bg-blue-50/40 border border-blue-100 rounded-2xl p-5 flex gap-4 animate-fadeIn" id="doctor-booking-preview">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-blue-100 bg-white">
                    <img
                      src={activeDoctor.image}
                      alt={activeDoctor.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1.5 text-xs sm:text-sm min-w-0">
                    <p className="font-extrabold text-blue-950">{activeDoctor.name}</p>
                    <p className="text-xs text-blue-600 font-semibold">{activeDoctor.specialty}</p>
                    <p className="text-[11px] text-slate-400 font-medium">Station: {activeBranch?.name}</p>
                    <div className="flex gap-1.5 flex-wrap pt-1">
                      {activeDoctor.availability.map((day) => (
                        <span key={day} className="px-2 py-0.5 bg-white border border-blue-100 rounded text-[10px] font-bold text-blue-800">
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Date & Time */}
          {step === 2 && (
            <div className="space-y-6" id="wizard-step-2">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex gap-3 text-slate-600 text-xs leading-relaxed" id="step2-info-notice">
                <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-800">Physician Availability Notes</p>
                  <p className="text-slate-500 mt-0.5">
                    {activeDoctor?.name} is regularly available on <span className="font-semibold text-blue-700">{activeDoctor?.availability.join(', ')}</span>.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-date-select">
                  Select Appointment Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="date"
                    id="booking-date-select"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition cursor-pointer"
                  />
                </div>
              </div>

              {date && !hasAvailableSlotsOnDate && (
                <div className="bg-rose-50 border border-rose-150 rounded-xl p-4 text-xs text-rose-800">
                  ⚠️ <span className="font-extrabold">All slots fully booked on this date!</span> Please select another clinical day to resolve double booking.
                </div>
              )}

              {date && hasAvailableSlotsOnDate && (
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-slate-800" id="time-slot-label">
                    Select Available Time Slot <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-labelledby="time-slot-label">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = isSlotBooked(slot);
                      const isSelected = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setTimeSlot(slot)}
                          className={`flex items-center justify-center gap-1.5 p-3 rounded-xl border text-xs sm:text-sm font-bold transition cursor-pointer ${
                            isBooked
                              ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                              : isSelected
                              ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                          id={`slot-${slot.replace(' ', '-').replace(':', '-')}`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isBooked ? 'Booked' : slot}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Patient Information */}
          {step === 3 && (
            <div className="space-y-6" id="wizard-step-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-800" htmlFor="booking-patient-name">
                    Patient Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      id="booking-patient-name"
                      placeholder="Jane Doe"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-800" htmlFor="booking-patient-phone">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                    <input
                      type="tel"
                      id="booking-patient-phone"
                      placeholder="+1 (555) 000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-patient-email">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    id="booking-patient-email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800" htmlFor="booking-visit-reason">
                  Reason for Visit <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="booking-visit-reason"
                  rows={4}
                  placeholder="Describe your active symptoms or request details briefly (e.g., routine cardiovascular check, ankle rehabilitation)..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  className="w-full p-4 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition resize-none"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Review & Confirm */}
          {step === 4 && (
            <div className="space-y-6" id="wizard-step-4">
              <div className="space-y-2 text-center pb-4">
                <h3 className="text-lg font-bold text-slate-800">Verify Booking Details</h3>
                <p className="text-slate-500 text-xs">Review your details carefully before routing to clinical queue.</p>
              </div>

              <div className="border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden" id="booking-review-summary">
                <div className="p-4 sm:p-5 grid grid-cols-3 gap-4">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider col-span-1">Physician</span>
                  <div className="col-span-2 text-xs sm:text-sm text-slate-800">
                    <p className="font-extrabold text-slate-900">{activeDoctor?.name}</p>
                    <p className="text-slate-500 font-semibold text-xs mt-0.5">{activeDoctor?.specialty}</p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-3 gap-4">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider col-span-1">Hospital Location</span>
                  <div className="col-span-2 text-xs sm:text-sm text-slate-800">
                    <p className="font-extrabold text-slate-900">{activeBranch?.name}</p>
                    <p className="text-slate-500 font-medium text-xs mt-0.5">{activeBranch?.address}, {activeBranch?.city}</p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-3 gap-4">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider col-span-1">Schedule</span>
                  <div className="col-span-2 text-xs sm:text-sm font-extrabold text-blue-900">
                    <span>{date}</span> at <span>{timeSlot}</span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-3 gap-4">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider col-span-1">Patient</span>
                  <div className="col-span-2 text-xs sm:text-sm text-slate-800 space-y-1">
                    <p className="font-extrabold">{patientName}</p>
                    <p className="text-slate-500 font-medium text-xs">{phone} | {email}</p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-3 gap-4">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider col-span-1">Briefing</span>
                  <p className="col-span-2 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                    {reason}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3 text-[11px] text-slate-500 leading-relaxed" id="step4-privacy-notice">
                <Info className="w-4.5 h-4.5 text-blue-600 shrink-0 mt-0.5" />
                <p>
                  By submitting this request, you agree to secure clinical records ingestion. Patient communications and medical schedules comply strictly with standard clinical security policies.
                </p>
              </div>
            </div>
          )}

          {/* Controls Footer */}
          <div className="border-t border-slate-200 pt-6 flex justify-between gap-4" id="wizard-controls">
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="flex items-center gap-2 px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-full text-sm font-semibold transition cursor-pointer"
                id="wizard-prev-btn"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNextStep}
                disabled={
                  (step === 1 && (!branchId || !departmentId || !doctorId)) ||
                  (step === 2 && (!date || !timeSlot)) ||
                  (step === 3 && (!patientName || !email || !phone || !reason))
                }
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold transition shadow-sm ml-auto disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                id="wizard-next-btn"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold transition shadow-lg shadow-blue-100 ml-auto cursor-pointer"
                id="wizard-submit-btn"
              >
                <span>Confirm Appointment</span>
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
