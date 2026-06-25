import { Target, Shield, HeartPulse, Award, BookOpen, Clock } from 'lucide-react';

export default function About() {
  const values = [
    {
      title: 'Clinical Excellence',
      description: 'We adhere to the highest international medical protocols to deliver optimal diagnostics, interventions, and preventive therapies.',
      icon: HeartPulse,
      color: 'text-blue-600 bg-blue-50 border-blue-100'
    },
    {
      title: 'Patient-First Focus',
      description: 'Every treatment program, staff decision, and scheduling loop is designed around patient comfort, dignity, and personal context.',
      icon: Target,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100'
    },
    {
      title: 'Ethical Integrity & Transparency',
      description: 'We hold our clinicians to rigorous code-of-conduct benchmarks. All medical records are highly secured and private.',
      icon: Shield,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100'
    },
    {
      title: 'Medical Innovation',
      description: 'We sponsor continuous residency training and clinical trials to ensure our teams are trained in cutting-edge surgical techniques.',
      icon: BookOpen,
      color: 'text-purple-600 bg-purple-50 border-purple-100'
    }
  ];

  const milestones = [
    { year: '2011', title: 'Hospital Foundation', desc: 'MediTrust was founded as a 50-bed specialist cardiac clinic in Metro City with a small crew of 8 doctors.' },
    { year: '2016', title: 'Expansion to General Hospital', desc: 'Added modern wings for Pediatrics and Orthopedics, growing to a fully integrated 180-bed general facility.' },
    { year: '2021', title: 'EHR Patient Portal Launch', desc: 'Pioneered digital-first patient records, giving patients 100% cloud-secure access to lab reports and active prescriptions.' },
    { year: '2025', title: 'National Research Center', desc: 'Official designation as an accredited cardiovascular and neurodegenerative disease research institute.' }
  ];

  const accreditations = [
    {
      title: 'Joint Commission Gold Seal',
      org: 'National Health Commission',
      desc: 'Recognizing continuous compliance with state-of-the-art medical safety and operational excellence standards.'
    },
    {
      title: 'Top 100 General Hospitals',
      org: 'Healthcare Directory Association',
      desc: 'Ranked in the top 5% of community-focused, state-of-the-art surgical facilities.'
    },
    {
      title: 'Vascular Excellence Award',
      org: 'Association of Cardiologists',
      desc: 'Awarded for maintaining exemplary surgical success rates and low re-admission ratios.'
    }
  ];

  return (
    <div className="font-sans" id="about-page">
      {/* Intro Banner */}
      <section className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200" id="about-intro">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">About MediTrust</h2>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            Our Mission is to Heal, Protect, and Care
          </h1>
          <p className="text-slate-600 text-lg sm:text-xl leading-relaxed max-w-3xl mx-auto pt-2">
            Since our inception in 2011, MediTrust has stood as a beacon of high-quality clinical healthcare, helping hundreds of thousands of families lead longer, healthier, and happier lives.
          </p>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-white" id="about-values">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Our Core Pillars</h2>
            <h3 className="text-3xl font-bold text-slate-900 tracking-tight">The Values that Guide Our Practice</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((val, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition animate-fadeIn" id={`value-card-${i}`}>
                <div className={`inline-flex p-3 rounded-xl border mb-5 ${val.color}`}>
                  <val.icon className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-800 mb-2">{val.title}</h4>
                <p className="text-slate-500 text-sm leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Narrative Section */}
      <section className="py-20 bg-slate-50 border-y border-slate-200" id="about-history">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-6" id="history-left">
              <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Our History</h2>
              <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Fifteen Years of Continuous Innovation and Care
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                MediTrust started from a basic conviction: that patient care should never feel clinical, cold, or transactional. Founded by a small group of visionary cardiologists, we set out to prove that state-of-the-art medical science is at its most effective when delivered with empathy and clear communication.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                As our reputation for outstanding surgical outcomes grew, we expanded our facility into a comprehensive general hospital system, incorporating pediatrics, neurosurgery, orthopedics, and a 24-hour on-site clinical lab. Today, we are proud to serve as both an active treatment center and an accredited training ground for upcoming medical residents.
              </p>
            </div>

            {/* Right Milestones */}
            <div className="lg:col-span-6 space-y-6" id="history-right">
              <div className="border-l-2 border-blue-200 pl-6 ml-2 space-y-8">
                {milestones.map((ms, idx) => (
                  <div key={idx} className="relative" id={`milestone-item-${idx}`}>
                    {/* Circle bullet */}
                    <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-blue-600 border-4 border-white shadow-sm" />
                    <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">{ms.year}</span>
                    <h4 className="text-base font-bold text-slate-800 mt-2">{ms.title}</h4>
                    <p className="text-slate-500 text-xs sm:text-sm mt-1 leading-relaxed">{ms.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Profile */}
      <section className="py-20 bg-white" id="about-accreditations">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Quality Safeguards</h2>
            <h3 className="text-3xl font-bold text-slate-900 tracking-tight">Accreditations & Certificates</h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              MediTrust maintains active licenses and undergoes strict annual audits by international and local health boards to ensure unmatched clinical safety protocols.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {accreditations.map((acc, i) => (
              <div key={i} className="border border-slate-200 rounded-2xl p-8 bg-slate-50/50 hover:bg-slate-50 transition" id={`acc-card-${i}`}>
                <div className="flex text-blue-600 gap-1 mb-4">
                  <Award className="w-8 h-8 text-blue-600 shrink-0" />
                </div>
                <h4 className="text-lg font-bold text-slate-800">{acc.title}</h4>
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mt-1">{acc.org}</p>
                <p className="text-slate-500 text-sm mt-3 leading-relaxed">{acc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
