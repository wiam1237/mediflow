import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { resumeConsultation } from '../api';
import { Loader2, Stethoscope, Send, Circle } from 'lucide-react';

const Screen2Patient = () => {
  const { state, setState } = useAppContext();
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.history, state.activeAgent]);

  const handleSend = async () => {
    if (!answer.trim() || !state.threadId) return;
    const currentAnswer = answer;
    setAnswer('');
    setLoading(true);
    
    setState(prev => ({
      ...prev,
      history: [...prev.history, { q: prev.currentQuestion, a: currentAnswer }],
      activeAgent: 'Supervisor'
    }));

    try {
      const res = await resumeConsultation(state.threadId, currentAnswer);
      
      if (res.status === 'waiting_patient') {
        setState(prev => ({
          ...prev,
          currentQuestion: res.question || '',
          questionNumber: res.question_number || prev.questionNumber + 1,
          activeAgent: 'Diagnostic'
        }));
      } else if (res.status === 'waiting_physician') {
        setState(prev => ({
          ...prev,
          diagnosticSummary: res.diagnostic_summary || '',
          interimCare: res.interim_care || '',
          activeAgent: 'Physician'
        }));
        navigate('/physician');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur lors de l\'envoi de la réponse.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] max-w-6xl mx-auto gap-6 animate-fade-in">
      
      {/* SIDEBAR */}
      <div className="w-80 flex flex-col gap-6">
        <div className="bg-white p-6 rounded-3xl border border-mf-border shadow-sm">
          <h3 className="text-[10px] font-bold text-mf-text-muted uppercase tracking-widest mb-4">Dossier Patient</h3>
          <div className="flex items-center gap-4 mb-4">
             <div className="w-12 h-12 rounded-2xl bg-mf-blue/5 flex items-center justify-center text-mf-blue font-bold text-lg">
               {state.patientInfo.firstName[0]}{state.patientInfo.lastName[0]}
             </div>
             <div>
               <h4 className="font-bold text-mf-ink leading-tight">{state.patientInfo.firstName} {state.patientInfo.lastName}</h4>
               <p className="text-xs text-mf-text-muted">{state.patientInfo.age} ans • {state.patientInfo.gender}</p>
             </div>
          </div>
          <div className="bg-[#EBF3FD] px-3 py-1.5 rounded-lg inline-block">
             <span className="text-[10px] font-bold text-mf-blue uppercase tracking-wider">
               {state.history[0]?.a.includes('Toux') || state.history[0]?.a.includes('respirer') 
                 ? 'Respiratoire' 
                 : state.history[0]?.a.includes('ventre') || state.history[0]?.a.includes('Diarrhée')
                 ? 'Digestif'
                 : 'Général'}
             </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-mf-border shadow-sm">
          <h3 className="text-[10px] font-bold text-mf-text-muted uppercase tracking-widest mb-4">Progression</h3>
          <div className="flex justify-between items-end mb-2">
             <span className="text-xs font-medium text-mf-ink">Questions</span>
             <span className="text-sm font-bold text-mf-ink">{state.questionNumber} / 5</span>
          </div>
          <div className="h-1.5 w-full bg-mf-gray rounded-full overflow-hidden border border-mf-border mb-6">
             <div className="h-full bg-mf-blue transition-all duration-500" style={{ width: `${(state.questionNumber / 5) * 100}%` }} />
          </div>
          <div className="flex justify-between px-1">
             {[1, 2, 3, 4, 5].map(step => (
               <div 
                 key={step} 
                 className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all
                   ${step < state.questionNumber ? 'bg-mf-green text-white' : 
                     step === state.questionNumber ? 'bg-mf-blue text-white ring-4 ring-mf-blue/10' : 
                     'bg-mf-gray text-mf-text-muted border border-mf-border'}`}
               >
                 {step}
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-mf-border shadow-sm">
          <h3 className="text-[10px] font-bold text-mf-text-muted uppercase tracking-widest mb-4">Statut</h3>
          <div className="flex items-center gap-3">
             <Circle size={10} className="fill-mf-green text-mf-green animate-pulse" />
             <p className="text-xs font-medium text-mf-ink">
               {state.activeAgent === 'Supervisor' ? "Analyse en cours..." : "Agent Diagnostique prêt"}
             </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-mf-border shadow-sm">
          <h3 className="text-[10px] font-bold text-mf-text-muted uppercase tracking-widest mb-4">Session</h3>
          <div className="space-y-2">
            <p className="text-xs text-mf-text-muted">ID : <span className="font-bold text-mf-ink">#MF-2024-089</span></p>
            <p className="text-xs text-mf-text-muted">Démarré : <span className="font-bold text-mf-ink">14:32</span></p>
            <p className="text-xs text-mf-text-muted">Modèle : <span className="font-bold text-mf-ink">GPT-4o</span></p>
          </div>
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col bg-white rounded-3xl border border-mf-border shadow-sm overflow-hidden">
        <div className="px-8 py-4 border-b border-mf-border flex justify-between items-center">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-mf-blue flex items-center justify-center text-white">
                 <Stethoscope size={20} />
              </div>
              <div>
                 <h3 className="font-bold text-mf-ink">Agent Diagnostique</h3>
                 <p className="text-[10px] text-mf-text-muted font-medium">MediFlow • Analyse clinique</p>
              </div>
           </div>
           <div className="px-3 py-1.5 bg-mf-green/5 rounded-full flex items-center gap-2 border border-mf-green/10">
              <div className="w-1.5 h-1.5 rounded-full bg-mf-green" />
              <span className="text-[10px] font-bold text-mf-green uppercase tracking-wider">En ligne</span>
           </div>
        </div>

        <div ref={scrollRef} className="flex-1 p-8 overflow-y-auto space-y-8 custom-scrollbar bg-white">
          {/* Welcome and Symptoms summary */}
          <div className="flex gap-4 max-w-[85%] animate-fade-in">
             <div className="w-8 h-8 rounded-xl bg-mf-blue flex items-center justify-center text-white flex-shrink-0 mt-1">
                <Stethoscope size={16} />
             </div>
             <div className="bg-mf-gray p-4 rounded-2xl rounded-tl-none border border-mf-border shadow-sm">
                <p className="text-sm text-mf-ink leading-relaxed">
                   Bonjour. J'ai bien reçu vos symptômes initiaux. Je vais maintenant vous poser quelques questions pour affiner mon analyse.
                </p>
             </div>
          </div>

          {state.history.map((item, idx) => (
            <div key={idx} className="space-y-8">
               <div className="flex gap-4 max-w-[85%] animate-fade-in">
                  <div className="w-8 h-8 rounded-xl bg-mf-blue flex items-center justify-center text-white flex-shrink-0 mt-1">
                     <Stethoscope size={16} />
                  </div>
                  <div className="bg-mf-gray p-4 rounded-2xl rounded-tl-none border border-mf-border shadow-sm transition-all hover:border-mf-blue/20">
                     <p className="text-sm text-mf-ink leading-relaxed">
                        {item.q.includes("Quels sont vos symptômes") ? item.q : (
                          <>
                            <span className="font-bold">Question {idx}/5 —</span> {item.q}
                          </>
                        )}
                     </p>
                  </div>
               </div>
               <div className="flex gap-4 flex-row-reverse animate-fade-in">
                  <div className="w-8 h-8 rounded-full bg-mf-blue/5 flex items-center justify-center text-mf-blue font-bold text-[10px] flex-shrink-0 mt-1">
                    {state.patientInfo.firstName[0]}{state.patientInfo.lastName[0]}
                  </div>
                  <div className="bg-mf-blue text-white p-4 rounded-2xl rounded-tr-none shadow-md shadow-mf-blue/20 max-w-[90%]">
                     <p className="text-sm leading-relaxed">{item.a}</p>
                  </div>
               </div>
            </div>
          ))}

          {/* Current Question */}
          <div className="flex gap-4 max-w-[85%] animate-fade-in">
             <div className="w-8 h-8 rounded-xl bg-mf-blue flex items-center justify-center text-white flex-shrink-0 mt-1">
                <Stethoscope size={16} />
             </div>
             <div className="bg-mf-gray p-4 rounded-2xl rounded-tl-none border border-mf-border shadow-sm">
                <p className="text-sm text-mf-ink font-semibold leading-relaxed">
                   {state.currentQuestion.includes("Quels sont vos symptômes") ? state.currentQuestion : (
                     <>
                       <span className="font-bold">Question {state.questionNumber}/5 —</span> {state.currentQuestion}
                     </>
                   )}
                </p>
             </div>
          </div>

          {loading && (
            <div className="flex gap-4 max-w-[85%] animate-fade-in pl-12">
               <div className="w-1.5 h-1.5 bg-mf-text-muted rounded-full animate-bounce [animation-delay:-0.3s]" />
               <div className="w-1.5 h-1.5 bg-mf-text-muted rounded-full animate-bounce [animation-delay:-0.15s]" />
               <div className="w-1.5 h-1.5 bg-mf-text-muted rounded-full animate-bounce" />
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-mf-border">
           <div className="flex gap-4 items-end">
              <div className="flex-1 relative">
                 <textarea
                   className="w-full bg-mf-gray border border-mf-border rounded-2xl px-6 py-4 text-sm text-mf-ink focus:outline-none focus:ring-2 focus:ring-mf-blue/10 focus:border-mf-blue min-h-[80px] resize-none pr-12"
                   placeholder="Répondez à l'agent..."
                   value={answer}
                   onChange={e => setAnswer(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                 />
                 <button 
                  className={`absolute bottom-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${answer.trim() ? 'bg-mf-blue text-white' : 'bg-mf-border text-mf-text-muted'}`}
                  onClick={handleSend}
                  disabled={!answer.trim() || loading}
                 >
                   {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Screen2Patient;
