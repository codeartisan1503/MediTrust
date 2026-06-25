import React, { useState, useEffect } from "react";
import { Building, Stethoscope, Users, Calendar, TrendingUp, Plus, Activity, Mail, MapPin, Eye, Phone, LayoutDashboard, Database, CheckCircle2 } from "lucide-react";
import { Doctor, Appointment, Branch, EmailNotification } from "../types";
import { DEPARTMENTS, DOCTORS, BRANCHES as INITIAL_BRANCHES } from "../data";

interface AdminDashboardProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
}

export default function AdminDashboard({
  appointments,
  setAppointments
}: AdminDashboardProps) {
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [activeTab, setActiveTab] = useState<"analytics" | "branches" | "outbox">("analytics");
  
  // Create Branch Form State
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchImage, setBranchImage] = useState("");
  const [branchSuccess, setBranchSuccess] = useState(false);

  // Email outbox state
  const [outbox, setOutbox] = useState<EmailNotification[]>([]);
  const [selectedMail, setSelectedMail] = useState<EmailNotification | null>(null);

  // Fetch Outbox Logs from Express Server
  const fetchOutbox = async () => {
    try {
      const response = await fetch("/api/notifications");
      if (response.ok) {
        const data = await response.json();
        setOutbox(data.outbox);
      }
    } catch (err) {
      console.error("Failed to fetch notification logs", err);
    }
  };

  useEffect(() => {
    fetchOutbox();
    const interval = setInterval(fetchOutbox, 3000); // Poll outbox logs for real-time reactivity
    return () => clearInterval(interval);
  }, []);

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName || !branchAddress || !branchCity) return;

    const newBranch: Branch = {
      id: `branch-${Date.now()}`,
      name: branchName,
      address: branchAddress,
      city: branchCity,
      phone: branchPhone || "+1 (555) 900-1100",
      image: branchImage || "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400"
    };

    setBranches(prev => [...prev, newBranch]);
    setBranchSuccess(true);
    setBranchName("");
    setBranchAddress("");
    setBranchCity("");
    setBranchPhone("");
    setBranchImage("");

    setTimeout(() => setBranchSuccess(false), 4000);
  };

  // Compile Analytics
  const totalAppointments = appointments.length;
  const totalPatients = 1 + appointments.filter(a => a.patientId !== "patient-jane").length; // Deduplicate or estimate
  const scheduledCount = appointments.filter(a => a.status === "scheduled").length;
  const completedCount = appointments.filter(a => a.status === "completed").length;

  // Calculate Doctor booking frequencies
  const doctorBookingCounts = DOCTORS.map(doc => {
    const count = appointments.filter(a => a.doctorId === doc.id).length;
    return {
      name: doc.name,
      specialty: doc.specialty,
      count
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      
      {/* Admin Title Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
          <Building className="w-80 h-80 text-blue-500" />
        </div>
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-blue-600/30 border border-blue-500/50 rounded-full text-[10px] font-bold uppercase tracking-wider">
            <span>Root Administrator console</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">EHR Central Command Center</h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Control Node: <span className="text-slate-200 font-semibold">MediTrust Global cluster</span> | Status: <span className="text-emerald-400 font-semibold">Fully Synced</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-3 py-1 block">Admin Core Controls</span>
          
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "analytics"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Operational Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab("branches")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "branches"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Manage Branches</span>
          </button>

          <button
            onClick={() => setActiveTab("outbox")}
            className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activeTab === "outbox"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Email Outbox Logs</span>
          </button>
        </div>

        {/* Workspace Panels */}
        <div className="lg:col-span-9 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[480px]">
          
          {/* Operational Analytics Panel */}
          {activeTab === "analytics" && (
            <div className="space-y-6 animate-fadeIn" id="analytics-panel-workspace">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900">Hospital Metrics Overview</h3>
                <span className="text-xs bg-slate-50 text-slate-400 border border-slate-150 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Live Feeds</span>
              </div>

              {/* Stat Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50/70 p-4 border border-slate-150 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Total Patients</span>
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                  </div>
                  <p className="text-xl font-extrabold text-slate-800">{totalPatients}</p>
                  <p className="text-[9px] text-emerald-600 font-bold">100% Onboarded</p>
                </div>

                <div className="bg-slate-50/70 p-4 border border-slate-150 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Booked Slots</span>
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  </div>
                  <p className="text-xl font-extrabold text-slate-800">{totalAppointments}</p>
                  <p className="text-[9px] text-slate-400 font-semibold">{scheduledCount} pending | {completedCount} done</p>
                </div>

                <div className="bg-slate-50/70 p-4 border border-slate-150 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Active Doctors</span>
                    <Stethoscope className="w-3.5 h-3.5 text-teal-500" />
                  </div>
                  <p className="text-xl font-extrabold text-slate-800">{DOCTORS.length}</p>
                  <p className="text-[9px] text-slate-400 font-semibold">4 Speciality Depts</p>
                </div>

                <div className="bg-slate-50/70 p-4 border border-slate-150 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Hospital Branches</span>
                    <Building className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <p className="text-xl font-extrabold text-slate-800">{branches.length}</p>
                  <p className="text-[9px] text-emerald-600 font-bold">Fully Operational</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Most Booked Doctors Bar Chart */}
                <div className="bg-slate-50/50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Most Booked Doctors</h4>
                    <span className="text-[10px] text-slate-400 font-semibold">Consolidated loads</span>
                  </div>

                  <div className="space-y-4.5">
                    {doctorBookingCounts.slice(0, 4).map((doc, idx) => {
                      const maxCount = Math.max(...doctorBookingCounts.map(d => d.count)) || 1;
                      const pct = Math.max(12, (doc.count / maxCount) * 100);
                      return (
                        <div key={idx} className="space-y-1 text-xs">
                          <div className="flex justify-between font-bold text-slate-700">
                            <span>{doc.name}</span>
                            <span className="text-blue-600">{doc.count} slots</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden flex">
                            <div
                              style={{ width: `${pct}%` }}
                              className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-500"
                            />
                          </div>
                          <span className="text-[10px] text-slate-400 block font-medium">{doc.specialty}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Daily/Weekly Appointment Trends SVG Area Chart */}
                <div className="bg-slate-50/50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Weekly Appointment Trends</h4>
                    <span className="text-[10px] text-indigo-600 font-bold">In-Patient Traffic</span>
                  </div>

                  {/* Beautiful SVG Sparkline Graph */}
                  <div className="relative pt-2" id="svg-trends-sparkline">
                    <svg viewBox="0 0 300 120" className="w-full h-28 overflow-visible">
                      <defs>
                        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Grid Lines */}
                      <line x1="0" y1="30" x2="300" y2="30" stroke="#e2e8f0" strokeDasharray="3,3" />
                      <line x1="0" y1="70" x2="300" y2="70" stroke="#e2e8f0" strokeDasharray="3,3" />
                      <line x1="0" y1="105" x2="300" y2="105" stroke="#cbd5e1" />

                      {/* Area Fill */}
                      <path
                        d="M 10 105 L 10 90 L 60 75 L 110 85 L 160 45 L 210 65 L 260 25 L 290 35 L 290 105 Z"
                        fill="url(#trendGrad)"
                      />

                      {/* Line Stroke */}
                      <path
                        d="M 10 90 L 60 75 L 110 85 L 160 45 L 210 65 L 260 25 L 290 35"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Data Dots */}
                      <circle cx="160" cy="45" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <circle cx="260" cy="25" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />

                      {/* X-Axis Labels */}
                      <text x="10" y="118" fill="#94a3b8" fontSize="8" fontWeight="bold">Mon</text>
                      <text x="110" y="118" fill="#94a3b8" fontSize="8" fontWeight="bold">Wed</text>
                      <text x="210" y="118" fill="#94a3b8" fontSize="8" fontWeight="bold">Fri</text>
                      <text x="275" y="118" fill="#94a3b8" fontSize="8" fontWeight="bold">Sun</text>
                    </svg>

                    <div className="flex justify-between text-[10px] text-slate-400 font-medium px-1">
                      <p>Weekly Ingest Average: <span className="font-extrabold text-slate-700">12 Patients/Day</span></p>
                      <p className="text-emerald-600 font-bold">▲ 8.4% MoM Growth</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Manage Branches Panel */}
          {activeTab === "branches" && (
            <div className="space-y-6 animate-fadeIn" id="branches-panel-workspace">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900">MediTrust Hospital Branches</h3>
                <span className="text-xs text-slate-500 font-medium">Branches Stations: <span className="font-semibold text-slate-800">{branches.length} Registered</span></span>
              </div>

              {branchSuccess && (
                <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-4 flex gap-3 text-emerald-800 text-xs items-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="font-bold">New hospital branch registered, operational phone lines synced, and doctors roster assigned successfully!</p>
                </div>
              )}

              {/* Form to Create Branch */}
              <form onSubmit={handleCreateBranch} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-extrabold text-slate-700 uppercase flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-blue-600" />
                  <span>Register New Hospital Branch</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Branch Name</label>
                    <input
                      type="text"
                      placeholder="e.g. MediTrust North Wing"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Street Address</label>
                    <input
                      type="text"
                      placeholder="e.g. 104 Executive Parkway"
                      value={branchAddress}
                      onChange={(e) => setBranchAddress(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">City / Region</label>
                    <input
                      type="text"
                      placeholder="e.g. East Valley"
                      value={branchCity}
                      onChange={(e) => setBranchCity(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Phone Line</label>
                    <input
                      type="tel"
                      placeholder="e.g. +1 (555) 900-3311"
                      value={branchPhone}
                      onChange={(e) => setBranchPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Branch Cover Photo URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={branchImage}
                      onChange={(e) => setBranchImage(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition cursor-pointer"
                >
                  Onboard Branch Station
                </button>
              </form>

              {/* Branch Cards list */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {branches.map(b => {
                  const stationCount = DOCTORS.filter(d => d.branchId === b.id).length;
                  return (
                    <div key={b.id} className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition bg-slate-50/20 flex flex-col justify-between">
                      <div>
                        <div className="h-24 bg-slate-100 relative">
                          <img src={b.image} alt={b.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="p-4 space-y-1.5 text-xs">
                          <h4 className="font-extrabold text-slate-900 leading-snug">{b.name}</h4>
                          <p className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider">{b.city}</p>
                          <p className="text-slate-500 font-medium flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-300" />{b.address}</p>
                          <p className="text-slate-500 font-medium flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-300" />{b.phone}</p>
                        </div>
                      </div>

                      <div className="p-4 pt-0">
                        <span className="text-[10px] bg-blue-50 text-blue-800 font-bold px-2 py-1 rounded-md border border-blue-100 block text-center">
                          {stationCount} Physicians Stationed
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Email Outbox Panel */}
          {activeTab === "outbox" && (
            <div className="space-y-5 animate-fadeIn" id="outbox-panel-workspace">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900">Simulated Email Notifications Logs</h3>
                <span className="text-xs text-slate-400 font-medium">Auto-polling server: <span className="text-emerald-600 font-bold">Active</span></span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                
                {/* Outbox List */}
                <div className="md:col-span-5 space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {outbox.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">
                      <Mail className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                      <p className="text-xs font-bold">Logs are currently empty</p>
                    </div>
                  ) : (
                    outbox.map(mail => (
                      <button
                        key={mail.id}
                        onClick={() => setSelectedMail(mail)}
                        className={`w-full text-left p-3 rounded-xl border text-xs transition flex flex-col gap-1.5 cursor-pointer ${
                          selectedMail?.id === mail.id
                            ? "bg-blue-50 border-blue-400"
                            : "bg-slate-50/50 hover:bg-slate-50 border-slate-150"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-slate-800 truncate max-w-[120px]">{mail.patientName}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{new Date(mail.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="font-bold text-slate-700 truncate">{mail.subject}</p>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider self-start ${
                          mail.type === "confirmation" ? "bg-blue-100 text-blue-700" :
                          mail.type === "cancellation" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                        }`}>{mail.type}</span>
                      </button>
                    ))
                  )}
                </div>

                {/* Outbox Viewer */}
                <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-h-[350px]">
                  {selectedMail ? (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="border-b border-slate-200 pb-3 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <p className="font-medium text-slate-400">To: <span className="font-bold text-slate-700">{selectedMail.to}</span></p>
                          <span className="text-[10px] text-slate-400 font-mono">{new Date(selectedMail.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="font-extrabold text-slate-800 text-sm">{selectedMail.subject}</p>
                      </div>

                      <div className="bg-white border border-slate-150 rounded-xl p-4 text-xs leading-relaxed text-slate-600 font-medium whitespace-pre-wrap font-mono min-h-[180px] max-h-[220px] overflow-y-auto">
                        {selectedMail.body}
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                        <p>ID: {selectedMail.id}</p>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Delivered Securely</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto text-center text-slate-400 space-y-2">
                      <Eye className="w-10 h-10 text-slate-200 mx-auto" />
                      <p className="text-xs font-bold">No Notification Selected</p>
                      <p className="text-[10px] max-w-xs mx-auto">Select any dispatched notification in the left list to audit the fully formatted transactional email message.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
