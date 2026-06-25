import { Heart, Baby, Brain, Activity, ArrowRight, UserPlus } from 'lucide-react';
import { DEPARTMENTS, DOCTORS } from '../data';
import { Department } from '../types';

interface DepartmentsProps {
  selectedDeptId: string | null;
  setSelectedDeptId: (id: string | null) => void;
  setTab: (tab: string) => void;
  setSelectedDoctorId?: (id: string | null) => void;
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Heart':
      return <Heart className="w-5 h-5" />;
    case 'Baby':
      return <Baby className="w-5 h-5" />;
    case 'Brain':
      return <Brain className="w-5 h-5" />;
    case 'Activity':
      return <Activity className="w-5 h-5" />;
    default:
      return <Heart className="w-5 h-5" />;
  }
};

export default function Departments({
  selectedDeptId,
  setSelectedDeptId,
  setTab,
  setSelectedDoctorId
}: DepartmentsProps) {
  // If no department is selected, default to 'cardiology' to ensure an immediate interactive view
  const activeDeptId = selectedDeptId || DEPARTMENTS[0].id;
  const activeDept = DEPARTMENTS.find((d) => d.id === activeDeptId) || DEPARTMENTS[0];

  // Get doctors in this department
  const deptDoctors = DOCTORS.filter((doc) => doc.departmentId === activeDept.id);

  const handleBookDoctor = (doctorId: string) => {
    if (setSelectedDoctorId) {
      setSelectedDoctorId(doctorId);
    }
    setTab('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="font-sans py-12 bg-slate-50" id="departments-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Our Medical Departments
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            From routine checkups to emergency surgeries, MediTrust houses leading specialists across cardiology, pediatrics, neurology, and orthopedics.
          </p>
        </div>

        {/* Tab/Selection row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12" id="dept-tabs">
          {DEPARTMENTS.map((dept) => {
            const isActive = activeDept.id === dept.id;
            return (
              <button
                key={dept.id}
                onClick={() => setSelectedDeptId(dept.id)}
                className={`flex items-center gap-3 p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/60 shadow-sm text-blue-900 ring-2 ring-blue-500/20 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white text-slate-700'
                }`}
                id={`dept-tab-${dept.id}`}
              >
                <div className={`p-2.5 rounded-xl border ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}>
                  {getIcon(dept.icon)}
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base leading-none">{dept.name}</h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-1 uppercase tracking-wider">Department</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Detail Card */}
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm" id="dept-detail-container">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-8" id="dept-detail-left">
              <div className="space-y-4">
                <span className="text-xs font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  Division Overview
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                  {activeDept.name} Department
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {activeDept.longDescription}
                </p>
              </div>

              {/* Services Offered Grid */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
                  Specialized Services & Clinical Testing
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {activeDept.services.map((service, i) => (
                    <div key={i} className="flex items-center gap-3 text-slate-600 text-sm" id={`service-item-${i}`}>
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                      <span className="font-medium text-slate-700">{service}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Image/Brief Column */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full bg-slate-100" id="dept-detail-right">
              <img
                src={activeDept.image}
                alt={`${activeDept.name} clinic operations`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white space-y-2">
                <h4 className="text-lg font-bold">Leading Edge Care</h4>
                <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
                  Supported by fully accredited diagnostics, dedicated labs, and modern emergency response infrastructure.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Doctors in this Department */}
        <div className="mt-16 space-y-8" id="dept-doctors-section">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Specialists in {activeDept.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Book a consultation directly with our board-certified {activeDept.name} physicians.
              </p>
            </div>
            <button
              onClick={() => { setTab('doctors'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 transition cursor-pointer"
              id="view-all-docs-btn"
            >
              <span>View All Doctors</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {deptDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                id={`doc-card-${doc.id}`}
              >
                <div className="p-6 space-y-5">
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-200">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base sm:text-lg">{doc.name}</h4>
                      <p className="text-xs text-blue-600 font-semibold">{doc.specialty}</p>
                      <p className="text-[11px] text-slate-400 font-medium mt-1">{doc.experience} Experience</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
                    <p className="font-semibold text-slate-700">Bio Summary:</p>
                    <p className="mt-1 line-clamp-3">{doc.bio}</p>
                  </div>
                  <div className="space-y-1 text-xs border-t border-slate-100 pt-4">
                    <p className="font-semibold text-slate-700">Availability Days:</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {doc.availability.map((day) => (
                        <span key={day} className="px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded-md font-medium text-[11px]">
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 bg-slate-50/50 p-4">
                  <button
                    onClick={() => handleBookDoctor(doc.id)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-white hover:bg-blue-600 border border-slate-200 hover:border-blue-500 text-slate-700 hover:text-white rounded-full text-xs font-bold transition duration-150 cursor-pointer"
                    id={`book-doc-btn-${doc.id}`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Select & Book Consultation</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
