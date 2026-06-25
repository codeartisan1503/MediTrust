import { Department, Doctor, UserProfile, Appointment, MedicalRecord, Prescription, HealthMetric, Branch } from './types';

export const BRANCHES: Branch[] = [
  {
    id: 'branch-central',
    name: 'MediTrust Central Medical Center',
    address: '100 Medical Plaza, Suite 400',
    city: 'Metro City',
    phone: '+1 (555) 100-3000',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'branch-family',
    name: 'MediTrust Family & Children Wing',
    address: '450 Pediatrics Blvd',
    city: 'East Valley',
    phone: '+1 (555) 200-4000',
    image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'branch-ortho',
    name: 'MediTrust Advanced Orthopedics Hub',
    address: '88 Rehabilitation Way',
    city: 'Northside Plaza',
    phone: '+1 (555) 300-5000',
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=400'
  }
];

export const DEPARTMENTS: Department[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    icon: 'Heart',
    description: 'Comprehensive cardiovascular care with state-of-the-art diagnostics and treatments.',
    longDescription: 'Our Cardiology department is dedicated to providing the highest quality of care for patients with heart diseases. We utilize cutting-edge medical technology to diagnose and treat a wide range of cardiovascular conditions, including coronary artery disease, heart rhythm disorders, congestive heart failure, and congenital heart defects. Our preventative cardiology programs help patients manage risks and maintain heart health.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
    services: [
      'Electrocardiogram (ECG / EKG)',
      'Echocardiography & Stress Testing',
      'Cardiac Catheterization & Angioplasty',
      'Heart Rhythm Management & Pacemakers',
      'Preventative Cardiology & Risk Assessment',
      'Lipid Management & Hypertension Care'
    ]
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    icon: 'Baby',
    description: 'Compassionate medical care tailored specifically for infants, children, and adolescents.',
    longDescription: 'Our Pediatrics department provides comprehensive, family-centered medical care for infants, children, and adolescents. From routine well-child visits and immunizations to complex diagnostic challenges and chronic pediatric conditions, our team of dedicated pediatricians and specialists is focused on supporting the physical, mental, and emotional development of your child.',
    image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800',
    services: [
      'Newborn & Infant Care',
      'Well-Child Exams & Growth Tracking',
      'Childhood Immunizations & Vaccines',
      'Pediatric Asthma & Allergy Management',
      'Developmental & Behavioral Screening',
      'Adolescent Health Services'
    ]
  },
  {
    id: 'neurology',
    name: 'Neurology',
    icon: 'Brain',
    description: 'Expert diagnosis and management of brain, spinal cord, and nerve disorders.',
    longDescription: 'The Neurology department offers specialized diagnostic and therapeutic services for patients with disorders of the central and peripheral nervous systems. Our team manages complex neurological conditions, including stroke, epilepsy, migraines, Parkinson’s disease, Alzheimer’s and other dementias, multiple sclerosis, and neuromuscular disorders, using advanced neuroimaging and neurophysiological tools.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
    services: [
      'Electroencephalogram (EEG)',
      'Electromyography (EMG) & Nerve Conduction',
      'Stroke Treatment & Prevention Clinic',
      'Epilepsy & Seizure Management',
      'Cognitive & Memory Disorder Evaluation',
      'Movement Disorder & Parkinson’s Care'
    ]
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    icon: 'Activity',
    description: 'Advanced joint, bone, and muscle treatments to restore your mobility and strength.',
    longDescription: 'Our Orthopedics department specializes in the prevention, diagnosis, and treatment of disorders of the bones, joints, ligaments, tendons, and muscles. Whether you are dealing with a sports injury, severe arthritis, or a complex fracture, our board-certified orthopedic surgeons and physical therapists work together to design personalized plans that maximize your recovery and restore your active lifestyle.',
    image: 'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=800',
    services: [
      'Total Joint Replacement (Hip, Knee, Shoulder)',
      'Sports Medicine & Arthroscopic Surgery',
      'Fracture & Trauma Reconstruction',
      'Spine & Back Pain Management',
      'Physical Therapy & Rehabilitation',
      'Osteoarthritis Diagnosis & Treatment'
    ]
  }
];

export const DOCTORS: Doctor[] = [
  {
    id: 'doc-jenkins',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Senior Cardiologist',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, FACC, Board Certified in Cardiovascular Disease',
    experience: '16 Years',
    departmentId: 'cardiology',
    availability: ['Monday', 'Wednesday', 'Friday'],
    rating: 4.9,
    bio: 'Dr. Jenkins is a nationally recognized cardiologist specializing in preventative care and advanced heart failure treatment. She is passionate about empowering patients with the lifestyle choices and medical strategies needed to maintain peak heart health.',
    branchId: 'branch-central'
  },
  {
    id: 'doc-vance',
    name: 'Dr. Marcus Vance',
    specialty: 'Interventional Cardiologist',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, FSCAI, Fellowship in Interventional Cardiology',
    experience: '12 Years',
    departmentId: 'cardiology',
    availability: ['Tuesday', 'Thursday'],
    rating: 4.8,
    bio: 'Dr. Vance specializes in minimally invasive cardiac procedures, including angioplasty, stenting, and transcatheter valve therapies. He has published numerous research papers on coronary artery disease therapeutics.',
    branchId: 'branch-central'
  },
  {
    id: 'doc-chen',
    name: 'Dr. Emily Chen',
    specialty: 'Chief Pediatrician',
    image: 'https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, FAAP, Residency at Boston Children’s Hospital',
    experience: '14 Years',
    departmentId: 'pediatrics',
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    rating: 4.9,
    bio: 'Dr. Chen loves working with children and focuses on developmental pediatrics, asthma education, and nutrition. She believes in building supportive relationships with parents to ensure children reach their happiest, healthiest milestones.',
    branchId: 'branch-family'
  },
  {
    id: 'doc-kovic',
    name: 'Dr. David Kovic',
    specialty: 'Pediatric Specialist',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, Board Certified Pediatrician',
    experience: '9 Years',
    departmentId: 'pediatrics',
    availability: ['Wednesday', 'Friday'],
    rating: 4.7,
    bio: 'Dr. Kovic offers extensive expertise in pediatric immunizations, acute illness care, and childhood behavioral counseling. He prides himself on creating a gentle, fear-free clinical environment for all children.',
    branchId: 'branch-family'
  },
  {
    id: 'doc-rhee',
    name: 'Dr. Alana Rhee',
    specialty: 'Senior Neurologist',
    image: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, Ph.D. in Neuroscience, Board Certified Neurologist',
    experience: '15 Years',
    departmentId: 'neurology',
    availability: ['Monday', 'Tuesday', 'Friday'],
    rating: 4.9,
    bio: 'Dr. Rhee is a dual-specialist in neurological diseases and clinical neurophysiology. Her clinical practice focuses primarily on migraines, epilepsy management, stroke prevention, and cognitive health disorders.',
    branchId: 'branch-central'
  },
  {
    id: 'doc-carter',
    name: 'Dr. Robert Carter',
    specialty: 'Neurodegenerative Disease Specialist',
    image: 'https://images.unsplash.com/photo-1582750433449-649350141441?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, Fellowship in Movement Disorders & Memory Health',
    experience: '11 Years',
    departmentId: 'neurology',
    availability: ['Wednesday', 'Thursday'],
    rating: 4.8,
    bio: 'Dr. Carter is dedicated to treating progressive conditions like Parkinson’s disease, tremor disorders, and Alzheimer’s disease. He incorporates the latest multidisciplinary physical and medicinal therapies into patient care.',
    branchId: 'branch-central'
  },
  {
    id: 'doc-patel',
    name: 'Dr. Sonia Patel',
    specialty: 'Orthopedic Surgeon',
    image: 'https://images.unsplash.com/photo-1622902046580-2b47f47f0471?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, Board Certified Orthopedic Surgeon, Sports Fellowship',
    experience: '13 Years',
    departmentId: 'orthopedics',
    availability: ['Tuesday', 'Wednesday', 'Friday'],
    rating: 4.9,
    bio: 'Dr. Patel specializes in orthopedic sports medicine, joint reconstructions, and arthroscopic knee/shoulder surgery. She has treated competitive athletes at collegiate and professional levels.',
    branchId: 'branch-ortho'
  },
  {
    id: 'doc-wilson',
    name: 'Dr. James Wilson',
    specialty: 'Joint Reconstruction Specialist',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
    qualifications: 'MD, FAAOS, Fellowship in Adult Joint Reconstruction',
    experience: '18 Years',
    departmentId: 'orthopedics',
    availability: ['Monday', 'Thursday'],
    rating: 4.8,
    bio: 'Dr. Wilson is an expert in anterior-approach hip replacements, partial and total knee replacements, and revision surgeries. He utilizes computer-assisted and robotic surgical platforms for maximum procedural precision.',
    branchId: 'branch-ortho'
  }
];

export const DEFAULT_USER: UserProfile = {
  id: 'patient-jane',
  name: 'Jane Doe',
  email: 'harshitac659@gmail.com', // Prepopulated with user's email for custom realism
  phone: '+1 (555) 432-1098',
  dob: '1992-08-14',
  bloodGroup: 'A+',
  gender: 'Female',
  allergies: ['Penicillin', 'Peanuts'],
  emergencyContact: {
    name: 'John Doe',
    phone: '+1 (555) 432-1000',
    relationship: 'Spouse'
  }
};

export const PRELOADED_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-001',
    patientId: 'patient-jane',
    patientName: 'Jane Doe',
    email: 'harshitac659@gmail.com',
    phone: '+1 (555) 432-1098',
    departmentId: 'cardiology',
    doctorId: 'doc-jenkins',
    date: '2026-06-10',
    timeSlot: '10:30 AM',
    reason: 'Annual cardiovascular risk screening and general checkup.',
    status: 'completed'
  },
  {
    id: 'apt-002',
    patientId: 'patient-jane',
    patientName: 'Jane Doe',
    email: 'harshitac659@gmail.com',
    phone: '+1 (555) 432-1098',
    departmentId: 'orthopedics',
    doctorId: 'doc-patel',
    date: '2026-07-02',
    timeSlot: '02:15 PM',
    reason: 'Follow-up appointment for minor ankle sprain rehabilitation progress.',
    status: 'scheduled'
  }
];

export const PRELOADED_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-001',
    patientId: 'patient-jane',
    type: 'Lab Report',
    title: 'Comprehensive Lipid & Blood Panel',
    date: '2026-06-10',
    doctorName: 'Dr. Sarah Jenkins',
    department: 'Cardiology',
    notes: 'Overall cholesterol level looks fantastic (180 mg/dL). HDL is high (62 mg/dL) and LDL is in the optimal range (98 mg/dL). Vitamin D levels are slightly low at 22 ng/mL. Recommended daily 1000IU supplement.',
    fileName: 'lipid_panel_results_2026.pdf',
    fileSize: '1.2 MB'
  },
  {
    id: 'rec-002',
    patientId: 'patient-jane',
    type: 'Imaging',
    title: 'Ankle X-Ray Left Foot',
    date: '2026-05-18',
    doctorName: 'Dr. Sonia Patel',
    department: 'Orthopedics',
    notes: 'Two-view radiographic study of the left ankle reveals no fracture or subluxation. Joint spaces are preserved. Soft tissue swelling is present over the lateral malleolus. Diagnosis: Grade 1 ankle ligament sprain. Rest, Ice, Compression, and Elevation (RICE) advised.',
    fileName: 'ankle_xray_l_malleolus.png',
    fileSize: '4.8 MB'
  },
  {
    id: 'rec-003',
    patientId: 'patient-jane',
    type: 'Vaccination',
    title: 'Annual Influenza Vaccine',
    date: '2025-11-05',
    doctorName: 'Dr. Emily Chen',
    department: 'Pediatrics / Family Care',
    notes: 'Administered 0.5 mL Fluarix Quadrivalent intramuscularly in left deltoid. Well tolerated. No adverse reaction recorded during 15-minute observation period.',
    fileName: 'influenza_immunization_record.pdf',
    fileSize: '340 KB'
  }
];

export const PRELOADED_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'rx-001',
    patientId: 'patient-jane',
    doctorName: 'Dr. Sarah Jenkins',
    drugName: 'Cholecalciferol (Vitamin D3)',
    dosage: '1000 IU',
    frequency: 'Once Daily',
    duration: '90 Days',
    startDate: '2026-06-11',
    endDate: '2026-09-11',
    instructions: 'Take 1 tablet in the morning with a fat-containing meal to maximize absorption.',
    refillsRemaining: 2
  },
  {
    id: 'rx-002',
    patientId: 'patient-jane',
    doctorName: 'Dr. Sonia Patel',
    drugName: 'Ibuprofen',
    dosage: '400 mg',
    frequency: 'Every 6-8 Hours (as needed)',
    duration: '10 Days',
    startDate: '2026-05-18',
    endDate: '2026-05-28',
    instructions: 'Take with food or milk to avoid stomach upset. For pain and swelling reduction in left ankle.',
    refillsRemaining: 0
  }
];

export const PRELOADED_METRICS: HealthMetric[] = [
  {
    date: 'Jan 2026',
    bloodPressureSystolic: 118,
    bloodPressureDiastolic: 76,
    heartRate: 72,
    bloodSugar: 92,
    weight: 140
  },
  {
    date: 'Feb 2026',
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 78,
    heartRate: 70,
    bloodSugar: 94,
    weight: 139
  },
  {
    date: 'Mar 2026',
    bloodPressureSystolic: 117,
    bloodPressureDiastolic: 75,
    heartRate: 74,
    bloodSugar: 89,
    weight: 141
  },
  {
    date: 'Apr 2026',
    bloodPressureSystolic: 121,
    bloodPressureDiastolic: 79,
    heartRate: 69,
    bloodSugar: 95,
    weight: 140
  },
  {
    date: 'May 2026',
    bloodPressureSystolic: 119,
    bloodPressureDiastolic: 77,
    heartRate: 71,
    bloodSugar: 91,
    weight: 138
  },
  {
    date: 'Jun 2026',
    bloodPressureSystolic: 116,
    bloodPressureDiastolic: 74,
    heartRate: 68,
    bloodSugar: 88,
    weight: 137
  }
];
