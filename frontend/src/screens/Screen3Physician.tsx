import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { resumeConsultation } from '../api';
import { 
  Stethoscope, 
  Loader2, 
  CheckCircle2, 
  User, 
  BrainCircuit, 
  HeartPulse, 
  Zap, 
  Droplets, 
  BedDouble, 
  AlertTriangle,
  CircleCheck,
  LayoutList
} from 'lucide-react';

const Screen3Physician = () => {
  const { state, setState } = useAppContext();
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleValidate = async () => {
    if (!review.trim() || !state.threadId) return;
    setLoading(true);
    setState(prev => ({ ...prev, activeAgent: 'Supervisor' }));
    try {
      const res = await resumeConsultation(state.threadId, review);
      if (res.status === 'completed') {
        setState(prev => ({ 
          ...prev, 
          finalReport: res.final_report || '',
          activeAgent: 'Reporter'
        }));
        navigate('/report');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur lors de la validation du médecin.');
    } finally {
      setLoading(false);
    }
  };

  const getSpecialty = () => {
    const text = state.history[0]?.a || "";
    if (text.includes('Toux') || text.includes('respirer')) return 'Respiratoire';
    if (text.includes('ventre') || text.includes('Diarrhée')) return 'Digestif';
    return 'Général';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-mf-border pb-6 px-4">
        <div>
          <h2 className="text-2xl font-bold text-mf-ink flex items-center gap-3">
             Revue médecin — {state.patientInfo.firstName} {state.patientInfo.lastName}
          </h2>
          <p className="text-sm text-mf-text-muted mt-1">
             Session #MF-2024-089 · 14:45
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="bg-amber-50 text-amber-600 px-4 py-2 rounded-full border border-amber-100 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider">En attente de validation</span>
           </div>
           <div className="bg-mf-blue/5 text-mf-blue px-4 py-2 rounded-full border border-mf-blue/10">
              <span className="text-xs font-bold uppercase tracking-wider">{getSpecialty()}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Patient & Workflow */}
        <div className="md:col-span-4 space-y-6">
          {/* Patient Card */}
          <div className="med-panel p-6 shadow-sm">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <User size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest">Dossier Patient</h3>
            </div>
            <div className="flex flex-col items-center mb-8">
               <div className="w-20 h-20 rounded-3xl bg-mf-blue/5 flex items-center justify-center text-mf-blue font-bold text-2xl border border-mf-blue/10 mb-4">
                {state.patientInfo.firstName[0]}{state.patientInfo.lastName[0]}
               </div>
               <h4 className="text-xl font-bold text-mf-ink">{state.patientInfo.firstName} {state.patientInfo.lastName}</h4>
               <p className="text-sm text-mf-text-muted">{state.patientInfo.age} ans · {state.patientInfo.gender}</p>
            </div>
            <div className="space-y-4 pt-4 border-t border-mf-border">
               <div className="flex justify-between items-center text-sm">
                  <span className="text-mf-text-muted">Type</span>
                  <span className="font-bold text-mf-ink">{getSpecialty()}</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                  <span className="text-mf-text-muted">Durée rapportée</span>
                  <span className="font-bold text-mf-ink">
                    {state.history.find(h => h.q.toLowerCase().includes('temps') || h.q.toLowerCase().includes('durée'))?.a || 'Non précisée'}
                  </span>
               </div>
               <div className="flex justify-between items-center text-sm">
                  <span className="text-mf-text-muted">Fièvre</span>
                  <span className="font-bold text-mf-ink text-amber-600">
                    {state.history.find(h => h.q.includes('température'))?.a || 'Non mesurée'}
                  </span>
               </div>
               <div className="flex justify-between items-center text-sm">
                  <span className="text-mf-text-muted">Questions</span>
                  <span className="font-bold text-mf-ink">{state.questionNumber} / 5</span>
               </div>
            </div>
          </div>

          {/* Workflow Card */}
          <div className="med-panel p-6 shadow-sm">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <LayoutList size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest">Workflow</h3>
            </div>
            <div className="space-y-6 relative pl-3">
               <div className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-mf-gray" />
               {[
                 { label: "Saisie patient", status: "done" },
                 { label: "5 questions posées", status: "done" },
                 { label: "Synthèse générée", status: "done" },
                 { label: "Revue médecin ← ici", status: "active" },
                 { label: "Rapport final", status: "todo" }
               ].map((step, idx) => (
                 <div key={idx} className="flex items-center gap-4 relative z-10">
                    <div className={`w-2.5 h-2.5 rounded-full ring-4 ring-white ${
                      step.status === 'done' ? 'bg-mf-green' : 
                      step.status === 'active' ? 'bg-mf-blue shadow-[0_0_8px_rgba(26,115,232,0.5)]' : 
                      'bg-mf-border'
                    }`} />
                    <span className={`text-xs font-bold ${
                      step.status === 'done' ? 'text-mf-green' : 
                      step.status === 'active' ? 'text-mf-blue' : 
                      'text-mf-text-muted opacity-50'
                    }`}>
                      {step.label}
                    </span>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Right Column: IA Analysis & Prescription */}
        <div className="md:col-span-8 space-y-6">
          {/* IA Synthèse Card */}
          <div className="med-panel p-6 shadow-sm border-l-4 border-l-mf-blue">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <BrainCircuit size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest">Synthèse Clinique Préliminaire — Agent Diagnostique</h3>
            </div>
            <div className="bg-mf-gray p-6 rounded-2xl border border-mf-border text-mf-ink leading-relaxed mb-8">
              <p className="text-base">
                {state.diagnosticSummary}
              </p>
              
              <div className="mt-8">
                 <h5 className="font-bold text-sm mb-4">Symptômes identifiés :</h5>
                 <div className="flex flex-wrap gap-2">
                    {state.history[0]?.a.replace('Symptômes: ', '').split(', ').map((symptom, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-mf-blue/5 text-mf-blue rounded-full border border-mf-blue/10 text-xs font-medium">
                         <Zap size={12} />
                         {symptom}
                      </div>
                    ))}
                    {state.history.find(h => h.q.includes('température')) && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full border border-amber-100 text-xs font-medium">
                         <HeartPulse size={12} />
                         Temp: {state.history.find(h => h.q.includes('température'))?.a}
                      </div>
                    )}
                 </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-mf-blue mb-4">
                 <Zap size={18} />
                 <h3 className="text-[11px] font-bold uppercase tracking-widest">Recommandation Intermédiaire</h3>
              </div>
              <div className="space-y-2">
                {state.interimCare.split('\n').filter(r => r.trim()).map((rec, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white border border-mf-border rounded-xl group hover:border-mf-blue/20 transition-all">
                     <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${rec.toLowerCase().includes('urgent') ? 'text-amber-600 bg-amber-50' : 'text-mf-blue bg-mf-blue/5'}`}>
                           {rec.toLowerCase().includes('urgent') ? <AlertTriangle size={16} /> : <Droplets size={16} />}
                        </div>
                        <span className="text-sm font-medium text-mf-ink">{rec.replace('- ', '')}</span>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Physician Review Input */}
          <div className="med-panel p-6 shadow-xl border border-mf-blue/20 bg-gradient-to-br from-white to-mf-gray/30">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <Stethoscope size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest">Validation Médecin Traitant</h3>
            </div>
            
            <div className="space-y-4">
              <label className="text-[11px] font-bold text-mf-ink uppercase tracking-wider">Traitement / Conduite à tenir</label>
              <textarea
                className="w-full bg-white border border-mf-border rounded-2xl p-6 text-sm text-mf-ink focus:outline-none focus:ring-2 focus:ring-mf-blue/10 focus:border-mf-blue min-h-[140px] shadow-inner"
                placeholder="Saisissez votre prescription..."
                value={review}
                onChange={e => setReview(e.target.value)}
              />
              <p className="text-[10px] text-mf-text-muted mt-[-10px] italic">
                Suggestion de l'agent : {state.history.length > 5 ? "Chargement..." : "Veuillez vous baser sur la synthèse ci-dessus."}
              </p>
              
              <button 
                className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-mf-blue/20 disabled:grayscale disabled:opacity-50"
                style={{ backgroundColor: '#1A73E8' }}
                onClick={handleValidate}
                disabled={!review.trim() || loading}
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : (
                  <>
                    <CircleCheck size={20} />
                    <span className="text-lg">Valider et générer le rapport final</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-mf-text-muted pt-6 border-t border-mf-border opacity-70">
         <CircleCheck size={14} className="text-mf-green" />
         <span>Ce système ne remplace pas une consultation médicale. Avis du médecin obligatoire.</span>
      </div>
    </div>
  );
};

export default Screen3Physician;
