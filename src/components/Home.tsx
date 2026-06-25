import { ArrowRight, Shield, Award, Clock, Heart, Users, ChevronRight } from 'lucide-react';

interface HomeProps {
  setTab: (tab: string) => void;
  setSelectedDeptId?: (id: string | null) => void;
}

export default function Home({ setTab, setSelectedDeptId }: HomeProps) {
  const stats = [
    { value: '18,000+', label: 'Patients Treated Annually', icon: Users },
    { value: '99.4%', label: 'Patient Satisfaction Score', icon: Heart },
    { value: '15+', label: 'Years of Clinical Excellence', icon: Award },
    { value: '24/7', label: 'Emergency Response Care', icon: Clock },
  ];

  const coreStrengths = [
    {
      title: 'Board-Certified Specialists',
      description: 'Our clinical staff consists of highly accredited, world-renowned medical professionals and researchers.',
      icon: '👨‍⚕️'
    },
    {
      title: 'Secure Health Records Portal',
      description: 'Access your lab work, immunizations, and active prescriptions instantly and securely from any device.',
      icon: '🔒'
    },
    {
      title: 'State-of-the-Art Operations',
      description: 'Equipped with the latest in robotic surgery systems, diagnostic neuroimaging, and modern cardiac labs.',
      icon: '🔬'
    },
    {
      title: 'Compassionate Care Plans',
      description: 'We prioritize personalized, empathetic treatment paths tailored specifically to each unique patient.',
      icon: '❤️'
    }
  ];

  const spotlightDepartments = [
    {
      id: 'cardiology',
      name: 'Cardiology Clinic',
      tagline: 'Defending your cardiovascular health with precision diagnostic workflows.',
      bgColor: 'bg-red-50 text-red-700 border-red-100',
      icon: '❤️'
    },
    {
      id: 'pediatrics',
      name: 'Pediatrics Care',
      tagline: 'Nurturing the physical, cognitive, and social milestones of your child.',
      bgColor: 'bg-blue-50 text-blue-700 border-blue-100',
      icon: '👶'
    },
    {
      id: 'neurology',
      name: 'Neurology Department',
      tagline: 'Leading diagnostics and rehabilitation therapy for brain and spinal health.',
      bgColor: 'bg-purple-50 text-purple-700 border-purple-100',
      icon: '🧠'
    }
  ];

  const testimonials = [
    {
      quote: "My cardiac bypass recovery was managed beautifully by Dr. Jenkins and her staff. The digital patient portal let me see my reports instantly without stressful delays.",
      author: "Eleanor Vance",
      role: "Cardiovascular Patient"
    },
    {
      quote: "The pediatrics team made my daughter’s immunization appointment completely stress-free. It’s rare to find doctors who connect so sincerely with young children.",
      author: "Marcus Brody",
      role: "Parent of Pediatric Patient"
    }
  ];

  const handleDeptNavigate = (deptId: string) => {
    if (setSelectedDeptId) {
      setSelectedDeptId(deptId);
    }
    setTab('departments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="font-sans" id="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50/60 via-slate-50 to-white pt-12 pb-20 sm:pb-28" id="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Col */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left" id="hero-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-blue-800 text-xs sm:text-sm font-semibold mx-auto lg:mx-0">
                <Shield className="w-4 h-4 text-blue-600" />
                <span>Accredited General Hospital & Research Center</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Your Health. <br />
                Our <span className="text-blue-600">Sacred Trust</span>.
              </h1>
              <p className="text-slate-600 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Welcome to MediTrust, where industry-leading clinical expertise, next-generation medical technology, and deeply compassionate patient care unite to safeguard your family’s well-being.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <button
                  onClick={() => { setTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-base font-semibold shadow-lg shadow-blue-100 transition duration-150 transform hover:-translate-y-0.5 cursor-pointer"
                  id="hero-book-btn"
                >
                  <span>Book Appointment</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => { setTab('portal'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-full text-base font-semibold transition cursor-pointer"
                  id="hero-portal-btn"
                >
                  <span>Access Patient Portal</span>
                </button>
              </div>

              {/* Minimalist badging */}
              <div className="pt-6 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 border-t border-slate-200">
                <div>
                  <p className="text-lg font-bold text-slate-800">100%</p>
                  <p className="text-xs text-slate-500 font-medium">HIPAA Encrypted</p>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <p className="text-lg font-bold text-slate-800">80+</p>
                  <p className="text-xs text-slate-500 font-medium">Top Physicians</p>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <p className="text-lg font-bold text-slate-800">24hr</p>
                  <p className="text-xs text-slate-500 font-medium">On-site Lab</p>
                </div>
              </div>
            </div>

            {/* Right Col (Illustrative Collage) */}
            <div className="lg:col-span-5 relative" id="hero-right">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main image */}
                <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3] bg-blue-50">
                  <img
                    src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600"
                    alt="MediTrust modern medical reception and care unit"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* Overlay card */}
                <div className="absolute -bottom-6 -left-6 z-20 bg-white p-5 rounded-2xl shadow-xl border border-slate-200 max-w-xs hidden sm:block">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold shrink-0">
                      ⚕️
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Advanced Care</p>
                      <p className="text-xs text-slate-500 mt-0.5">Equipped for modern outpatient surgeries, cardiology screenings, and neurological diagnoses.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white border-y border-slate-200 py-10" id="stats-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center space-y-2 p-4" id={`stat-card-${i}`}>
                <div className="inline-flex p-3 bg-blue-50 rounded-2xl text-blue-600 mb-1">
                  <stat.icon className="w-6 h-6" />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">{stat.value}</p>
                <p className="text-xs sm:text-sm text-slate-500 font-semibold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialty Spotlights */}
      <section className="py-20 bg-slate-50/50" id="spotlight-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Clinical Specialities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Leading Medical Speciality Divisions
            </h3>
            <p className="text-slate-500 text-base leading-relaxed">
              MediTrust maintains full-capacity medical divisions, each staffed by board-certified department heads and armed with industry-leading diagnostic tech.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {spotlightDepartments.map((dept) => (
              <div
                key={dept.id}
                className="bg-white border border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                id={`spotlight-${dept.id}`}
              >
                <div className="space-y-4">
                  <span className="text-4xl">{dept.icon}</span>
                  <h4 className="text-xl font-bold text-slate-800">{dept.name}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{dept.tagline}</p>
                </div>
                <button
                  onClick={() => handleDeptNavigate(dept.id)}
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-bold pt-6 group cursor-pointer"
                  id={`spotlight-btn-${dept.id}`}
                >
                  <span>Explore Specialties</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => { setTab('departments'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-full text-sm font-semibold transition cursor-pointer"
              id="view-all-specialties-btn"
            >
              <span>View All Speciality Departments</span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
      </section>

      {/* Core Strengths / Values */}
      <section className="py-20 bg-white" id="strengths-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Collage */}
            <div className="lg:col-span-5 relative" id="strengths-left">
              <div className="relative rounded-3xl overflow-hidden aspect-square max-w-md mx-auto shadow-xl bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600"
                  alt="Doctor reviewing medical scan"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Right List */}
            <div className="lg:col-span-7 space-y-8" id="strengths-right">
              <div className="space-y-4">
                <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Clinical Integrity</h2>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Healthcare Grounded in Science, Built with Care
                </h3>
                <p className="text-slate-500 text-base leading-relaxed">
                  We are focused on reducing recovery times and improving long-term wellness outcomes through integrated treatment models and robust digital access tools.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {coreStrengths.map((strength, i) => (
                  <div key={i} className="flex gap-4 p-4 rounded-xl hover:bg-slate-50 transition" id={`strength-item-${i}`}>
                    <span className="text-3xl shrink-0">{strength.icon}</span>
                    <div className="space-y-1.5">
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">{strength.title}</h4>
                      <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{strength.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50 border-t border-slate-200" id="testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Patient Testimonials</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Real Stories from Recovered Patients
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((test, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between" id={`testimonial-card-${i}`}>
                <div className="space-y-4">
                  <div className="flex text-amber-400 gap-1" id={`stars-${i}`}>
                    {'★'.repeat(5).split('').map((s, idx) => (
                      <span key={idx} className="text-lg">★</span>
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed italic">
                    "{test.quote}"
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-200 pt-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800 text-sm sm:text-base">{test.author}</p>
                    <p className="text-xs text-slate-500 font-semibold">{test.role}</p>
                  </div>
                  <span className="text-blue-100 text-4xl font-serif">”</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency CTA */}
      <section className="py-16 bg-blue-900 text-white relative overflow-hidden" id="cta-section">
        <div className="absolute inset-0 bg-blue-950 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <h3 className="text-2xl sm:text-3.5xl font-extrabold tracking-tight">
            Need Expert Medical Guidance or Emergency Booking?
          </h3>
          <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Our customer care specialists and emergency clinical intake desk are standing by. Book your consultation slots instantly or dial our dispatch center.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <button
              onClick={() => { setTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="px-8 py-3.5 bg-white hover:bg-slate-50 text-blue-900 font-bold rounded-full text-base shadow-lg transition cursor-pointer"
              id="cta-book-btn"
            >
              Request Appointment Online
            </button>
            <a
              href="tel:+15559110000"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-blue-800 hover:bg-blue-700 text-white font-bold rounded-full text-base border border-blue-500/30 transition cursor-pointer"
              id="cta-phone-btn"
            >
              Call Hotline: +1 (555) 911-0000
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
