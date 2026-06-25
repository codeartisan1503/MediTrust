export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  image: string;
  qualifications: string;
  experience: string;
  departmentId: string;
  availability: string[];
  rating: number;
  bio: string;
  branchId: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  image: string;
}

export type UserRole = 'patient' | 'doctor' | 'receptionist' | 'admin';

export interface EmailNotification {
  id: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  type: 'confirmation' | 'reminder' | 'cancellation' | 'prescription';
  patientName: string;
}

export interface Department {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  description: string;
  longDescription: string;
  image: string;
  services: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  email: string;
  phone: string;
  departmentId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  type: 'Lab Report' | 'Vaccination' | 'Imaging' | 'Prescription' | 'Clinical Note';
  title: string;
  date: string;
  doctorName: string;
  department: string;
  notes: string;
  fileName?: string;
  fileSize?: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorName: string;
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
  startDate: string;
  endDate: string;
  instructions: string;
  refillsRemaining: number;
}

export interface HealthMetric {
  date: string;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  heartRate: number;
  bloodSugar: number;
  weight: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  bloodGroup: string;
  gender: string;
  allergies: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
}
