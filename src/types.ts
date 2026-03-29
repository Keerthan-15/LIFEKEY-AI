export interface MedicationChange {
  id: string;
  date: string;
  medicine: string;
  action: 'Added' | 'Updated' | 'Removed';
  reason: string;
}

export interface Surgery {
  date: string;
  procedure: string;
  outcome: string;
}

export interface HospitalVisit {
  id: string;
  date: string;
  diagnosis: string;
  treatment: string;
  dischargeReason: string;
  summary: string;
}

export interface Vitals {
  heartRate: number;
  bloodPressure: string;
  temperature: number;
  spO2: number;
  respiratoryRate: number;
  lastUpdated: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  medications: string[];
  medicationHistory: MedicationChange[];
  surgeries: Surgery[];
  visitHistory: HospitalVisit[];
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  vitals: Vitals;
  observations: { id: string; text: string; timestamp: string; author: string }[];
  currentAdmission?: {
    notes?: string;
    isReviewed?: boolean;
    labTests?: string[];
    surgicalSetup?: boolean;
    treatmentComplete?: boolean;
    diagnosis?: string;
    dischargeSummary?: string;
    fastingConfirmed?: boolean;
    consentSigned?: boolean;
  };
}

export interface AIAnalysis {
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  alerts: {
    type: 'Allergy' | 'Interaction' | 'Condition' | 'General';
    severity: 'Warning' | 'Critical';
    message: string;
    reasoning: string;
  }[];
  recommendations: string[];
  summary: string;
}

export type WorkflowStep = 'Identification' | 'Review' | 'Preparation' | 'Treatment' | 'Documentation' | 'Discharge';
export type ActivePanel = 'Doctor' | 'Nurse' | 'Patient';
