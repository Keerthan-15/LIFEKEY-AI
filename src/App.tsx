import React, { useState, useMemo } from 'react';
import { 
  Fingerprint, 
  User, 
  Activity, 
  AlertTriangle, 
  ShieldAlert, 
  Phone, 
  ChevronRight, 
  Scan,
  Heart,
  Droplets,
  Stethoscope,
  Info,
  X,
  Zap,
  Search,
  ClipboardList,
  Thermometer,
  Wind,
  History,
  Plus,
  Trash2,
  CheckCircle2,
  LogOut,
  FileText,
  UserCircle,
  MessageSquare,
  Send,
  Bot,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { 
  Patient, 
  AIAnalysis, 
  WorkflowStep, 
  ActivePanel, 
  MedicationChange, 
  HospitalVisit,
  Vitals
} from './types';
import { mockPatients } from './data/mockPatients';
import { analyzeEmergencyCase } from './services/aiService';

export default function App() {
  // State
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [identifiedPatient, setIdentifiedPatient] = useState<Patient | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('Doctor');
  const [workflowStep, setWorkflowStep] = useState<WorkflowStep>('Identification');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Workflow Actions
  const startScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    setIdentifiedPatient(null);
    setAiAnalysis(null);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          completeScan();
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const completeScan = async (patient?: Patient) => {
    const selectedPatient = patient || mockPatients[Math.floor(Math.random() * mockPatients.length)];
    setIdentifiedPatient(selectedPatient);
    setIsScanning(false);
    setWorkflowStep('Review');
    
    setIsAnalyzing(true);
    const analysis = await analyzeEmergencyCase(selectedPatient, "Emergency admission for clinical evaluation.");
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = mockPatients.find(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.id.toLowerCase() === searchQuery.toLowerCase()
    );
    if (found) completeScan(found);
  };

  const reset = () => {
    setIdentifiedPatient(null);
    setAiAnalysis(null);
    setIsScanning(false);
    setWorkflowStep('Identification');
    setActivePanel('Doctor');
  };

  // Workflow Navigation
  const nextStep = () => {
    const steps: WorkflowStep[] = ['Identification', 'Review', 'Preparation', 'Treatment', 'Documentation', 'Discharge'];
    const currentIndex = steps.indexOf(workflowStep);
    if (currentIndex < steps.length - 1) {
      setWorkflowStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    const steps: WorkflowStep[] = ['Identification', 'Review', 'Preparation', 'Treatment', 'Documentation', 'Discharge'];
    const currentIndex = steps.indexOf(workflowStep);
    if (currentIndex > 0) {
      setWorkflowStep(steps[currentIndex - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-lg flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight">LIFEKEY AI</h1>
            <p className="text-[10px] uppercase tracking-widest opacity-60 font-mono">Clinical Lifecycle Platform</p>
          </div>
        </div>
        
        {identifiedPatient && (
          <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700">
            {(['Doctor', 'Nurse', 'Patient'] as ActivePanel[]).map(panel => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activePanel === panel ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                {panel} PANEL
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end text-right">
            <p className="text-xs font-medium opacity-80">Dr. Rakhesh</p>
            <p className="text-[10px] opacity-50 uppercase tracking-tighter">Chief Medical Officer</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
        </div>
      </header>

      {/* Workflow Progress Bar - Only visible in Doctor Panel */}
      {identifiedPatient && activePanel === 'Doctor' && (
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-8 min-w-max">
            {(['Review', 'Preparation', 'Treatment', 'Documentation', 'Discharge'] as WorkflowStep[]).map((step, idx) => (
              <div key={step} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  workflowStep === step ? 'bg-blue-600 text-white' : 
                  (['Review', 'Preparation', 'Treatment', 'Documentation', 'Discharge'].indexOf(workflowStep) > idx) ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {idx + 1}
                </div>
                <span className={`text-xs font-bold uppercase tracking-wider ${workflowStep === step ? 'text-blue-600' : 'text-slate-400'}`}>
                  {step}
                </span>
                {idx < 4 && <ChevronRight className="w-4 h-4 text-slate-300" />}
              </div>
            ))}
          </div>
          <div className="flex gap-2 ml-8">
            <button onClick={prevStep} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><X className="w-4 h-4" /></button>
            <button onClick={nextStep} className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2">
              NEXT PHASE <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {!identifiedPatient && !isScanning ? (
            <motion.div 
              key="initial"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center h-[70vh] text-center"
            >
              <div className="mb-8 relative">
                <div className="absolute -inset-4 bg-blue-600/10 rounded-full blur-2xl animate-pulse" />
                <div className="relative bg-white p-12 rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md">
                  <Fingerprint className="w-20 h-20 text-blue-600 mb-4 mx-auto" />
                  <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Patient Identification</h2>
                  <p className="text-slate-500 text-sm mb-8">
                    Scan fingerprint or search by ID to access the clinical lifecycle dashboard.
                  </p>
                  
                  <div className="space-y-4">
                    <button 
                      onClick={startScan}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-3 group"
                    >
                      <Fingerprint className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      SCAN FINGERPRINT
                    </button>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200"></span></div>
                      <div className="relative flex justify-center text-xs uppercase tracking-widest text-slate-400 bg-white px-2">OR SEARCH</div>
                    </div>

                    <form onSubmit={handleSearch} className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Name or Patient ID (e.g. P001)" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="bg-slate-900 text-white px-4 rounded-xl hover:bg-slate-800 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : isScanning ? (
            <motion.div 
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-[70vh]"
            >
              <div className="relative w-64 h-64 border-4 border-blue-600/20 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                <Fingerprint className="w-40 h-40 text-blue-600/40" />
                <div className="scan-line absolute w-full left-0" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-blue-600" initial={{ width: 0 }} animate={{ width: `${scanProgress}%` }} />
                  </div>
                  <p className="text-[10px] text-blue-600 font-mono mt-2 text-center tracking-widest uppercase">
                    BIOMETRIC AUTH... {scanProgress}%
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Patient Header Card */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <UserCircle className="w-12 h-12" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-3xl font-display font-black text-slate-900">{identifiedPatient?.name}</h2>
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">ID: {identifiedPatient?.id}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-slate-500 text-sm font-medium">
                      <span>{identifiedPatient?.age} YRS • {identifiedPatient?.gender}</span>
                      <span className="flex items-center gap-1 text-red-600 font-bold">
                        <Droplets className="w-4 h-4" /> {identifiedPatient?.bloodGroup}
                      </span>
                      <button onClick={() => setShowHistoryModal(true)} className="flex items-center gap-1 text-blue-600 hover:underline">
                        <History className="w-4 h-4" /> VIEW FULL HISTORY
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
                    <p className="text-sm font-black text-blue-600 uppercase tracking-tighter">{workflowStep}</p>
                  </div>
                  <button onClick={reset} className="bg-red-50 text-red-600 p-3 rounded-2xl hover:bg-red-100 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Panel Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {activePanel === 'Doctor' && (
                  <DoctorPanel 
                    patient={identifiedPatient!} 
                    analysis={aiAnalysis} 
                    isAnalyzing={isAnalyzing} 
                    workflowStep={workflowStep} 
                    setWorkflowStep={setWorkflowStep}
                  />
                )}
                {activePanel === 'Nurse' && <NursePanel patient={identifiedPatient!} />}
                {activePanel === 'Patient' && <PatientPanel patient={identifiedPatient!} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* History Modal */}
      <AnimatePresence>
        {showHistoryModal && identifiedPatient && (
          <HistoryModal patient={identifiedPatient} onClose={() => setShowHistoryModal(false)} />
        )}
      </AnimatePresence>

      {/* ChatBot */}
      {identifiedPatient && (
        <ChatBot patient={identifiedPatient} activePanel={activePanel} />
      )}

      <footer className="bg-white border-t border-slate-200 p-4 text-center">
        <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">
          &copy; 2026 LIFEKEY SYSTEMS • SECURE CLINICAL LIFECYCLE • <span className="text-blue-600">HIPAA COMPLIANT</span>
        </p>
      </footer>
    </div>
  );
}

// --- ChatBot Component ---

function ChatBot({ patient, activePanel }: { patient: Patient, activePanel: ActivePanel }) {
  const [isOpen, setIsOpen] = useState(false);
  const [panelMessages, setPanelMessages] = useState<Record<ActivePanel, { role: 'user' | 'bot', text: string }[]>>({
    Doctor: [
      { role: 'bot', text: `Hello Doctor! I am LIFEKEY AI. I have access to ${patient.name}'s medical records. How can I assist you with clinical decisions today?` }
    ],
    Nurse: [
      { role: 'bot', text: `Hello Nurse! I am LIFEKEY AI. I have access to ${patient.name}'s medical records. How can I assist you with nursing care and observations today?` }
    ],
    Patient: [
      { role: 'bot', text: `Hello ${patient.name}! I am LIFEKEY AI. I am here to help you understand your medical status and care plan. What would you like to know?` }
    ]
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const currentMessages = panelMessages[activePanel];

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setPanelMessages(prev => ({
      ...prev,
      [activePanel]: [...prev[activePanel], { role: 'user', text: userMessage }]
    }));
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-3-flash-preview";
      
      const systemInstruction = `
        You are LIFEKEY AI, a highly accurate clinical decision support assistant.
        You are currently assisting a ${activePanel} in the LIFEKEY platform.
        
        Patient Data:
        - Name: ${patient.name}
        - Age: ${patient.age}
        - Gender: ${patient.gender}
        - Blood Group: ${patient.bloodGroup}
        - Chronic Conditions: ${patient.chronicConditions.join(', ')}
        - Allergies: ${patient.allergies.join(', ')}
        - Current Medications: ${patient.medications.join(', ')}
        - Current Vitals: HR ${patient.vitals.heartRate}, BP ${patient.vitals.bloodPressure}, Temp ${patient.vitals.temperature}, SpO2 ${patient.vitals.spO2}
        - Current Admission Notes: ${patient.currentAdmission?.notes || 'None'}
        - Current Diagnosis: ${patient.currentAdmission?.diagnosis || 'Pending'}
        
        Instructions:
        1. Provide 100% accurate information based ONLY on the provided patient data and established medical knowledge.
        2. If you are unsure or the data is missing, state that clearly.
        3. Tailor your response to the ${activePanel} perspective.
        4. Keep responses concise and professional.
        5. Use Markdown for formatting (bolding, lists, etc.) to make the information readable.
        6. Answer the user's question directly. Do not repeat the entire patient context unless asked.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction
        }
      });

      const botResponse = response.text || "I'm sorry, I couldn't process that request.";
      setPanelMessages(prev => ({
        ...prev,
        [activePanel]: [...prev[activePanel], { role: 'bot', text: botResponse }]
      }));
    } catch (error) {
      console.error("ChatBot Error:", error);
      setPanelMessages(prev => ({
        ...prev,
        [activePanel]: [...prev[activePanel], { role: 'bot', text: "I encountered an error. Please try again." }]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-20 right-0 w-80 md:w-96 h-[550px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">LIFEKEY AI</p>
                  <p className="text-[8px] opacity-50 uppercase font-bold tracking-tighter">{activePanel} ASSISTANT</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {currentMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-xs font-medium leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none shadow-sm'
                  }`}>
                    <div className="markdown-body">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-200">
              <div className="relative">
                <input 
                  type="text"
                  placeholder={`Ask about ${patient.name}'s data...`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-4 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSend()}
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-800 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[8px] text-slate-400 mt-2 text-center font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                <Sparkles className="w-2 h-2" /> AI-Powered Clinical Support • {activePanel} Mode
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isOpen ? 'bg-slate-900 rotate-90' : 'bg-blue-600 hover:scale-110'
        }`}
      >
        {isOpen ? <X className="w-6 h-6 text-white" /> : <MessageSquare className="w-6 h-6 text-white" />}
      </button>
    </div>
  );
}

// --- Sub-Panels ---

function DoctorPanel({ 
  patient, 
  analysis, 
  isAnalyzing, 
  workflowStep, 
  setWorkflowStep 
}: { 
  patient: Patient, 
  analysis: AIAnalysis | null, 
  isAnalyzing: boolean, 
  workflowStep: WorkflowStep,
  setWorkflowStep: (step: WorkflowStep) => void
}) {
  const [meds, setMeds] = useState(patient.medications);
  const [showAddMed, setShowAddMed] = useState(false);
  const [showRemoveMed, setShowRemoveMed] = useState<string | null>(null);
  const [newMed, setNewMed] = useState({ name: '', reason: '' });
  const [removeReason, setRemoveReason] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState(patient.currentAdmission?.notes || '');
  const [dischargeData, setDischargeData] = useState({ 
    diagnosis: patient.currentAdmission?.diagnosis || '', 
    summary: patient.currentAdmission?.dischargeSummary || '', 
    reason: '' 
  });

  // Initialize admission state if not exists
  if (!patient.currentAdmission) {
    patient.currentAdmission = {
      labTests: [],
      surgicalSetup: false,
      treatmentComplete: false,
      isReviewed: false,
      fastingConfirmed: false,
      consentSigned: false
    };
  }

  const [labTestInput, setLabTestInput] = useState('');
  const [showLabInput, setShowLabInput] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const addMedication = () => {
    if (newMed.name && newMed.reason) {
      const updatedMeds = [...meds, newMed.name];
      setMeds(updatedMeds);
      patient.medications = updatedMeds;
      patient.medicationHistory.unshift({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString().split('T')[0],
        medicine: newMed.name,
        action: 'Added',
        reason: newMed.reason
      });
      setNewMed({ name: '', reason: '' });
      setShowAddMed(false);
      showStatus("Medication added successfully");
    }
  };

  const removeMedication = (medName: string) => {
    if (removeReason) {
      const updatedMeds = meds.filter(m => m !== medName);
      setMeds(updatedMeds);
      patient.medications = updatedMeds;
      patient.medicationHistory.unshift({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString().split('T')[0],
        medicine: medName,
        action: 'Removed',
        reason: removeReason
      });
      setRemoveReason('');
      setShowRemoveMed(null);
      showStatus("Medication removed successfully");
    }
  };

  const handleConfirmReview = () => {
    if (patient.currentAdmission) {
      patient.currentAdmission.isReviewed = true;
      setWorkflowStep('Preparation');
      showStatus("Clinical review confirmed");
    }
  };

  const handleOrderLabTests = () => {
    if (patient.currentAdmission && labTestInput) {
      patient.currentAdmission.labTests = [...(patient.currentAdmission.labTests || []), labTestInput];
      setLabTestInput('');
      setShowLabInput(false);
      showStatus(`Ordered: ${labTestInput}`);
    }
  };

  const handlePrepareSurgical = () => {
    if (patient.currentAdmission) {
      patient.currentAdmission.surgicalSetup = true;
      showStatus("Surgical suite preparation initiated");
    }
  };

  const handleChecklistChange = (field: 'fastingConfirmed' | 'consentSigned', value: boolean) => {
    if (patient.currentAdmission) {
      patient.currentAdmission[field] = value;
      // Force re-render if needed, but since it's a ref-like object we might need to trigger state
      setWorkflowStep(workflowStep); 
    }
  };

  const handleMarkTreatmentComplete = () => {
    if (patient.currentAdmission) {
      patient.currentAdmission.treatmentComplete = true;
      setWorkflowStep('Documentation');
      showStatus("Treatment marked as complete");
    }
  };

  const handleSaveDocumentation = () => {
    if (patient.currentAdmission) {
      patient.currentAdmission.notes = clinicalNotes;
      showStatus("Documentation saved successfully");
      setWorkflowStep('Discharge');
    }
  };

  const finalizeDischarge = () => {
    if (dischargeData.diagnosis && dischargeData.summary) {
      const newVisit: HospitalVisit = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString().split('T')[0],
        diagnosis: dischargeData.diagnosis,
        treatment: "Emergency Treatment & Observation",
        dischargeReason: dischargeData.reason || "Treatment Complete",
        summary: dischargeData.summary
      };
      patient.visitHistory.unshift(newVisit);
      
      // Update admission state
      if (patient.currentAdmission) {
        patient.currentAdmission.diagnosis = dischargeData.diagnosis;
        patient.currentAdmission.dischargeSummary = dischargeData.summary;
      }

      showStatus("Patient Discharged Successfully");
      // Reset workflow for demo purposes
      setTimeout(() => setWorkflowStep('Identification'), 1500);
    } else {
      showStatus("Please fill in diagnosis and summary", "error");
    }
  };

  return (
    <>
      <div className="lg:col-span-8 space-y-6">
        {/* AI Insights Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600" />
              AI CLINICAL INSIGHTS
            </h3>
            {analysis && (
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                analysis.riskLevel === 'Critical' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
              }`}>
                {analysis.riskLevel} RISK
              </span>
            )}
          </div>

          {isAnalyzing ? (
            <div className="space-y-4">
              <div className="h-20 bg-slate-50 animate-pulse rounded-2xl" />
              <div className="h-20 bg-slate-50 animate-pulse rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Alerts</p>
                {analysis?.alerts.map((alert, i) => (
                  <div key={i} className={`p-4 rounded-2xl border-l-4 ${alert.severity === 'Critical' ? 'bg-red-50 border-red-500' : 'bg-amber-50 border-amber-500'}`}>
                    <p className="text-xs font-bold text-slate-900 mb-1">{alert.message}</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">{alert.reasoning}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Treatment Recommendations</p>
                <div className="bg-blue-50/50 rounded-2xl p-4 space-y-3">
                  {analysis?.recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-3">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <p className="text-xs text-slate-700 font-medium">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Medication Management */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              MEDICATION MANAGEMENT
            </h3>
            <button onClick={() => setShowAddMed(true)} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
              <Plus className="w-4 h-4" /> ADD MEDICINE
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meds.map((med, i) => (
              <div key={i} className="flex flex-col p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-600" />
                    <span className="text-sm font-bold text-slate-700">{med}</span>
                  </div>
                  <button 
                    onClick={() => setShowRemoveMed(med)}
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {showRemoveMed === med && (
                  <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                    <input 
                      placeholder="Reason for removal" 
                      className="w-full bg-white border border-red-200 rounded-lg px-3 py-1.5 text-xs"
                      value={removeReason}
                      onChange={e => setRemoveReason(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setShowRemoveMed(null)} className="text-[10px] font-bold text-slate-500">CANCEL</button>
                      <button onClick={() => removeMedication(med)} className="bg-red-600 text-white px-3 py-1 rounded-lg text-[10px] font-bold">REMOVE</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {showAddMed && (
            <div className="mt-6 p-4 bg-blue-50 rounded-2xl border border-blue-100 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  placeholder="Medicine Name" 
                  className="bg-white border border-blue-200 rounded-xl px-4 py-2 text-sm"
                  value={newMed.name}
                  onChange={e => setNewMed({...newMed, name: e.target.value})}
                />
                <input 
                  placeholder="Reason for addition" 
                  className="bg-white border border-blue-200 rounded-xl px-4 py-2 text-sm"
                  value={newMed.reason}
                  onChange={e => setNewMed({...newMed, reason: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowAddMed(false)} className="text-xs font-bold text-slate-500 px-4">CANCEL</button>
                <button onClick={addMedication} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-xs font-bold">CONFIRM ADDITION</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
        {/* Decision Panel */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl">
          <h3 className="text-sm font-black uppercase tracking-widest opacity-50 mb-6">Clinical Decision Support</h3>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[10px] font-bold opacity-40 uppercase mb-2">Current Phase</p>
              <p className="text-lg font-bold text-blue-400">{workflowStep}</p>
            </div>
            
            {statusMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-center ${
                  statusMessage.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
              >
                {statusMessage.text}
              </motion.div>
            )}

            {workflowStep === 'Review' && (
              <div className="space-y-3">
                <p className="text-xs opacity-60 italic mb-4">Review patient history and AI alerts before proceeding to treatment preparation.</p>
                <button 
                  onClick={handleConfirmReview}
                  className="w-full bg-blue-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-colors"
                >
                  CONFIRM REVIEW
                </button>
              </div>
            )}

            {workflowStep === 'Preparation' && (
              <div className="space-y-3">
                <div className="p-3 bg-amber-600/20 rounded-xl border border-amber-600/30 mb-2">
                  <p className="text-[10px] font-bold text-amber-400 uppercase mb-1">Pre-Op Checklist</p>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-[10px] opacity-80 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded border-white/20 bg-white/5" 
                        checked={patient.currentAdmission?.consentSigned} 
                        onChange={(e) => handleChecklistChange('consentSigned', e.target.checked)}
                      /> Consent Form Signed
                    </label>
                    <label className="flex items-center gap-2 text-[10px] opacity-80 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded border-white/20 bg-white/5" 
                        checked={patient.currentAdmission?.fastingConfirmed}
                        onChange={(e) => handleChecklistChange('fastingConfirmed', e.target.checked)}
                      /> Fasting Confirmed
                    </label>
                  </div>
                </div>
                
                {showLabInput ? (
                  <div className="space-y-2 p-3 bg-white/5 rounded-xl border border-white/10">
                    <input 
                      placeholder="Test name..." 
                      className="w-full bg-transparent border-b border-white/20 py-1 text-xs focus:outline-none focus:border-blue-500"
                      value={labTestInput}
                      onChange={e => setLabTestInput(e.target.value)}
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setShowLabInput(false)} className="text-[10px] opacity-50">CANCEL</button>
                      <button onClick={handleOrderLabTests} className="text-[10px] text-blue-400 font-bold">ORDER</button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowLabInput(true)}
                    className="w-full bg-blue-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-colors"
                  >
                    ORDER LAB TESTS
                  </button>
                )}
                
                <button 
                  onClick={handlePrepareSurgical}
                  className="w-full bg-white/10 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/20 transition-colors"
                >
                  PREPARE SURGICAL SUITE
                </button>
              </div>
            )}

            {workflowStep === 'Treatment' && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-600/20 rounded-xl border border-blue-600/30 mb-4">
                  <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Active Procedure</p>
                  <p className="text-sm font-medium">Emergency Stabilization</p>
                  <div className="mt-2 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-blue-400" 
                      animate={{ width: ['0%', '100%'] }} 
                      transition={{ duration: 10, repeat: Infinity }} 
                    />
                  </div>
                </div>
                <button 
                  onClick={handleMarkTreatmentComplete}
                  className="w-full bg-green-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-700 transition-colors"
                >
                  MARK PROCEDURE COMPLETE
                </button>
              </div>
            )}

            {workflowStep === 'Documentation' && (
              <div className="space-y-4">
                <textarea 
                  placeholder="Clinical Notes..." 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" 
                  rows={4} 
                  value={clinicalNotes}
                  onChange={e => setClinicalNotes(e.target.value)}
                />
                <button 
                  onClick={handleSaveDocumentation}
                  className="w-full bg-blue-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-colors"
                >
                  SAVE DOCUMENTATION
                </button>
              </div>
            )}

            {workflowStep === 'Discharge' && (
              <div className="space-y-4">
                <input 
                  placeholder="Final Diagnosis" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={dischargeData.diagnosis}
                  onChange={e => setDischargeData({...dischargeData, diagnosis: e.target.value})}
                />
                <textarea 
                  placeholder="Discharge Summary" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" 
                  rows={3} 
                  value={dischargeData.summary}
                  onChange={e => setDischargeData({...dischargeData, summary: e.target.value})}
                />
                <input 
                  placeholder="Reason for Discharge" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={dischargeData.reason}
                  onChange={e => setDischargeData({...dischargeData, reason: e.target.value})}
                />
                <button 
                  onClick={finalizeDischarge}
                  className="w-full bg-green-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-700 transition-colors"
                >
                  FINALIZE DISCHARGE
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Emergency Contact Quick View */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Emergency Contact</p>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">{patient.emergencyContact.name}</p>
              <p className="text-xs text-slate-500">{patient.emergencyContact.relation} • {patient.emergencyContact.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function NursePanel({ patient }: { patient: Patient }) {
  const [vitals, setVitals] = useState(patient.vitals);
  const [observations, setObservations] = useState(patient.observations);
  const [newObservation, setNewObservation] = useState('');
  const [showAddObs, setShowAddObs] = useState(false);
  const [showUpdateVitals, setShowUpdateVitals] = useState(false);
  const [tempVitals, setTempVitals] = useState<Vitals>({ ...patient.vitals });
  const [editingObsId, setEditingObsId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const addObservation = () => {
    if (newObservation) {
      const newEntry = {
        id: Math.random().toString(36).substr(2, 9),
        text: newObservation,
        timestamp: new Date().toISOString(),
        author: 'Nurse Sarah'
      };
      const updatedObs = [newEntry, ...observations];
      setObservations(updatedObs);
      patient.observations = updatedObs;
      setNewObservation('');
      setShowAddObs(false);
    }
  };

  const handleEditObs = (obs: { id: string, text: string }) => {
    setEditingObsId(obs.id);
    setEditingText(obs.text);
  };

  const handleSaveEdit = () => {
    if (editingObsId && editingText) {
      const updatedObs = observations.map(o => 
        o.id === editingObsId ? { ...o, text: editingText, timestamp: new Date().toISOString() } : o
      );
      setObservations(updatedObs);
      patient.observations = updatedObs;
      setEditingObsId(null);
      setEditingText('');
    }
  };

  const handleDeleteObs = (id: string) => {
    const updatedObs = observations.filter(o => o.id !== id);
    setObservations(updatedObs);
    patient.observations = updatedObs;
  };

  const updateVitals = () => {
    const updatedVitals = { ...tempVitals, lastUpdated: new Date().toISOString() };
    setVitals(updatedVitals);
    patient.vitals = updatedVitals;
    setShowUpdateVitals(false);
  };

  return (
    <>
      <div className="lg:col-span-4 space-y-6">
        {/* Vitals Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              REAL-TIME VITALS
            </h3>
            <button 
              onClick={() => setShowUpdateVitals(true)}
              className="p-2 hover:bg-slate-100 rounded-xl text-blue-600 transition-colors"
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <VitalItem icon={<Heart className="text-red-500" />} label="Heart Rate" value={vitals.heartRate} unit="BPM" />
            <VitalItem icon={<Activity className="text-blue-500" />} label="BP" value={vitals.bloodPressure} unit="" />
            <VitalItem icon={<Thermometer className="text-orange-500" />} label="Temp" value={vitals.temperature} unit="°F" />
            <VitalItem icon={<Wind className="text-cyan-500" />} label="SpO2" value={vitals.spO2} unit="%" />
          </div>

          {showUpdateVitals && (
            <div className="mt-6 p-4 bg-blue-50 rounded-2xl border border-blue-100 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">Heart Rate</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={isNaN(tempVitals.heartRate) ? '' : tempVitals.heartRate}
                    onChange={e => setTempVitals({...tempVitals, heartRate: e.target.value === '' ? NaN : parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">BP</label>
                  <input 
                    className="w-full bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={tempVitals.bloodPressure}
                    onChange={e => setTempVitals({...tempVitals, bloodPressure: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">Temp</label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={isNaN(tempVitals.temperature) ? '' : tempVitals.temperature}
                    onChange={e => setTempVitals({...tempVitals, temperature: e.target.value === '' ? NaN : parseFloat(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">SpO2</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={isNaN(tempVitals.spO2) ? '' : tempVitals.spO2}
                    onChange={e => setTempVitals({...tempVitals, spO2: e.target.value === '' ? NaN : parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowUpdateVitals(false)} className="text-[10px] font-bold text-slate-500">CANCEL</button>
                <button onClick={updateVitals} className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-[10px] font-bold">UPDATE</button>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-slate-50 rounded-2xl text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Last Updated</p>
            <p className="text-xs font-mono text-slate-600">{new Date(vitals.lastUpdated).toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        {/* Observations */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              NURSING OBSERVATIONS
            </h3>
            <button 
              onClick={() => setShowAddObs(true)}
              className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> NEW ENTRY
            </button>
          </div>

          {showAddObs && (
            <div className="mb-6 p-4 bg-blue-50 rounded-2xl border border-blue-100 space-y-3">
              <textarea 
                placeholder="Enter nursing observation..." 
                className="w-full bg-white border border-blue-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                rows={3}
                value={newObservation}
                onChange={e => setNewObservation(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowAddObs(false)} className="text-xs font-bold text-slate-500 px-4">CANCEL</button>
                <button onClick={addObservation} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-xs font-bold">SAVE ENTRY</button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {observations.map((obs) => (
              <div key={obs.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex gap-4 group relative">
                <div className="w-1 h-full bg-blue-600 rounded-full" />
                <div className="flex-1">
                  {editingObsId === obs.id ? (
                    <div className="space-y-2">
                      <textarea 
                        className="w-full bg-white border border-blue-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={3}
                        value={editingText}
                        onChange={e => setEditingText(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditingObsId(null)} className="text-[10px] font-bold text-slate-500">CANCEL</button>
                        <button onClick={handleSaveEdit} className="bg-blue-600 text-white px-3 py-1 rounded-lg text-[10px] font-bold">SAVE</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-slate-700 leading-relaxed">{obs.text}</p>
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{obs.author} • {new Date(obs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditObs(obs)} className="text-blue-600 hover:text-blue-800">
                            <FileText className="w-3 h-3" />
                          </button>
                          <button onClick={() => handleDeleteObs(obs.id)} className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function PatientPanel({ patient }: { patient: Patient }) {
  return (
    <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar: Profile & Vitals */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <UserCircle className="w-4 h-4" /> Personal Profile
          </h3>
          <div className="space-y-4">
            <ProfileField label="Full Name" value={patient.name} />
            <ProfileField label="Age / Gender" value={`${patient.age} / ${patient.gender}`} />
            <ProfileField label="Blood Group" value={patient.bloodGroup} />
            <ProfileField label="Emergency Contact" value={`${patient.emergencyContact.name} (${patient.emergencyContact.phone})`} />
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl">
          <h3 className="text-sm font-black uppercase tracking-widest opacity-50 mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4" /> My Current Vitals
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center">
              <Heart className="w-4 h-4 text-red-400 mx-auto mb-1" />
              <p className="text-[8px] font-bold opacity-40 uppercase">Heart Rate</p>
              <p className="text-lg font-bold">{patient.vitals.heartRate}<span className="text-[10px] ml-1 opacity-40">BPM</span></p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center">
              <Activity className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <p className="text-[8px] font-bold opacity-40 uppercase">BP</p>
              <p className="text-lg font-bold">{patient.vitals.bloodPressure}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center">
              <Thermometer className="w-4 h-4 text-orange-400 mx-auto mb-1" />
              <p className="text-[8px] font-bold opacity-40 uppercase">Temp</p>
              <p className="text-lg font-bold">{patient.vitals.temperature}<span className="text-[10px] ml-1 opacity-40">°F</span></p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center">
              <Wind className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <p className="text-[8px] font-bold opacity-40 uppercase">SpO2</p>
              <p className="text-lg font-bold">{patient.vitals.spO2}<span className="text-[10px] ml-1 opacity-40">%</span></p>
            </div>
          </div>
          <p className="text-[8px] text-center mt-4 opacity-30 font-mono uppercase tracking-widest">
            Last Updated: {new Date(patient.vitals.lastUpdated).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Main Content: Medications & Clinical Summary */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" /> My Current Medications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {patient.medications.length > 0 ? (
              patient.medications.map((med, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-slate-700">{med}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 italic">No active medications listed.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" /> Clinical Summary & Notes
          </h3>
          <div className="space-y-6">
            {patient.currentAdmission?.diagnosis && (
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Current Diagnosis</p>
                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <p className="text-sm font-bold text-blue-900">{patient.currentAdmission.diagnosis}</p>
                </div>
              </div>
            )}
            
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Doctor's Notes</p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[100px]">
                <p className="text-sm text-slate-600 leading-relaxed italic">
                  {patient.currentAdmission?.notes || "No clinical notes available yet for this session."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Chronic Conditions</p>
                <div className="flex flex-wrap gap-2">
                  {patient.chronicConditions.map(c => (
                    <span key={c} className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold border border-amber-100">{c}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Known Allergies</p>
                <div className="flex flex-wrap gap-2">
                  {patient.allergies.map(a => (
                    <span key={a} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold border border-red-100">{a}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Observations for Patient */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-600" /> Recent Care Updates
          </h3>
          <div className="space-y-3">
            {patient.observations.length > 0 ? (
              patient.observations.slice(0, 3).map((obs) => (
                <div key={obs.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-xs text-slate-600 leading-relaxed">{obs.text}</p>
                  <p className="text-[8px] text-slate-400 mt-1 font-bold uppercase">
                    {new Date(obs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 italic">No care updates recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Components ---

function VitalItem({ icon, label, value, unit }: { icon: React.ReactNode, label: string, value: string | number, unit: string }) {
  return (
    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center text-center">
      <div className="mb-2">{icon}</div>
      <p className="text-[10px] font-bold text-slate-400 uppercase">{label}</p>
      <p className="text-xl font-display font-black text-slate-900">{value}<span className="text-[10px] ml-1 opacity-40">{unit}</span></p>
    </div>
  );
}

function ProfileField({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-700">{value}</p>
    </div>
  );
}

function HistoryModal({ patient, onClose }: { patient: Patient, onClose: () => void }) {
  const [tab, setTab] = useState<'Visits' | 'Meds' | 'Surgeries'>('Visits');

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-display font-black text-slate-900">Patient History Timeline</h2>
            <p className="text-slate-500 text-sm font-medium">Comprehensive record for {patient.name}</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"><X className="w-6 h-6" /></button>
        </div>

        <div className="flex bg-slate-50 p-2 gap-2">
          {(['Visits', 'Meds', 'Surgeries'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {tab === 'Visits' && patient.visitHistory.map(visit => (
            <div key={visit.id} className="relative pl-8 border-l-2 border-slate-100 pb-8 last:pb-0">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-sm" />
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="text-xl font-bold text-slate-900">{visit.diagnosis}</h4>
                  <span className="text-xs font-mono font-bold text-slate-400">{visit.date}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Treatment</p>
                    <p className="text-sm text-slate-700">{visit.treatment}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Discharge Reason</p>
                    <p className="text-sm text-slate-700">{visit.dischargeReason}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Summary</p>
                  <p className="text-sm text-slate-600 leading-relaxed italic">"{visit.summary}"</p>
                </div>
              </div>
            </div>
          ))}

          {tab === 'Meds' && patient.medicationHistory.map(change => (
            <div key={change.id} className="relative pl-8 border-l-2 border-slate-100 pb-8 last:pb-0">
              <div className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-sm ${
                change.action === 'Added' ? 'bg-green-500' : change.action === 'Removed' ? 'bg-red-500' : 'bg-blue-500'
              }`} />
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-lg font-bold text-slate-900">{change.medicine}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                      change.action === 'Added' ? 'bg-green-100 text-green-700' : change.action === 'Removed' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>{change.action}</span>
                  </div>
                  <p className="text-sm text-slate-500">Reason: {change.reason}</p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">{change.date}</span>
              </div>
            </div>
          ))}

          {tab === 'Surgeries' && patient.surgeries.map((s, i) => (
            <div key={i} className="relative pl-8 border-l-2 border-slate-100 pb-8 last:pb-0">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-4 border-white shadow-sm" />
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg font-bold text-slate-900">{s.procedure}</h4>
                  <span className="text-xs font-mono font-bold text-slate-400">{s.date}</span>
                </div>
                <p className="text-sm text-slate-600">Outcome: <span className="font-bold text-green-600">{s.outcome}</span></p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
