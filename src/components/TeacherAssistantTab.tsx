import React, { useState } from 'react';
import { Sparkles, Send, Copy, ClipboardCheck, BookOpen, Mail, Award, CheckSquare, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

interface TeacherAssistantTabProps {
  activeSchoolName: string;
}

export default function TeacherAssistantTab({ activeSchoolName }: TeacherAssistantTabProps) {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [source, setSource] = useState('');

  const PRESET_TEMPLATES = [
    {
      title: "Plan de Cours",
      description: "Générer un déroulé pédagogique structuré de 1 heure.",
      prompt: "Rédige-moi un plan de cours détaillé d'une heure sur les fonctions de second degré en Mathématiques pour une classe de Seconde, incluant une phase d'introduction de 10 minutes et 3 exercices d'application.",
      icon: BookOpen,
      color: "text-blue-500 bg-blue-500/10"
    },
    {
      title: "E-mail aux Parents",
      description: "Rédiger un message diplomatique et bienveillant.",
      prompt: "Rédige un e-mail poli et constructif à envoyer aux parents d'un élève nommé Thomas qui a de grosses difficultés de concentration lors des cours de physique-chimie, en proposant de fixer un rendez-vous.",
      icon: Mail,
      color: "text-emerald-500 bg-emerald-500/10"
    },
    {
      title: "Appréciations Bulletin",
      description: "Générer des formules d'appréciations percutantes.",
      prompt: "Génère 5 variantes d'appréciations positives mais exigeantes pour un élève qui a 11.5/20 de moyenne générale et qui a besoin d'être encouragé pour travailler plus régulièrement à la maison.",
      icon: Award,
      color: "text-amber-500 bg-amber-500/10"
    },
    {
      title: "Quiz d'Évaluation",
      description: "Générer un QCM de 5 questions avec corrigés.",
      prompt: "Crée un QCM d'évaluation rapide composé de 5 questions avec 4 options chacune (indiquant la bonne réponse avec justification) sur le thème de la Révolution Française pour une classe de 3ème.",
      icon: CheckSquare,
      color: "text-purple-500 bg-purple-500/10"
    }
  ];

  const handleGenerate = async (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim()) return;

    setIsGenerating(true);
    setResponse('');
    setCopied(false);

    try {
      const res = await fetch('/api/ai/teacher-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt,
          context: { schoolName: activeSchoolName }
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResponse(data.response);
        setSource(data.source);
      } else {
        throw new Error("Erreur de connexion avec l'IA.");
      }
    } catch (err) {
      setResponse("### Erreur\nImpossible d'établir la connexion avec l'intelligence artificielle pour le moment. Veuillez vérifier votre connexion ou réessayer ultérieurement.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!response) return;
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Tab Header Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-indigo-100 dark:border-indigo-900/40 p-8 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold font-display text-slate-800 dark:text-white">Workspace Enseignant & Assistant IA</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            Gagnez un temps précieux au quotidien. Demandez à l'IA d'automatiser vos tâches administratives, de préparer vos cours, d'élaborer des devoirs différenciés ou de rédiger vos courriers officiels.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
          Active : {activeSchoolName}
        </div>
      </div>

      {/* Preset templates bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRESET_TEMPLATES.map((tpl, idx) => {
          const Icon = tpl.icon;
          return (
            <motion.button
              key={idx}
              whileHover={{ y: -3 }}
              onClick={() => {
                setPrompt(tpl.prompt);
                handleGenerate(tpl.prompt);
              }}
              className="text-left glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-900 transition flex flex-col justify-between gap-4 group"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${tpl.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white group-hover:text-indigo-500 transition">{tpl.title}</h4>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">{tpl.description}</p>
              <span className="text-[10px] text-indigo-500 font-semibold group-hover:underline mt-2">Utiliser ce modèle →</span>
            </motion.button>
          );
        })}
      </div>

      {/* Prompt interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input box */}
        <div className="lg:col-span-5 space-y-4 flex flex-col">
          <div className="glass-panel p-6 rounded-3xl border border-slate-150 dark:border-slate-850 flex-1 flex flex-col gap-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Instructions pour l'assistant</h4>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Rédige une liste de 10 mots de vocabulaire en anglais pour des 4ème sur le thème de l'écologie, avec la traduction et un exemple de phrase..."
              className="flex-1 w-full min-h-[220px] p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-700 dark:text-slate-200 resize-none font-sans leading-relaxed"
            />

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setPrompt('')}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold"
              >
                Effacer l'invite
              </button>
              
              <button
                onClick={() => handleGenerate()}
                disabled={isGenerating || !prompt.trim()}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-750 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-500/20 transition flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Génération...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Générer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Output box with markdown render */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="glass-panel rounded-3xl border border-slate-150 dark:border-slate-850 flex-1 flex flex-col min-h-[380px] bg-slate-950/5 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Résultat Généré</span>
              </div>
              
              {response && (
                <div className="flex items-center gap-4">
                  <span className="text-[10px] text-slate-400">
                    Source: {source === 'gemini' ? 'Gemini 3.5 Flash' : 'Moteur Local'}
                  </span>
                  <button 
                    onClick={handleCopy}
                    className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-indigo-500 transition flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {copied ? (
                      <>
                        <ClipboardCheck className="w-4 h-4 text-emerald-500" />
                        <span className="text-emerald-500">Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 p-6 overflow-y-auto max-h-[400px]">
              {response ? (
                <div className="prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-200 text-sm leading-relaxed space-y-4 whitespace-pre-wrap font-sans">
                  {response}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 dark:text-slate-500">
                  <Sparkles className="w-10 h-10 mb-3 text-slate-300 dark:text-slate-700 animate-bounce" />
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">En attente d'instruction...</p>
                  <p className="text-xs max-w-xs mt-1">Sélectionnez l'un des modèles de fiches rapides ci-dessus ou rédigez une consigne sur mesure à gauche.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
