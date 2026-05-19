import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { startConsultation } from '../api';
import { Loader2, ShieldCheck, Activity, Stethoscope } from 'lucide-react';

const symptomsList = [
  "Fièvre", "Fatigue", "Toux", "Mal de tête", "Douleur au ventre",
  "Nausées", "Vomissements", "Diarrhée", "Difficulté à respirer",
  "Douleur musculaire", "Frissons", "Perte d’appétit", 
  "Éruption cutanée", "Vertiges", "Mal de gorge", "Autre"
];

const Screen1Start = () => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Info, 2: Symptoms
  const [otherSymptom, setOtherSymptom] = useState('');
  const { setState } = useAppContext();
  const navigate = useNavigate();

  const [patientData, setPatientData] = useState({
    firstName: '',
    lastName: '',
    age: '',
    gender: ''
  });
  
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom) 
        : [...prev, symptom]
    );
  };

  const handleStart = async () => {
    if (selectedSymptoms.length === 0 && !otherSymptom) return;
    setLoading(true);
    
    const finalSymptoms = [...selectedSymptoms.filter(s => s !== "Autre")];
    if (selectedSymptoms.includes("Autre") && otherSymptom) {
      finalSymptoms.push(otherSymptom);
    }

    const symptomsText = `Consultation pour ${patientData.firstName} ${patientData.lastName}, ${patientData.age} ans, ${patientData.gender}. Symptômes sélectionnés: ${finalSymptoms.join(', ')}.`;
    
    setState(prev => ({ 
      ...prev, 
      activeAgent: 'Supervisor', 
      patientInfo: patientData,
      threadId: null,
      history: [{ q: "Quels sont vos symptômes ?", a: `Symptômes: ${finalSymptoms.join(', ')}` }],
      questionNumber: 0
    }));

    try {
      const res = await startConsultation(symptomsText);
      setState(prev => ({
        ...prev,
        threadId: res.thread_id,
        patientCase: symptomsText,
        currentQuestion: res.question || '',
        questionNumber: res.question_number || 1,
        activeAgent: 'Diagnostic'
      }));
      navigate('/patient');
    } catch (error) {
      console.error(error);
      alert('Erreur lors du démarrage.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12 animate-fade-in">
        <h2 className="text-3xl md:text-4xl font-bold text-mf-ink mb-3">
          Consultation assistée par intelligence artificielle
        </h2>
        <p className="text-mf-text-muted text-lg">
          Orientez votre patient en quelques étapes.<br />
          Nos agents analysent, vous validez.
        </p>
      </div>

      {/* Stats Section */}
      <div className="flex justify-center gap-12 mb-16 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="text-center">
          <div className="text-3xl font-bold text-mf-blue">4</div>
          <div className="text-sm text-mf-text-muted font-medium">Agents actifs</div>
        </div>
        <div className="text-center border-l border-r border-mf-border px-12">
          <div className="text-3xl font-bold text-mf-blue">5</div>
          <div className="text-sm text-mf-text-muted font-medium">Questions patient</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-mf-blue">100%</div>
          <div className="text-sm text-mf-text-muted font-medium">Validation médecin</div>
        </div>
      </div>

      <div className="h-[1px] bg-mf-border w-full mb-16 opacity-50" />

      {/* Step Indicator */}
      <div className="flex justify-center items-center gap-12 md:gap-24 mb-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col items-center gap-2 transition-all duration-300">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${step >= 1 ? 'bg-mf-blue text-white shadow-lg shadow-mf-blue/20' : 'bg-white border border-mf-border text-mf-text-muted opacity-50'}`}>
            <Activity size={24} />
          </div>
          <span className={`text-sm font-semibold ${step >= 1 ? 'text-mf-blue' : 'text-mf-text-muted opacity-50'}`}>Informations</span>
        </div>
        <div className={`h-[2px] w-16 md:w-24 mt-[-26px] transition-all ${step >= 2 ? 'bg-mf-blue' : 'bg-mf-border'}`} />
        <div className="flex flex-col items-center gap-2 transition-all duration-300">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${step >= 2 ? 'bg-mf-blue text-white shadow-lg shadow-mf-blue/20' : 'bg-white border border-mf-border text-mf-text-muted opacity-50'}`}>
            <Stethoscope size={24} />
          </div>
          <span className={`text-sm font-semibold ${step >= 2 ? 'text-mf-blue' : 'text-mf-text-muted opacity-50'}`}>Symptômes</span>
        </div>
        <div className="h-[2px] bg-mf-border w-16 md:w-24 mt-[-26px]" />
        <div className="flex flex-col items-center gap-2 opacity-50">
          <div className="w-12 h-12 rounded-full bg-white border border-mf-border flex items-center justify-center text-mf-text-muted shadow-sm">
            <ShieldCheck size={24} />
          </div>
          <span className="text-sm font-medium text-mf-text-muted">Confirmation</span>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="med-panel p-8 md:p-12 mb-8 animate-fade-in shadow-xl transition-all duration-500" style={{ animationDelay: '0.3s' }}>
        {step === 1 ? (
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-8 h-8 rounded-full bg-mf-blue/10 flex items-center justify-center text-mf-blue">
                 <Activity size={18} />
              </div>
              <h3 className="text-xl font-bold text-mf-ink">Informations patient</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 mb-12">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider">Prénom</label>
                <input
                  type="text"
                  className="input-field py-3 px-4 border-mf-border bg-white"
                  placeholder="Ahmed"
                  value={patientData.firstName}
                  onChange={e => setPatientData({ ...patientData, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider">Nom</label>
                <input
                  type="text"
                  className="input-field py-3 px-4 border-mf-border bg-white"
                  placeholder="Benali"
                  value={patientData.lastName}
                  onChange={e => setPatientData({ ...patientData, lastName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider">Âge</label>
                <input
                  type="number"
                  className="input-field py-3 px-4 border-mf-border bg-white"
                  placeholder="34"
                  value={patientData.age}
                  onChange={e => setPatientData({ ...patientData, age: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider">Sexe</label>
                <select
                  className="input-field py-3 px-4 border-mf-border bg-white appearance-none"
                  style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
                  value={patientData.gender}
                  onChange={e => setPatientData({ ...patientData, gender: e.target.value })}
                >
                  <option value="">-- Sélectionner --</option>
                  <option value="Masculin">Masculin</option>
                  <option value="Féminin">Féminin</option>
                </select>
              </div>
            </div>

            <button 
              className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-blue-600/20"
              style={{ backgroundColor: '#1A73E8' }}
              onClick={() => patientData.firstName && patientData.lastName && patientData.age && setStep(2)}
              disabled={!patientData.firstName || !patientData.lastName || !patientData.age}
            >
              <span className="text-lg">Suivant</span>
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14m-7-7 7 7-7 7"/>
               </svg>
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-full bg-mf-blue/10 flex items-center justify-center text-mf-blue">
                 <Stethoscope size={18} />
              </div>
              <h3 className="text-xl font-bold text-mf-ink">Quels sont les symptômes ?</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {symptomsList.map(symptom => (
                <button
                  key={symptom}
                  onClick={() => toggleSymptom(symptom)}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left
                    ${selectedSymptoms.includes(symptom) 
                      ? 'bg-mf-blue text-white border-mf-blue shadow-md' 
                      : 'bg-white border-mf-border text-mf-ink hover:border-mf-blue/30 hover:bg-mf-gray'}`}
                >
                  <span className="text-sm font-medium">{symptom}</span>
                  {selectedSymptoms.includes(symptom) && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </button>
              ))}
            </div>

            {selectedSymptoms.includes("Autre") && (
              <div className="mb-8 animate-fade-in">
                 <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider mb-2 block">Veuillez préciser le(s) symptôme(s)</label>
                 <textarea
                   className="input-field min-h-[100px] py-4"
                   placeholder="Ex: Douleurs articulaires, perte d'odorat..."
                   value={otherSymptom}
                   onChange={e => setOtherSymptom(e.target.value)}
                 />
              </div>
            )}

            <div className="flex gap-4">
              <button 
                className="flex-1 py-4 rounded-xl border border-mf-border text-mf-ink font-bold hover:bg-mf-gray transition-all"
                onClick={() => setStep(1)}
              >
                Retour
              </button>
              <button 
                className="flex-[2] flex items-center justify-center gap-3 py-4 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-blue-600/20"
                style={{ backgroundColor: '#1A73E8' }}
                onClick={handleStart}
                disabled={selectedSymptoms.length === 0 || loading}
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : (
                  <>
                    <span className="text-lg">Démarrer l'analyse</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14m-7-7 7 7-7 7"/>
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="mt-8 flex items-center gap-2 text-[13px] text-mf-text-muted opacity-80 py-4 w-full justify-center">
           <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-mf-green">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
           </svg>
           <span>Ce système ne remplace pas une consultation médicale.</span>
        </div>
      </div>
    </div>
  );
};

export default Screen1Start;
