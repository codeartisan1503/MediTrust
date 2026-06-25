import React, { useState } from "react";
import { Search, UserPlus, Calendar, Clock, Check, Trash2, ShieldCheck, Stethoscope, Mail, Phone, Info, PlusCircle, CheckCircle2, UserCheck, MapPin } from "lucide-react";
import { Appointment, UserProfile, Doctor, Branch } from "../types";
import { DEPARTMENTS, DOCTORS, BRANCHES } from "../data";

interface ReceptionistDashboardProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  setTab: (tab: string) => void;
}

export default function ReceptionistDashboard({
  appointments,
  setAppointments,
  setTab
}: ReceptionistDashboardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"appointments" | "register" | "doctors">("appointments");

  // Patient Register Form State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regDob, setRegDob] = useState("");
  const [regBlood, setRegBlood] = useState("A+");
  const [regGender, setRegGender] = useState("Female");
  const [regSuccess, setRegSuccess] = useState(false);

  // Rescheduling state
  const [rescheduleAptId, setRescheduleAptId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("10:30 AM");

  const TIME_SLOTS = [
    '09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM',
    '01:30 PM', '02:15 PM', '03:00 PM', '03:45 PM'
  ];

  const handleConfirmApt = (aptId: string) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === aptId) {
        return { ...apt, status: "scheduled" };
      }
      return apt;
    }));
  };

  const handleCancelApt = async (aptId: string) => {
    const apt = appointments.find(a => a.id === aptId);
    setAppointments(prev => prev.map(apt => {
      if (apt.id === aptId) {
        return { ...apt, status: "cancelled" };
      }
      return apt;
    }));

    if (apt) {
      try {
        await fetch("/api/notifications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: apt.email,
            subject: "Appointment Cancellation Notification",
            body: `Dear ${apt.patientName},\n\nThis email is to notify you that your clinical consultation with ${DOCTORS.find(d => d.id === apt.doctorId)?.name} has been cancelled.\n\nIf you did not request this change, please log into the MediTrust Portal or contact our support Desk.\n\nWarm regards,\nMediTrust Desk Services`,
            type: "cancellation",
            patientName: apt.patientName
          })
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleAptId || !newDate) return;

    setAppointments(prev => prev.map(apt => {
      if (apt.id === rescheduleAptId) {
        return { ...apt, date: newDate, timeSlot: newSlot, status: "scheduled" };
      }
      return apt;
    }));

    const apt = appointments.find(a => a.id === rescheduleAptId);
    if (apt) {
      const docName = DOCTORS.find(d => d.id === apt.doctorId)?.name || "Staff Specialist";
      try {
        await fetch("/api/notifications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: apt.email,
            subject: "Appointment Rescheduled Confirmed",
            body: `Dear ${apt.patientName},\n\nYour clinical appointment with ${docName} has been successfully rescheduled to ${newDate} at ${newSlot}.\n\nYour booking reference code remains ${apt.id}. Please reach out if you have further scheduling constraints.\n\nWarm regards,\nMediTrust Desk Services`,
            type: "confirmation",
            patientName: apt.patientName
          })
        });
      } catch (err) {
        console.error(err);
      }
    }

    setRescheduleAptId(null);
  };

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPhone) return;

    setRegSuccess(true);
    setRegName("");
    setRegEmail("");
    setRegPhone("");

    // Trigger transactional welcome email
    try {
      await fetch("/api/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: regEmail,
          subject: "Welcome to MediTrust Clinic Operations",
          body: `Dear ${regName},\n\nYour new virtual health file has been opened successfully at our registration desk.\n\nYour Temporary Patient ID: MT-2026-${Math.floor(1000 + Math.random() * 9000)}\n\nYou can now log in securely inside our Interactive Patient Portal using this email to log vitals, track historical records, and book consultation slots.\n\nSincerely,\nMediTrust Registry Staff`,
          type: "confirmation",
          patientName: regName
        })
      });
    } catch (err) {
      console.error(err);
    }

    setTimeout(() => setRegSuccess(false), 5000);
  };

  // Filter appointments based on patient search
  const filteredAppointments = appointments.filter(apt => {
    const matchSearch = apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        apt.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        apt.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="space-y-6" id="receptionist-dashboard-root">
      
      {/* Reception Desk Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
          <UserPlus className="w-80 h-80 text-blue-500" />
        </div>
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-blue-600/30 border border-blue-500/50 rounded-full text-[10px] font-bold uppercase tracking-wider">
            <span>Hospital Operations</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Clinical Registration & Check-In Desk</h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Operational Desk: <span className="text-slate-200 font-semibold">Main Lobby Suite</span> | Sync Node: <span className="text-blue-400 font-semibold">Active</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-3 py-1 block">Desk Navigation</span>
          
          <button
            onClick={() => setActiveTab("appointments")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "appointments"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Manage Appointments</span>
          </button>

          <button
            onClick={() => setActiveTab("register")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "register"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Patient</span>
          </button>

          <button
            onClick={() => setActiveTab("doctors")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "doctors"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>Doctor Schedules Roster</span>
          </button>
        </div>

        {/* Content Workspace */}
        <div className="lg:col-span-9 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[450px]">
          
          {/* Manage Appointments */}
          {activeTab === "appointments" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Patient Appointments Ledger</h3>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by Patient or Code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              {rescheduleAptId && (
                <form onSubmit={handleRescheduleSubmit} className="bg-blue-50/50 border border-blue-150 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-bold text-blue-900 uppercase">Reschedule Appointment: {rescheduleAptId}</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Select New Date</label>
                      <input
                        type="date"
                        required
                        value={newDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Select New Time Slot</label>
                      <select
                        value={newSlot}
                        onChange={(e) => setNewSlot(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                      >
                        {TIME_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setRescheduleAptId(null)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer"
                    >
                      Update Schedule & Alert Patient
                    </button>
                  </div>
                </form>
              )}

              {filteredAppointments.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm font-bold">No Match Found</p>
                  <p className="text-xs">No patient appointments fit your active search criteria.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                  {filteredAppointments.map(apt => {
                    const doc = DOCTORS.find(d => d.id === apt.doctorId);
                    const branch = BRANCHES.find(b => b.id === doc?.branchId);
                    return (
                      <div key={apt.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/40">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold text-slate-900">{apt.patientName}</span>
                            <span className="text-[10px] text-slate-400 font-mono font-bold bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded">{apt.id}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                              apt.status === "scheduled" ? "bg-blue-50 text-blue-700" :
                              apt.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                            }`}>{apt.status}</span>
                          </div>
                          
                          <p className="text-xs text-slate-500 font-medium">Physician: <span className="font-semibold text-slate-800">{doc?.name} ({doc?.specialty})</span></p>
                          <p className="text-xs text-slate-400 font-medium flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{branch?.name}</p>
                          
                          <div className="flex gap-4 text-xs text-slate-400 font-medium pt-0.5">
                            <span className="font-bold text-blue-900">{apt.date} at {apt.timeSlot}</span>
                            <span>{apt.phone}</span>
                          </div>
                        </div>

                        {apt.status === "scheduled" && (
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => setRescheduleAptId(apt.id)}
                              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              onClick={() => handleCancelApt(apt.id)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Register Patient */}
          {activeTab === "register" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Register New Virtual Patient</h3>
                <p className="text-xs text-slate-500 mt-0.5">Onboard new patients, configure their demographic folders, and trigger virtual portal credentials.</p>
              </div>

              {regSuccess && (
                <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-4 flex gap-3 text-emerald-800 text-xs items-center animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="font-bold">EHR File generated, registration code assigned, and email notification logged successfully!</p>
                </div>
              )}

              <form onSubmit={handleRegisterPatient} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Patient Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Martha Stewart"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      placeholder="martha@example.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Contact Phone</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 321-9988"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Birth Date</label>
                    <input
                      type="date"
                      value={regDob}
                      onChange={(e) => setRegDob(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Blood Group</label>
                    <select
                      value={regBlood}
                      onChange={(e) => setRegBlood(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs font-semibold cursor-pointer h-10"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-md cursor-pointer"
                >
                  Onboard & Register Patient
                </button>
              </form>
            </div>
          )}

          {/* Doctor Schedules */}
          {activeTab === "doctors" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Hospital Physician Roster & Load</h3>
                <p className="text-xs text-slate-500 mt-0.5">Track physician assignments, system ratings, active branches, and scheduled consultations load.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {DOCTORS.map(doc => {
                  const docLoad = appointments.filter(a => a.doctorId === doc.id && a.status === "scheduled").length;
                  const branch = BRANCHES.find(b => b.id === doc.branchId);
                  return (
                    <div key={doc.id} className="border border-slate-100 p-4 rounded-2xl flex gap-4 hover:border-slate-200 transition">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                        <img src={doc.image} alt={doc.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="space-y-1 text-xs min-w-0">
                        <h4 className="font-extrabold text-slate-800 truncate">{doc.name}</h4>
                        <p className="text-[10px] text-blue-600 font-bold">{doc.specialty}</p>
                        <p className="text-[10px] text-slate-400 font-medium truncate flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-300" />{branch?.name}</p>
                        
                        <div className="flex gap-4 pt-1 items-center">
                          <span className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 border border-slate-200 font-semibold rounded">
                            Load: <span className="font-extrabold text-slate-800">{docLoad} active</span>
                          </span>
                          <span className="text-amber-500 font-bold">★ {doc.rating}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
