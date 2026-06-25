import React, { useState } from "react";
import { Calendar, Clock, Heart, FileText, Check, Plus, Search, CheckCircle2, User, HelpCircle, Activity, Info, TrendingUp, Sparkles, LogOut, FileCode } from "lucide-react";
import { Doctor, Appointment, Prescription, MedicalRecord, UserProfile, HealthMetric, Branch } from "../types";
import { DEPARTMENTS, DOCTORS } from "../data";

interface DoctorDashboardProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  records: MedicalRecord[];
  setRecords: React.Dispatch<React.SetStateAction<MedicalRecord[]>>;
  prescriptions: Prescription[];
  setPrescriptions: React.Dispatch<React.SetStateAction<Prescription[]>>;
  metrics: HealthMetric[];
  user: UserProfile | null;
}

export default function DoctorDashboard({
  appointments,
  setAppointments,
  records,
  setRecords,
  prescriptions,
  setPrescriptions,
  metrics,
  user
}: DoctorDashboardProps) {
  // Simulate log in as one of the chief Doctors (e.g. Dr. Sarah Jenkins)
  const currentDoctorId = "doc-jenkins";
  const activeDoc = DOCTORS.find(d => d.id === currentDoctorId) || DOCTORS[0];

  const [activePanel, setActivePanel] = useState<"schedule" | "prescribe" | "record" | "vitals">("schedule");

  // State for writing a prescription
  const [rxPatientId, setRxPatientId] = useState("patient-jane");
  const [rxDrug, setRxDrug] = useState("");
  const [rxDosage, setRxDosage] = useState("500 mg");
  const [rxFreq, setRxFreq] = useState("Once Daily");
  const [rxDuration, setRxDuration] = useState("14 Days");
  const [rxInstructions, setRxInstructions] = useState("");
  const [rxRefills, setRxRefills] = useState(1);
  const [rxSuccess, setRxSuccess] = useState(false);

  // State for writing medical record
  const [recPatientId, setRecPatientId] = useState("patient-jane");
  const [recTitle, setRecTitle] = useState("");
  const [recType, setRecType] = useState<MedicalRecord['type']>("Clinical Note");
  const [recNotes, setRecNotes] = useState("");
  const [recFile, setRecFile] = useState("laboratory_report.pdf");
  const [recSuccess, setRecSuccess] = useState(false);

  // Filter appointments for THIS doctor
  const doctorAppointments = appointments.filter(apt => apt.doctorId === activeDoc.id);

  const handleCompleteApt = (aptId: string) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === aptId) {
        return { ...apt, status: "completed" };
      }
      return apt;
    }));
  };

  const handleCancelApt = async (aptId: string) => {
    const aptToCancel = appointments.find(a => a.id === aptId);
    setAppointments(prev => prev.map(apt => {
      if (apt.id === aptId) {
        return { ...apt, status: "cancelled" };
      }
      return apt;
    }));

    if (aptToCancel) {
      // Dispatch simulated cancellation email
      try {
        await fetch("/api/notifications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: aptToCancel.email,
            subject: `Appointment Cancelled: Dr. Sarah Jenkins`,
            body: `Dear ${aptToCancel.patientName},\n\nWe would like to inform you that your appointment scheduled for ${aptToCancel.date} at ${aptToCancel.timeSlot} has been cancelled.\n\nIf you believe this is an error or would like to schedule another slot, please visit the MediTrust Patient Portal.\n\nWarm regards,\nMediTrust Clinical Division`,
            type: "cancellation",
            patientName: aptToCancel.patientName
          })
        });
      } catch (err) {
        console.error("Failed to post notification log", err);
      }
    }
  };

  const handleCreatePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxDrug || !rxInstructions) return;

    const patientName = rxPatientId === "patient-jane" ? "Jane Doe" : "Registered Demo Patient";
    const patientEmail = rxPatientId === "patient-jane" ? "harshitac659@gmail.com" : "demo_patient@meditrust.org";

    const newRx: Prescription = {
      id: `rx-${Math.floor(100000 + Math.random() * 900000)}`,
      patientId: rxPatientId,
      doctorName: activeDoc.name,
      drugName: rxDrug,
      dosage: rxDosage,
      frequency: rxFreq,
      duration: rxDuration,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 3600000 * 24 * 14).toISOString().split('T')[0],
      instructions: rxInstructions,
      refillsRemaining: rxRefills
    };

    setPrescriptions(prev => [newRx, ...prev]);
    setRxSuccess(true);
    setRxDrug("");
    setRxInstructions("");

    // Trigger transactional email notification
    try {
      await fetch("/api/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: patientEmail,
          subject: `New Prescription Issued: ${rxDrug}`,
          body: `Dear ${patientName},\n\nDr. Sarah Jenkins has issued a new digital prescription for your records:\n\nDrug: ${rxDrug}\nDosage: ${rxDosage}\nFrequency: ${rxFreq}\nDuration: ${rxDuration}\nInstructions: ${rxInstructions}\n\nThis prescription has been uploaded securely to your MediTrust Patient Portal for instant download.\n\nSincerely,\nMediTrust Clinical Pharmacy`,
          type: "prescription",
          patientName: patientName
        })
      });
    } catch (err) {
      console.error(err);
    }

    setTimeout(() => setRxSuccess(false), 5000);
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle || !recNotes) return;

    const patientName = recPatientId === "patient-jane" ? "Jane Doe" : "Registered Demo Patient";
    const patientEmail = recPatientId === "patient-jane" ? "harshitac659@gmail.com" : "demo_patient@meditrust.org";

    const newRecord: MedicalRecord = {
      id: `rec-${Math.floor(100000 + Math.random() * 900000)}`,
      patientId: recPatientId,
      type: recType,
      title: recTitle,
      date: new Date().toISOString().split('T')[0],
      doctorName: activeDoc.name,
      department: DEPARTMENTS.find(d => d.id === activeDoc.departmentId)?.name || "General Care",
      notes: recNotes,
      fileName: recFile,
      fileSize: "1.5 MB"
    };

    setRecords(prev => [newRecord, ...prev]);
    setRecSuccess(true);
    setRecTitle("");
    setRecNotes("");

    // Send transactional notification email
    try {
      await fetch("/api/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: patientEmail,
          subject: `Secure Clinical Record Ingested: ${recTitle}`,
          body: `Dear ${patientName},\n\nA new clinical medical record of type '${recType}' has been authorized and added to your Electronic Health Record (EHR) folder by ${activeDoc.name}.\n\nTitle: ${recTitle}\nClinical Date: ${newRecord.date}\nNotes: ${recNotes}\n\nYou can access, verify, and print this medical document securely inside your interactive Patient Portal.\n\nWarm regards,\nMediTrust Health Information Management (HIM) Department`,
          type: "prescription",
          patientName: patientName
        })
      });
    } catch (err) {
      console.error(err);
    }

    setTimeout(() => setRecSuccess(false), 5000);
  };

  return (
    <div className="space-y-6" id="doctor-dashboard-root">
      
      {/* Clinician Top Badge */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
          <Activity className="w-80 h-80 text-blue-500" />
        </div>
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-blue-600/30 border border-blue-500/50 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
              <span>Secure Clinician Portal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Welcome Back, {activeDoc.name}</h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Role: <span className="text-slate-200 font-semibold">{activeDoc.specialty}</span> | Division: <span className="text-blue-400 font-semibold">Cardiology Research Unit</span>
            </p>
          </div>
          
          <div className="flex gap-2 text-xs flex-wrap">
            <div className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl space-y-0.5">
              <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider block">Today's Appointments</span>
              <p className="text-base font-extrabold text-blue-400">{doctorAppointments.length}</p>
            </div>
            <div className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl space-y-0.5">
              <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider block">Total Patients</span>
              <p className="text-base font-extrabold text-indigo-400">1</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Clinician Left Sub-Menu */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-3 py-1 block">Clinician Controls</span>
          
          <button
            onClick={() => setActivePanel("schedule")}
            className={`flex items-center gap-2.5 w-full px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activePanel === "schedule"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Consultation Schedule</span>
          </button>

          <button
            onClick={() => setActivePanel("prescribe")}
            className={`flex items-center gap-2.5 w-full px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activePanel === "prescribe"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Heart className="w-4 h-4 shrink-0" />
            <span>Prescribe Medications</span>
          </button>

          <button
            onClick={() => setActivePanel("record")}
            className={`flex items-center gap-2.5 w-full px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activePanel === "record"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Record Clinical Notes</span>
          </button>

          <button
            onClick={() => setActivePanel("vitals")}
            className={`flex items-center gap-2.5 w-full px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold text-left transition ${
              activePanel === "vitals"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>Review Patient Vitals</span>
          </button>
        </div>

        {/* Clinician Main Panels */}
        <div className="lg:col-span-9 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[450px]">
          
          {/* Schedule Panel */}
          {activePanel === "schedule" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Your Clinical Schedule</h3>
                <span className="text-xs text-slate-500 font-medium">Filtered by Physician ID: <span className="font-semibold text-slate-800">{activeDoc.name}</span></span>
              </div>

              {doctorAppointments.length === 0 ? (
                <div className="text-center py-16 space-y-3 text-slate-400">
                  <Calendar className="w-12 h-12 text-slate-200 mx-auto" />
                  <p className="text-sm font-bold">No Booked Appointments Today</p>
                  <p className="text-xs max-w-xs mx-auto">Schedules are dynamically synced in real-time when patient checkout is verified in the wizard.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                  {doctorAppointments.map((apt, i) => (
                    <div key={apt.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-slate-800">{apt.patientName}</span>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">ID: {apt.id}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                            apt.status === "scheduled" ? "bg-blue-50 text-blue-700" :
                            apt.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-500"
                          }`}>
                            {apt.status}
                          </span>
                        </div>
                        <div className="flex gap-4 text-xs text-slate-400 font-medium">
                          <p className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-300" />{apt.date}</p>
                          <p className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-300" />{apt.timeSlot}</p>
                        </div>
                        <p className="text-xs text-slate-500 font-medium italic">Reason: "{apt.reason}"</p>
                      </div>

                      {apt.status === "scheduled" && (
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleCompleteApt(apt.id)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Complete</span>
                          </button>
                          <button
                            onClick={() => handleCancelApt(apt.id)}
                            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            Cancel Session
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prescribe Panel */}
          {activePanel === "prescribe" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Issue Electronic Prescription</h3>
                <p className="text-xs text-slate-500 mt-0.5">Medications assigned here instantly sync to the patient's EHR and dispatch transactional emails.</p>
              </div>

              {rxSuccess && (
                <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-4 flex gap-3 text-emerald-800 text-xs items-center animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="font-bold">Prescription authorized, registered, and email outbox log updated successfully!</p>
                </div>
              )}

              <form onSubmit={handleCreatePrescription} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Select Patient Account</label>
                    <select
                      value={rxPatientId}
                      onChange={(e) => setRxPatientId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      <option value="patient-jane">Jane Doe (harshitac659@gmail.com)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Drug Name & Formulation</label>
                    <input
                      type="text"
                      placeholder="e.g. Amoxicillin 500mg or Lisinopril"
                      value={rxDrug}
                      onChange={(e) => setRxDrug(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold h-11"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Dosage Pill Strength</label>
                    <input
                      type="text"
                      placeholder="e.g. 500 mg"
                      value={rxDosage}
                      onChange={(e) => setRxDosage(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Frequency Interval</label>
                    <input
                      type="text"
                      placeholder="e.g. Once Daily"
                      value={rxFreq}
                      onChange={(e) => setRxFreq(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Duration Days</label>
                    <input
                      type="text"
                      placeholder="e.g. 14 Days"
                      value={rxDuration}
                      onChange={(e) => setRxDuration(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Authorized Refills</label>
                    <input
                      type="number"
                      min="0"
                      max="12"
                      value={rxRefills}
                      onChange={(e) => setRxRefills(parseInt(e.target.value) || 0)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Clinical Instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Describe how the patient should take this medication (e.g., 'Take with water immediately after breakfast. Complete the full 10-day course even if feeling better.')..."
                    value={rxInstructions}
                    onChange={(e) => setRxInstructions(e.target.value)}
                    required
                    className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-2xl text-xs sm:text-sm font-semibold resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-extrabold transition shadow-md cursor-pointer"
                >
                  Authorize & Issue Digital Rx
                </button>
              </form>
            </div>
          )}

          {/* Record Notes Panel */}
          {activePanel === "record" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Upload Electronic Medical Document</h3>
                <p className="text-xs text-slate-500 mt-0.5">Submit lab panels, imaging interpretations, vaccination approvals, or physical exam clinical notes.</p>
              </div>

              {recSuccess && (
                <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-4 flex gap-3 text-emerald-800 text-xs items-center animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="font-bold">EHR Medical document synchronized and secure file upload initialized!</p>
                </div>
              )}

              <form onSubmit={handleCreateRecord} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Target Patient Account</label>
                    <select
                      value={recPatientId}
                      onChange={(e) => setRecPatientId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      <option value="patient-jane">Jane Doe (harshitac659@gmail.com)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Document Classification Category</label>
                    <select
                      value={recType}
                      onChange={(e) => setRecType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      <option value="Lab Report">Lab Report</option>
                      <option value="Imaging">Imaging (X-Ray/MRI/CT)</option>
                      <option value="Vaccination">Vaccination Ledger</option>
                      <option value="Prescription">Pharmacy Rx Ledger</option>
                      <option value="Clinical Note">Clinical Note</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Medical Document Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Chest X-Ray interpretation report"
                      value={recTitle}
                      onChange={(e) => setRecTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Secure Document Attachment (Simulated File)</label>
                    <input
                      type="text"
                      placeholder="e.g. lab_report_lipid_panel.pdf"
                      value={recFile}
                      onChange={(e) => setRecFile(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">EHR Findings & Clinical Summary</label>
                  <textarea
                    rows={4}
                    placeholder="Enter official physician findings, diagnostic impressions, and followup timeline details..."
                    value={recNotes}
                    onChange={(e) => setRecNotes(e.target.value)}
                    required
                    className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-2xl text-xs sm:text-sm font-semibold resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-extrabold transition shadow-md cursor-pointer"
                >
                  Ingest & Sign Document File
                </button>
              </form>
            </div>
          )}

          {/* Vitals Panel */}
          {activePanel === "vitals" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">Patient Vitals & Health Trends Review</h3>
                <p className="text-xs text-slate-500 mt-0.5">Audit historic logged patient metrics for anomalies or hypertensive trends.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-2xl flex items-center gap-3">
                  <Info className="w-5 h-5 text-blue-600 shrink-0" />
                  <p className="text-xs text-blue-900 leading-relaxed font-semibold">
                    You are auditing patient: <span className="font-extrabold text-blue-950">Jane Doe</span> (MRN: MT-2026-jane). Last metrics logged on June 2026.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase">Systolic BP</span>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">116 <span className="text-xs text-slate-400 font-medium">mmHg</span></p>
                    <span className="text-[10px] text-emerald-600 font-bold">Optimal Range</span>
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase">Diastolic BP</span>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">74 <span className="text-xs text-slate-400 font-medium">mmHg</span></p>
                    <span className="text-[10px] text-emerald-600 font-bold">Optimal Range</span>
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase">Heart Rate</span>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">68 <span className="text-xs text-slate-400 font-medium">BPM</span></p>
                    <span className="text-[10px] text-emerald-600 font-bold">Optimal Range</span>
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase">Blood Glucose</span>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">88 <span className="text-xs text-slate-400 font-medium">mg/dL</span></p>
                    <span className="text-[10px] text-emerald-600 font-bold">Fasting Optimal</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl" id="vitals-trend-table-box">
                  <h4 className="text-xs font-bold text-slate-800 uppercase px-1 pb-3">Historical EHR Logs Table</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                          <th className="py-2 px-1">Month</th>
                          <th className="py-2 px-1">Blood Pressure</th>
                          <th className="py-2 px-1">Heart Rate</th>
                          <th className="py-2 px-1">Blood Sugar</th>
                          <th className="py-2 px-1">Weight</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                        {metrics.map((m, i) => (
                          <tr key={i} className="hover:bg-white transition">
                            <td className="py-2 px-1 font-bold text-slate-800">{m.date}</td>
                            <td className="py-2 px-1">{m.bloodPressureSystolic}/{m.bloodPressureDiastolic} mmHg</td>
                            <td className="py-2 px-1">{m.heartRate} BPM</td>
                            <td className="py-2 px-1">{m.bloodSugar} mg/dL</td>
                            <td className="py-2 px-1">{m.weight} lbs</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
