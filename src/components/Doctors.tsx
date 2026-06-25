import { useState, useMemo } from 'react';
import { Search, Star, Calendar, Filter, GraduationCap, Award, Briefcase } from 'lucide-react';
import { DOCTORS, DEPARTMENTS } from '../data';
import { Doctor } from '../types';

interface DoctorsProps {
  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  setTab: (tab: string) => void;
}

export default function Doctors({
  selectedDoctorId,
  setSelectedDoctorId,
  setTab,
}: DoctorsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilterDept, setSelectedFilterDept] = useState('all');
  const [activeDetailDoc, setActiveDetailDoc] = useState<Doctor | null>(null);

  // Filter doctors based on search text and department filter
  const filteredDoctors = useMemo(() => {
    return DOCTORS.filter((doc) => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = selectedFilterDept === 'all' || doc.departmentId === selectedFilterDept;
      return matchesSearch && matchesDept;
    });
  }, [searchTerm, selectedFilterDept]);

  const handleBookDoctor = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    setTab('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getDeptName = (deptId: string) => {
    return DEPARTMENTS.find((d) => d.id === deptId)?.name || 'General';
  };

  return (
    <div className="font-sans py-12 bg-slate-50" id="doctors-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Our Medical Specialists
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            Connect with our world-class medical team. Search by physician name or filter by specialty division to find the right clinician for your consultation.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm" id="doctor-filters">
          {/* Search box */}
          <div className="relative w-full md:max-w-sm" id="doc-search-box">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-slate-700 text-sm font-medium transition"
            />
          </div>

          {/* Department Filter tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto justify-start md:justify-end" id="doc-dept-tabs">
            <button
              onClick={() => setSelectedFilterDept('all')}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                selectedFilterDept === 'all'
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm font-semibold'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
              }`}
              id="filter-all-btn"
            >
              All Specialists
            </button>
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedFilterDept(dept.id)}
                className={`px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                  selectedFilterDept === dept.id
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm font-semibold'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                }`}
                id={`filter-${dept.id}-btn`}
              >
                {dept.name}
              </button>
            ))}
          </div>
        </div>

        {/* Doctors Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200" id="no-docs-found">
            <p className="text-slate-500 font-medium text-lg">No medical specialists match your search criteria.</p>
            <button
              onClick={() => { setSearchTerm(''); setSelectedFilterDept('all'); }}
              className="text-blue-600 hover:text-blue-700 font-bold text-sm mt-2 underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8" id="doctors-grid">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
                id={`doctor-card-full-${doc.id}`}
              >
                {/* Doctor Bio Cover */}
                <div className="p-5 space-y-4">
                  {/* Photo & Header */}
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-extrabold text-slate-800 text-base leading-tight truncate">{doc.name}</h3>
                      <p className="text-xs text-slate-400 font-semibold">{getDeptName(doc.departmentId)} Division</p>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-bold text-slate-700">{doc.rating}</span>
                      </div>
                    </div>
                  </div>

                  {/* Specialty detail */}
                  <div className="border-t border-slate-100 pt-3.5 space-y-2">
                    <div className="flex items-start gap-2 text-xs text-slate-600">
                      <Award className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-800">{doc.specialty}</p>
                        <p className="text-slate-500 mt-0.5 leading-relaxed text-[11px]">{doc.qualifications}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{doc.experience} Clinical Experience</span>
                    </div>
                  </div>

                  {/* Bio brief */}
                  <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3.5 line-clamp-3">
                    {doc.bio}
                  </p>
                </div>

                {/* Footer Controls */}
                <div className="border-t border-slate-200 bg-slate-50/50 p-4 flex gap-2">
                  <button
                    onClick={() => setActiveDetailDoc(doc)}
                    className="flex-1 px-3 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-full text-xs font-bold transition cursor-pointer"
                    id={`doc-view-bio-${doc.id}`}
                  >
                    View Bio
                  </button>
                  <button
                    onClick={() => handleBookDoctor(doc.id)}
                    className="flex-1 px-3 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow-sm shadow-blue-50 cursor-pointer"
                    id={`doc-direct-book-${doc.id}`}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Doctor Bio Modal Dialog */}
        {activeDetailDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn" id="doctor-bio-modal">
            <div className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl border border-slate-200">
              {/* Cover Header */}
              <div className="p-8 bg-gradient-to-br from-blue-50/50 to-slate-50 flex gap-6 items-start border-b border-slate-200">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white shrink-0">
                  <img
                    src={activeDetailDoc.image}
                    alt={activeDetailDoc.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-2 min-w-0">
                  <span className="text-[10px] font-extrabold tracking-wider bg-blue-50 text-blue-800 px-2.5 py-1 rounded-full uppercase border border-blue-100">
                    {getDeptName(activeDetailDoc.departmentId)} Specialty
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-xl tracking-tight leading-none mt-1">{activeDetailDoc.name}</h3>
                  <p className="text-xs font-semibold text-blue-600">{activeDetailDoc.specialty}</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-bold text-slate-800">{activeDetailDoc.rating} / 5.0</span>
                    <span className="text-[10px] text-slate-400 ml-1">(Patient Audited)</span>
                  </div>
                </div>
              </div>

              {/* Body details */}
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Professional Biography</h4>
                  <p className="text-slate-600 text-sm leading-relaxed font-normal">
                    {activeDetailDoc.bio}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Qualifications</span>
                    <p className="text-xs font-bold text-slate-800">{activeDetailDoc.qualifications}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Experience</span>
                    <p className="text-xs font-bold text-slate-800">{activeDetailDoc.experience}</p>
                  </div>
                </div>

                {/* Consultation details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Weekly Availability Slots</h4>
                  <div className="flex flex-wrap gap-2">
                    {activeDetailDoc.availability.map((day) => (
                      <span key={day} className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-medium text-xs rounded-lg flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>{day}</span>
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal italic">
                    *Note: Consultation slots are subject to outpatient caseload. Select Book Now to allocate your preferred slot.
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-6 bg-slate-50 border-t border-slate-200 flex gap-3 justify-end">
                <button
                  onClick={() => setActiveDetailDoc(null)}
                  className="px-5 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-full text-xs font-bold transition cursor-pointer"
                  id="modal-close-btn"
                >
                  Close Profile
                </button>
                <button
                  onClick={() => {
                    const id = activeDetailDoc.id;
                    setActiveDetailDoc(null);
                    handleBookDoctor(id);
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition cursor-pointer shadow-sm shadow-blue-50"
                  id="modal-book-btn"
                >
                  Book Appointment Now
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
