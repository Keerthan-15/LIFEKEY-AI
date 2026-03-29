import { Patient } from '../types';

export const mockPatients: Patient[] = [
  {
    id: 'P001',
    name: 'John Doe',
    age: 45,
    gender: 'Male',
    bloodGroup: 'O+',
    allergies: ['Penicillin', 'Peanuts'],
    chronicConditions: ['Type 2 Diabetes', 'Hypertension'],
    medications: ['Metformin', 'Lisinopril'],
    medicationHistory: [
      { id: 'm1', date: '2023-05-10', medicine: 'Metformin', action: 'Added', reason: 'Initial diagnosis of Type 2 Diabetes' },
      { id: 'm2', date: '2023-11-15', medicine: 'Lisinopril', action: 'Added', reason: 'Management of hypertension' }
    ],
    surgeries: [
      { date: '2015-08-22', procedure: 'Appendectomy', outcome: 'Successful' }
    ],
    visitHistory: [
      { id: 'v1', date: '2024-01-15', diagnosis: 'Mild Arrhythmia', treatment: 'Observation', dischargeReason: 'Stable', summary: 'Patient presented with palpitations. ECG showed mild arrhythmia.' }
    ],
    emergencyContact: {
      name: 'Jane Doe',
      relation: 'Spouse',
      phone: '+1-555-0101'
    },
    vitals: {
      heartRate: 72,
      bloodPressure: '120/80',
      temperature: 98.6,
      spO2: 98,
      respiratoryRate: 16,
      lastUpdated: '2026-03-29T07:49:49Z'
    },
    observations: [
      { id: 'o1', text: 'Patient is alert and oriented', timestamp: '2026-03-29T07:49:49Z', author: 'Nurse Sarah' },
      { id: 'o2', text: 'No acute distress noted', timestamp: '2026-03-29T07:50:49Z', author: 'Nurse Sarah' }
    ]
  },
  {
    id: 'P002',
    name: 'Sarah Miller',
    age: 29,
    gender: 'Female',
    bloodGroup: 'A-',
    allergies: ['Latex', 'Sulfa Drugs'],
    chronicConditions: ['Asthma'],
    medications: ['Albuterol Inhaler'],
    medicationHistory: [
      { id: 'm3', date: '2022-03-12', medicine: 'Albuterol', action: 'Added', reason: 'Asthma management' }
    ],
    surgeries: [
      { date: '2018-11-20', procedure: 'Fractured Radius Repair', outcome: 'Full recovery' }
    ],
    visitHistory: [
      { id: 'v2', date: '2023-11-20', diagnosis: 'Acute Bronchitis', treatment: 'Nebulizer treatment', dischargeReason: 'Improved', summary: 'Patient presented with severe cough and wheezing.' }
    ],
    emergencyContact: {
      name: 'Robert Miller',
      relation: 'Father',
      phone: '+1-555-0102'
    },
    vitals: {
      heartRate: 85,
      bloodPressure: '110/70',
      temperature: 99.1,
      spO2: 96,
      respiratoryRate: 20,
      lastUpdated: '2026-03-29T07:49:49Z'
    },
    observations: [
      { id: 'o3', text: 'Slight wheezing on expiration', timestamp: '2026-03-29T07:49:49Z', author: 'Nurse Sarah' },
      { id: 'o4', text: 'Productive cough', timestamp: '2026-03-29T07:50:49Z', author: 'Nurse Sarah' }
    ]
  }
];
