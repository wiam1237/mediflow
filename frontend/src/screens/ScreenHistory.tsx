import { useAppContext } from '../context';
import { FileText, Calendar, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';

const ScreenHistory = () => {
  const { state, setState } = useAppContext();
  const navigate = useNavigate();

  const handleClear = () => {
    if (confirm('Voulez-vous vraiment effacer tout l\'historique ?')) {
      setState(prev => ({ ...prev, pastConsultations: [] }));
    }
  };

  const loadConsultation = (report: string) => {
    setState(prev => ({ ...prev, finalReport: report }));
    navigate('/report');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="w-10 h-10 rounded-full bg-white border border-mf-border flex items-center justify-center text-mf-ink hover:bg-mf-gray transition-all">
            <ArrowLeft size={20} />
          </Link>
          <h2 className="text-3xl font-bold text-mf-ink">Historique Local</h2>
        </div>
        {state.pastConsultations.length > 0 && (
          <button 
            onClick={handleClear}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors"
          >
            <Trash2 size={16} />
            Effacer tout
          </button>
        )}
      </div>

      {state.pastConsultations.length === 0 ? (
        <div className="med-panel p-20 text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-mf-gray flex items-center justify-center text-mf-border mx-auto">
             <FileText size={32} />
           </div>
           <p className="text-mf-text-muted">Aucune consultation enregistrée pour le moment.</p>
           <Link to="/" className="btn-mf inline-block">Nouvelle Consultation</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {state.pastConsultations.map((c) => (
            <div 
              key={c.id} 
              className="med-panel p-6 hover:border-mf-blue/50 transition-all cursor-pointer group"
              onClick={() => loadConsultation(c.report)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-mf-blue/10 text-mf-blue flex items-center justify-center group-hover:bg-mf-blue group-hover:text-white transition-colors">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-mf-ink truncate max-w-md">{c.case}</h3>
                    <div className="flex items-center gap-3 text-xs text-mf-text-muted mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {c.date}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-mf-gray border border-mf-border uppercase tracking-tighter">
                        ID: {c.id.slice(0, 8)}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="text-mf-border group-hover:text-mf-blue transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScreenHistory;
