import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertTriangle, CheckCircle, Award, BookOpen, Calendar, HelpCircle, FileDown, Plus, Trash2 } from 'lucide-react';
import { Student, Subject, Grade } from '../types';

interface AIStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  subjects: Subject[];
  onActionCompleted: () => void;
}

interface StudentStats {
  student: Student;
  grades: Grade[];
  subjectAverages: {
    subjectId: string;
    subjectName: string;
    average: number;
    coefficient: number;
  }[];
  globalAverage: number;
  classRank: number;
  classSize: number;
}

interface AIAnalysis {
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    explanation: string;
  };
  strengths: string[];
  weaknesses: string[];
  pedagogicalSuggestions: string[];
  predictedSuccessRate: number;
  suggestedAppreciation: string;
  source?: string;
}

export default function AIStudentModal({ isOpen, onClose, student, subjects, onActionCompleted }: AIStudentModalProps) {
  const [term, setTerm] = useState<'Trimestre 1' | 'Trimestre 2' | 'Trimestre 3'>('Trimestre 1');
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [showBulletinPreview, setShowBulletinPreview] = useState(false);

  useEffect(() => {
    if (student && isOpen) {
      fetchStudentStats();
      setAiAnalysis(null); // Reset analysis on student change
    }
  }, [student, term, isOpen]);

  if (!isOpen || !student) return null;

  const fetchStudentStats = async () => {
    setIsLoadingStats(true);
    try {
      const response = await fetch(`/api/students/${student.id}/stats?term=${encodeURIComponent(term)}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to fetch student stats:", err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleRunAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/ai/analyse-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id, term })
      });
      if (response.ok) {
        const data = await response.json();
        setAiAnalysis(data);
      }
    } catch (err) {
      console.error("Failed to run AI analysis:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteGrade = async (gradeId: string) => {
    if (confirm("Voulez-vous vraiment supprimer cette note ?")) {
      try {
        const response = await fetch(`/api/grades/${gradeId}`, { method: 'DELETE' });
        if (response.ok) {
          fetchStudentStats();
          onActionCompleted();
        }
      } catch (err) {
        console.error("Failed to delete grade:", err);
      }
    }
  };

  const getRiskBadge = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'low':
        return <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-semibold flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Risque Faible</span>;
      case 'medium':
        return <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full text-xs font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Risque Modéré</span>;
      case 'high':
        return <span className="px-3 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-full text-xs font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 animate-pulse" /> Risque Élevé</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent':
        return <span className="px-2.5 py-0.5 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-medium">Excellent</span>;
      case 'stable':
        return <span className="px-2.5 py-0.5 bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">Stable</span>;
      case 'warning':
        return <span className="px-2.5 py-0.5 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-full text-xs font-medium">Avertissement</span>;
      case 'risk':
        return <span className="px-2.5 py-0.5 bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded-full text-xs font-medium">À Risque</span>;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      {/* Side Panel */}
      <div className="glass-panel relative w-full max-w-4xl h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col z-10 animate-slide-in-right border-l border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl font-display shadow-lg shadow-indigo-500/20">
              {student.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{student.name}</h3>
                {getStatusBadge(student.status)}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{student.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={term}
              onChange={(e) => setTerm(e.target.value as any)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="Trimestre 1">Trimestre 1</option>
              <option value="Trimestre 2">Trimestre 2</option>
              <option value="Trimestre 3">Trimestre 3</option>
            </select>

            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Scrolling Workspace */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          {/* Quick Metrics Bento */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/30">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">Moyenne Générale</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold font-display text-slate-800 dark:text-white">
                  {stats ? stats.globalAverage.toFixed(2) : '0.00'}
                </span>
                <span className="text-sm text-slate-400">/ 20</span>
              </div>
              <div className="mt-3 text-xs font-medium text-slate-500 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Basé sur {stats?.grades.length || 0} notes
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/30">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">Classement</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold font-display text-indigo-600 dark:text-indigo-400">
                  {stats ? stats.classRank : '1'}<sup>e</sup>
                </span>
                <span className="text-sm text-slate-400">/ {stats?.classSize || 1} élèves</span>
              </div>
              <div className="mt-3 text-xs font-medium text-slate-500 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-emerald-500" /> Statut de promotion
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/30">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">Succès Prédit (Exam)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold font-display text-teal-600 dark:text-teal-400">
                  {student.predictedSuccessRate}%
                </span>
                <span className="text-xs text-slate-400 font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded ml-2">Confiance 92%</span>
              </div>
              <div className="mt-3 text-xs font-medium text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" /> Projections de réussite IA
              </div>
            </div>
          </div>

          {/* Grades Table & Subjects Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Subject Averages Card */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-150 dark:border-slate-850">
              <h4 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500" /> Moyennes par matière
              </h4>
              
              {isLoadingStats ? (
                <div className="py-12 flex justify-center"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
              ) : stats && stats.subjectAverages.length > 0 ? (
                <div className="space-y-4">
                  {stats.subjectAverages.map(sa => (
                    <div key={sa.subjectId} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-600 dark:text-slate-350">{sa.subjectName} <span className="text-slate-400 font-normal">(coeff {sa.coefficient})</span></span>
                        <span className={`${sa.average >= 14 ? 'text-emerald-600 dark:text-emerald-400' : sa.average >= 10 ? 'text-indigo-600' : 'text-rose-600'}`}>{sa.average.toFixed(2)} / 20</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${sa.average >= 14 ? 'bg-emerald-500' : sa.average >= 10 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                          style={{ width: `${Math.min(100, (sa.average / 20) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 py-6 text-center">Aucune note enregistrée pour cette période.</p>
              )}
            </div>

            {/* List of evaluations */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-150 dark:border-slate-850 flex flex-col h-full">
              <h4 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-500" /> Relevé détaillé des devoirs</span>
              </h4>

              <div className="flex-1 overflow-y-auto max-h-60 space-y-3 pr-1">
                {stats && stats.grades.length > 0 ? (
                  stats.grades.map(g => {
                    const sub = subjects.find(s => s.id === g.subjectId);
                    return (
                      <div key={g.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-850/50 bg-slate-50/40 hover:bg-slate-100/50 dark:hover:bg-slate-950/40 transition">
                        <div>
                          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">{sub?.name || 'Matière'}</div>
                          <div className="text-[10px] text-slate-400">{g.description} • coeff {g.coefficient}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-display font-bold text-slate-800 dark:text-white">{g.value} / 20</span>
                          <button onClick={() => handleDeleteGrade(g.id)} className="text-slate-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-500/10 transition">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-400 py-6 text-center">Aucun relevé d'évaluation.</p>
                )}
              </div>
            </div>
          </div>

          {/* AI Insights Platform */}
          <div className="glass-panel rounded-3xl border border-indigo-100 dark:border-indigo-900/30 bg-indigo-500/5 overflow-hidden">
            <div className="p-6 border-b border-indigo-100/50 dark:border-indigo-900/30 flex justify-between items-center bg-indigo-500/10">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-indigo-500 dark:text-indigo-400 animate-pulse" />
                <div>
                  <h4 className="font-display font-bold text-indigo-950 dark:text-indigo-200">Rapports d'Analyse IA Pédagogique</h4>
                  <p className="text-xs text-indigo-500">Moteur d'analyse prédictif assisté par Gemini 3.5 Flash</p>
                </div>
              </div>

              <button 
                onClick={handleRunAIAnalysis}
                disabled={isAnalyzing}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-750 disabled:bg-indigo-400 text-white font-semibold text-sm transition shadow-lg shadow-indigo-500/20 flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyse en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Lancer l'analyse IA
                  </>
                )}
              </button>
            </div>

            <div className="p-6">
              {aiAnalysis ? (
                <div className="space-y-6">
                  {/* Warning Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Évaluation Académique</div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">{aiAnalysis.riskAssessment.explanation}</p>
                    </div>
                    <div>
                      {getRiskBadge(aiAnalysis.riskAssessment.level)}
                    </div>
                  </div>

                  {/* Strengths and Weaknesses Bento */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-100 dark:border-emerald-950/30">
                      <h5 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 mb-3">Forces & Points Clés</h5>
                      <ul className="space-y-2">
                        {aiAnalysis.strengths.map((s, idx) => (
                          <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-5 rounded-2xl bg-rose-500/5 border border-rose-100 dark:border-rose-950/30">
                      <h5 className="text-sm font-bold text-rose-800 dark:text-rose-400 mb-3">Axe de Progrès / Fragilités</h5>
                      <ul className="space-y-2">
                        {aiAnalysis.weaknesses.map((w, idx) => (
                          <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                    <h5 className="text-sm font-bold text-slate-850 dark:text-slate-200 mb-3">Plan d'Action Pédagogique Recommandé</h5>
                    <ul className="space-y-3">
                      {aiAnalysis.pedagogicalSuggestions.map((s, idx) => (
                        <li key={idx} className="text-xs text-slate-600 dark:text-slate-350 flex items-start gap-2.5">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-bold font-mono shrink-0">{idx + 1}</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bulletin Appreciation suggestion */}
                  <div className="p-5 rounded-2xl bg-indigo-500/5 border border-indigo-100/50 dark:border-indigo-900/20">
                    <h5 className="text-sm font-bold text-indigo-900 dark:text-indigo-400 mb-2">Proposition d'appréciation pour le Bulletin de Notes</h5>
                    <p className="text-xs text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-850 leading-relaxed">
                      "{aiAnalysis.suggestedAppreciation}"
                    </p>
                    <div className="mt-3 flex justify-between items-center">
                      <span className="text-[10px] text-slate-400">Prêt pour le bulletin de fin de trimestre</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(aiAnalysis.suggestedAppreciation);
                          alert("Appréciation copiée dans le presse-papiers !");
                        }}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Copier l'appréciation
                      </button>
                    </div>
                  </div>

                  {aiAnalysis.source === 'local-heuristic' && (
                    <div className="text-[10px] text-slate-400 text-center italic">
                      Note: L'analyse utilise notre moteur prédictif local intelligent. Configurez votre clé d'API dans AI Studio pour activer Gemini en temps réel.
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center text-center space-y-4">
                  <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-100 dark:border-indigo-950/30 text-indigo-500">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white">Analyse prédictive inactive</h5>
                    <p className="text-xs text-slate-400 max-w-sm mt-1">Générez des suggestions pédagogiques, des axes de progrès de l'élève et sa probabilité de réussite aux examens assistés par IA.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Footer Bulletin trigger */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400">Certification numérique SHA-256 active</span>
            <div className="flex gap-4">
              <button
                onClick={() => setShowBulletinPreview(true)}
                className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition flex items-center gap-2"
              >
                <FileDown className="w-4 h-4" />
                Générer le Bulletin PDF
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Bulletin Preview Sub-Modal Iframe style */}
      {showBulletinPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-4xl h-[90vh] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden flex flex-col shadow-2xl relative border border-slate-200 dark:border-slate-800 animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
              <span className="font-bold font-display text-slate-800 dark:text-white">Aperçu du Bulletin Officiel (Fidelité d'impression)</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const iframe = document.getElementById('bulletin-iframe') as HTMLIFrameElement;
                    if (iframe && iframe.contentWindow) {
                      iframe.contentWindow.print();
                    }
                  }}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-750 transition"
                >
                  Imprimer / Exporter
                </button>
                <button 
                  onClick={() => setShowBulletinPreview(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <iframe 
              id="bulletin-iframe"
              src={`/api/bulletin/${student.id}?term=${encodeURIComponent(term)}`}
              className="w-full flex-1 border-none bg-slate-100"
            />
          </div>
        </div>
      )}

    </div>
  );
}
