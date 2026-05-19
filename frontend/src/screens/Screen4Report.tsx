import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import ReactMarkdown from 'react-markdown';
import { 
  FileDown, 
  RotateCcw, 
  User, 
  CheckCircle, 
  Stethoscope, 
  BrainCircuit, 
  HeartPulse, 
  Zap, 
  AlertTriangle,
  CircleCheck,
  LayoutList,
  FileText,
  Plus
} from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';

const Screen4Report = () => {
  const { state, setState, saveConsultation } = useAppContext();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (state.finalReport && state.threadId) {
      const exists = state.pastConsultations.find(c => c.id === state.threadId);
      if (!exists) {
        saveConsultation({
          id: state.threadId,
          date: new Date().toLocaleString('fr-FR'),
          case: state.patientCase,
          report: state.finalReport
        });
      }
    }
  }, [state.finalReport, state.threadId, state.pastConsultations, state.patientCase, saveConsultation]);

  const handleDownloadPDF = () => {
    const element = document.getElementById('report-archive-area');
    if (!element) return;
    
    const opt = {
      margin:       [15, 15],
      filename:     `rapport_mediflow_${state.patientInfo.lastName}_${state.threadId?.slice(0, 4)}.pdf`,
      image:        { type: 'jpeg', quality: 1.0 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    // @ts-ignore
    const pdfGenerator = html2pdf.default || html2pdf;
    pdfGenerator().set(opt).from(element).save();
  };

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      threadId: null,
      patientCase: '',
      questionNumber: 0,
      currentQuestion: '',
      diagnosticSummary: '',
      interimCare: '',
      finalReport: '',
      history: [],
      activeAgent: 'Idle',
      patientInfo: {
        firstName: '',
        lastName: '',
        age: '',
        gender: ''
      }
    }));
    navigate('/');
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
             Rapport Final — {state.patientInfo.firstName} {state.patientInfo.lastName}
          </h2>
          <p className="text-sm text-mf-text-muted mt-1">
             Session #MF-2024-089 · Généré le {new Date().toLocaleDateString()} à {new Date().toLocaleTimeString().slice(0,5)}
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="bg-green-50 text-green-600 px-4 py-2 rounded-full border border-green-100 flex items-center gap-2">
              <CircleCheck size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Rapport validé</span>
           </div>
           <div className="bg-mf-blue/5 text-mf-blue px-4 py-2 rounded-full border border-mf-blue/10">
              <span className="text-xs font-bold uppercase tracking-wider">{getSpecialty()}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Actions & Workflow */}
        <div className="md:col-span-4 space-y-6">
          {/* Patient Card */}
          <div className="med-panel p-6 shadow-sm">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <User size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest">Patient</h3>
            </div>
            <div className="flex items-center gap-4 mb-6">
               <div className="w-14 h-14 rounded-2xl bg-mf-blue/5 flex items-center justify-center text-mf-blue font-bold text-xl border border-mf-blue/10">
                {state.patientInfo.firstName[0]}{state.patientInfo.lastName[0]}
               </div>
               <div>
                  <h4 className="text-lg font-bold text-mf-ink">{state.patientInfo.firstName} {state.patientInfo.lastName}</h4>
                  <p className="text-xs text-mf-text-muted">{state.patientInfo.age} ans · {state.patientInfo.gender}</p>
               </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-mf-border">
               <div className="flex justify-between items-center text-xs">
                  <span className="text-mf-text-muted">Type</span>
                  <span className="font-bold text-mf-ink">{getSpecialty()}</span>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="text-mf-text-muted">Durée</span>
                  <span className="font-bold text-mf-ink">
                    {state.history.find(h => h.q.toLowerCase().includes('temps') || h.q.toLowerCase().includes('durée'))?.a || 'Non précisée'}
                  </span>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="text-mf-text-muted">Fièvre</span>
                  <span className="font-bold text-mf-ink text-amber-600">
                    {state.history.find(h => h.q.includes('température'))?.a || 'Non mesurée'}
                  </span>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="text-mf-text-muted">Statut</span>
                  <span className="font-bold text-mf-green flex items-center gap-1">
                    <CircleCheck size={12} /> Validé
                  </span>
               </div>
            </div>
          </div>

          {/* Workflow Card */}
          <div className="med-panel p-6 shadow-sm">
            <div className="flex items-center gap-2 text-mf-blue mb-6">
               <LayoutList size={18} />
               <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Workflow Complété</h3>
            </div>
            <div className="space-y-4 relative pl-3">
               <div className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-mf-green opacity-20" />
               {[
                 "Saisie patient",
                 "5 questions posées",
                 "Synthèse générée",
                 "Revue médecin",
                 "Rapport final"
               ].map((step, idx) => (
                 <div key={idx} className="flex items-center gap-4 relative z-10">
                    <div className="w-2.5 h-2.5 rounded-full bg-mf-green" />
                    <span className="text-xs font-bold text-mf-green">
                      {step}
                    </span>
                 </div>
               ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
             <button 
               className="w-full btn-secondary flex items-center justify-center gap-3 py-4 shadow-sm"
               onClick={handleDownloadPDF}
             >
               <FileDown size={20} />
               <span className="font-bold">Exporter en PDF</span>
             </button>
             <button 
               className="w-full bg-white border-2 border-mf-border hover:bg-mf-gray text-mf-ink flex items-center justify-center gap-3 py-4 rounded-2xl transition-all shadow-sm"
               onClick={handleReset}
             >
               <Plus size={20} />
               <span className="font-bold">Nouvelle consultation</span>
             </button>
          </div>
        </div>

        {/* Right Column: PDF Content Area */}
        <div id="report-archive-area" className="md:col-span-8 space-y-6">
          {/* Main Blue Header */}
          <div className="bg-mf-blue text-white rounded-3xl p-8 shadow-xl shadow-mf-blue/20 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Stethoscope size={140} />
             </div>
             <div className="relative z-10 flex items-start gap-6">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                   <HeartPulse size={32} />
                </div>
                <div className="flex-1">
                   <div className="flex justify-between items-start">
                      <h3 className="text-2xl font-bold leading-tight">
                         MediFlow — Rapport clinique préliminaire
                      </h3>
                      <span className="text-xs font-mono opacity-60">#MF-2024-089</span>
                   </div>
                   <p className="text-sm opacity-80 mt-2">
                     Généré automatiquement · Validé par médecin traitant {new Date().toLocaleDateString()}
                   </p>
                </div>
             </div>
          </div>

          {/* Content Sections */}
          <div className="med-panel p-8 shadow-sm space-y-10">
            {/* Sec 1: Info Patient */}
            <section>
               <div className="flex items-center gap-2 text-mf-blue mb-4">
                  <User size={16} />
                  <h4 className="text-[10px] font-bold uppercase tracking-widest">Informations Patient</h4>
               </div>
               <p className="text-lg text-mf-ink">
                  <strong className="text-xl">{state.patientInfo.firstName} {state.patientInfo.lastName}</strong> · {state.patientInfo.age} ans · {state.patientInfo.gender} · Cas {getSpecialty().toLowerCase()}
               </p>
            </section>

            {/* Sec 2: IA Synthèse */}
            <section>
               <div className="flex items-center gap-2 text-mf-blue mb-4">
                  <BrainCircuit size={16} />
                  <h4 className="text-[10px] font-bold uppercase tracking-widest">Synthèse Clinique Préliminaire</h4>
               </div>
               <div className="prose prose-sm max-w-none text-mf-ink leading-relaxed mb-6">
                  {state.diagnosticSummary}
               </div>
               <div className="flex flex-wrap gap-2">
                  {state.history[0]?.a.replace('Symptômes: ', '').split(', ').map((s, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-mf-blue/5 text-mf-blue rounded-full text-xs font-medium border border-mf-blue/10">
                       <Zap size={11} /> {s}
                    </div>
                  ))}
                  {state.history.find(h => h.q.includes('température')) && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full text-xs font-medium border border-amber-100">
                       <AlertTriangle size={11} /> {state.history.find(h => h.q.includes('température'))?.a}
                    </div>
                  )}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-mf-gray text-mf-text-muted rounded-full text-xs font-medium border border-mf-border">
                     <Stethoscope size={11} /> 
                     {state.history.find(h => h.q.toLowerCase().includes('temps') || h.q.toLowerCase().includes('durée'))?.a || '3 jours'}
                  </div>
               </div>
            </section>

            {/* Sec  section: Prescriptions */}
            <section className="pt-6 border-t border-mf-border">
               <div className="flex items-center gap-2 text-mf-green mb-6">
                  <CircleCheck size={18} />
                  <h4 className="text-[10px] font-bold uppercase tracking-widest">Traitement prescrit — Médecin traitant</h4>
               </div>
               <div className="bg-green-50/50 border border-green-100 rounded-2xl p-6 mb-4">
                  <div className="prose prose-sm max-w-none text-green-800 font-medium leading-relaxed whitespace-pre-wrap">
                     {state.finalReport || state.diagnosticSummary}
                  </div>
                  <div className="mt-6 pt-6 border-t border-green-100 flex justify-between items-center text-xs text-green-700 font-bold">
                     <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-mf-blue flex items-center justify-center text-white">
                           <User size={14} />
                        </div>
                        <span>Validé par le médecin traitant · {new Date().toLocaleTimeString().slice(0,5)}</span>
                     </div>
                  </div>
            </div>
            </section>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start gap-3">
               <AlertTriangle className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
               <p className="text-[11px] text-amber-800 leading-relaxed italic">
                 Ce système ne remplace pas une consultation médicale. Ce rapport est généré à titre d'orientation clinique préliminaire uniquement.
               </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-[10px] text-mf-text-muted pt-6 border-t border-mf-border opacity-70">
         <CircleCheck size={14} className="text-mf-green" />
         <span>MediFlow · Plateforme d'orientation clinique assistée par IA · Tous droits réservés</span>
      </div>
    </div>
  );
};

export default Screen4Report;
