import React, { useState, useEffect } from 'react';
import { 
  School as SchoolIcon, 
  Layers, 
  Users, 
  GraduationCap, 
  Award, 
  Sparkles, 
  TrendingUp, 
  Plus, 
  Sun, 
  Moon, 
  Sliders, 
  BookOpen, 
  ChevronRight, 
  CheckCircle, 
  AlertTriangle, 
  Maximize2,
  Calendar,
  Settings,
  ShieldCheck,
  Search,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { School, Class, Teacher, Subject, Student, Grade } from './types';
import MetricCard from './components/MetricCard';
import AddGradeModal from './components/AddGradeModal';
import AIStudentModal from './components/AIStudentModal';
import { AddSchoolModal, AddClassModal, AddTeacherModal, AddStudentModal } from './components/EdTechCreationModals';
import TeacherAssistantTab from './components/TeacherAssistantTab';
import AnalyticsTab from './components/AnalyticsTab';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Database states
  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);

  // Active Multi-tenant School Selection
  const [activeSchoolId, setActiveSchoolId] = useState<string>('sch-1');

  // Search filter
  const [studentSearch, setStudentSearch] = useState<string>('');

  // Modals visibility states
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);

  // Focus detail state
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Refresh trigger
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Initial load
  useEffect(() => {
    fetchSaaSData();
  }, [refreshTrigger]);

  const fetchSaaSData = async () => {
    try {
      const [resSchools, resClasses, resTeachers, resSubjects, resStudents, resGrades] = await Promise.all([
        fetch('/api/schools'),
        fetch('/api/classes'),
        fetch('/api/teachers'),
        fetch('/api/subjects'),
        fetch('/api/students'),
        fetch('/api/grades'),
      ]);

      if (resSchools.ok) setSchools(await resSchools.json());
      if (resClasses.ok) setClasses(await resClasses.json());
      if (resTeachers.ok) setTeachers(await resTeachers.json());
      if (resSubjects.ok) setSubjects(await resSubjects.json());
      if (resStudents.ok) setStudents(await resStudents.json());
      if (resGrades.ok) setGrades(await resGrades.json());
    } catch (e) {
      console.error("Failed to load full SaaS state:", e);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const activeSchool = schools.find(s => s.id === activeSchoolId) || schools[0];

  // Helper filters for current selected school
  const schoolClasses = classes.filter(c => c.schoolId === activeSchoolId);
  const schoolStudents = students.filter(s => s.schoolId === activeSchoolId);
  const schoolTeachers = teachers.filter(t => t.schoolId === activeSchoolId);
  const schoolGrades = grades.filter(g => {
    const student = students.find(s => s.id === g.studentId);
    return student?.schoolId === activeSchoolId;
  });

  // Intelligent overall math calculations
  const totalClassesCount = schoolClasses.length;
  const totalStudentsCount = schoolStudents.length;
  const totalTeachersCount = schoolTeachers.length;

  const averageSchoolGrade = schoolGrades.length > 0 
    ? Number((schoolGrades.reduce((sum, g) => sum + g.value, 0) / schoolGrades.length).toFixed(2)) 
    : 14.5;

  const riskCount = schoolStudents.filter(s => s.status === 'risk').length;

  // Search filtered students list
  const filteredStudents = schoolStudents.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className={`h-screen w-full font-sans ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-300 flex overflow-hidden`}>
      
      {/* Left Navigation Sidebar - Clean & Modern */}
      <aside className="hidden md:flex w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/80 flex-col h-full shrink-0 justify-between">
        <div className="flex flex-col overflow-y-auto">
          {/* Brand header */}
          <div className="p-6 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/10">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
            </div>
            <div>
              <span className="font-bold text-md tracking-tight text-slate-800 dark:text-white block font-display">StrongGrade</span>
              <span className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase block -mt-1">SaaS EdTech Premium</span>
            </div>
          </div>
          
          {/* Navigation Items */}
          <div className="px-3 space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 block mb-2">Modules</span>
              
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'dashboard' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sliders className="w-4 h-4" />
                Tableau de Bord
              </button>

              <button
                onClick={() => setActiveTab('classes')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'classes' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                Classes & Niveaux ({totalClassesCount})
              </button>

              <button
                onClick={() => setActiveTab('students')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'students' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Élèves ({totalStudentsCount})
              </button>

              <button
                onClick={() => setActiveTab('teachers')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'teachers' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" />
                Enseignants ({totalTeachersCount})
              </button>

              <button
                onClick={() => setActiveTab('grades_entry')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'grades_entry' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Award className="w-4 h-4" />
                Saisie des Notes
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 block mb-2">Analyses IA</span>
              
              <button
                onClick={() => setActiveTab('ai_assistant')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'ai_assistant' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Assistant IA Enseignant
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeTab === 'analytics' 
                    ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                Analyses & Heatmaps
              </button>
            </div>
          </div>
        </div>

        {/* Quick Active School Card in Rail bottom */}
        {activeSchool && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800/60">
            <div className="p-3.5 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
              <div className="flex items-center gap-3 mb-1.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                  <SchoolIcon className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-800 dark:text-white truncate">{activeSchool.name}</div>
                  <div className="text-[10px] text-slate-400">{activeSchool.city}</div>
                </div>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Dir : {activeSchool.principalName}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
        
        {/* Workspace Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 shrink-0">
          
          {/* Left: Search input */}
          <div className="relative w-80 hidden sm:block">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all" 
              placeholder="Rechercher un élève..." 
            />
          </div>

          {/* Middle/Right actions: Active school select, theme toggle, verify status */}
          <div className="flex items-center gap-4 ml-auto sm:ml-0">
            {schools.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs font-semibold text-slate-400 uppercase tracking-wider">Établissement :</span>
                <div className="relative">
                  <select
                    value={activeSchoolId}
                    onChange={(e) => {
                      setActiveSchoolId(e.target.value);
                      handleRefresh();
                    }}
                    className="appearance-none pl-3.5 pr-8 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-semibold text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-sm transition"
                  >
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.city})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-3 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-t-[4px] border-t-slate-500 pointer-events-none" />
                </div>
                
                <button 
                  onClick={() => setIsSchoolModalOpen(true)}
                  className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition flex items-center justify-center cursor-pointer"
                  title="Ajouter un établissement"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>
            
            <div className="hidden md:flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30 text-[10px] font-bold font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              Vérifié
            </div>
          </div>

        </header>

        {/* Scrollable Work Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12 }}
            >
              
              {/* ========================================================= */}
              {/* TAB : DASHBOARD (VUE D'ENSEMBLE) */}
              {/* ========================================================= */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  
                  {/* Dynamic greeting banner */}
                  <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Plateforme de Pilotage</div>
                      <h2 className="text-xl md:text-2xl font-bold tracking-tight font-display text-slate-800 dark:text-white">
                        Tableau de bord - {activeSchool ? activeSchool.name : 'Établissement'}
                      </h2>
                      <p className="text-xs md:text-sm text-slate-500 max-w-xl">
                        Gérez vos structures scolaires, calculez automatiquement les moyennes, générez les bulletins officiels et pilotez avec notre intelligence artificielle intégrée.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsGradeModalOpen(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm transition flex items-center gap-2 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Saisir une Note
                    </button>
                  </div>

                  {/* Real-Time SaaS KPI Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <MetricCard 
                      title="Moyenne de l'école" 
                      value={`${averageSchoolGrade.toFixed(2)} / 20`}
                      icon={Award} 
                      change="+0.45" 
                      isPositive={true} 
                      color="indigo" 
                    />
                    <MetricCard 
                      title="Effectif total élèves" 
                      value={totalStudentsCount} 
                      icon={GraduationCap} 
                      change="stable" 
                      isPositive={true} 
                      color="blue" 
                    />
                    <MetricCard 
                      title="Enseignants rattachés" 
                      value={totalTeachersCount} 
                      icon={Users} 
                      change="+1" 
                      isPositive={true} 
                      color="emerald" 
                    />
                    <MetricCard 
                      title="Profils en alerte / risque" 
                      value={riskCount} 
                      icon={AlertTriangle} 
                      change={`${riskCount > 0 ? 'Alerte IA' : 'Sain'}`} 
                      isPositive={riskCount === 0} 
                      color="rose" 
                    />
                  </div>

                  {/* High Quality Bento Grid Workspace */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Left: Quick students list with ranking and status flags (8 cols) */}
                    <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 rounded-2xl space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Palmarès et Suivi des Élèves</h4>
                          <p className="text-[10px] text-slate-400">Cliquez sur un élève pour lancer l'analyse prédictive IA ou exporter son bulletin.</p>
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Rechercher..."
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          />
                          <button 
                            onClick={() => setIsStudentModalOpen(true)}
                            className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition cursor-pointer"
                            title="Ajouter un élève"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold">
                              <th className="py-3 px-4">Élève</th>
                              <th className="py-3 px-4">Classe</th>
                              <th className="py-3 px-4 text-center">Rang</th>
                              <th className="py-3 px-4 text-center">Moyenne Générale</th>
                              <th className="py-3 px-4 text-center">Diagnostic IA</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStudents.length > 0 ? (
                              filteredStudents.map(s => {
                                const cls = classes.find(c => c.id === s.classId);
                                return (
                                  <tr 
                                    key={s.id} 
                                    onClick={() => { setSelectedStudent(s); setIsAIModalOpen(true); }}
                                    className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all cursor-pointer"
                                  >
                                    <td className="py-3.5 px-4 font-bold text-slate-750 dark:text-slate-200 flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-xs font-bold font-display">
                                        {s.name.charAt(0)}
                                      </div>
                                      <div>
                                        <div>{s.name}</div>
                                        <div className="text-[10px] text-slate-400 font-normal">{s.email}</div>
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 text-slate-500">{cls?.name || 'N/A'}</td>
                                    <td className="py-3.5 px-4 text-center font-bold text-slate-600 dark:text-slate-350">{s.classRank}<sup>e</sup> <span className="text-[10px] text-slate-400 font-normal">/ {s.classSize}</span></td>
                                    <td className="py-3.5 px-4 text-center">
                                      <span className={`font-bold font-mono ${s.globalAverage >= 14 ? 'text-emerald-500' : s.globalAverage >= 10 ? 'text-indigo-500' : 'text-rose-500'}`}>
                                        {s.globalAverage.toFixed(2)} / 20
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-center">
                                      {s.status === 'excellent' && <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Excellent</span>}
                                      {s.status === 'stable' && <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-[10px]">Stable</span>}
                                      {s.status === 'warning' && <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[10px]">Fragile</span>}
                                      {s.status === 'risk' && <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold text-[10px] animate-pulse">Décrochage</span>}
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                      <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 transition">
                                        <Maximize2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td colSpan={6} className="py-12 text-center text-slate-400">Aucun élève enregistré. Utilisez le bouton (+) pour ajouter un élève.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Right Side Info: Structure outline & Active schools (4 cols) */}
                    <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
                      
                      {/* Structure counts */}
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 rounded-2xl flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Matières et Enseignements</h4>
                          <p className="text-[10px] text-slate-400">Grille des coefficients de réussite de l'établissement actif.</p>
                        </div>

                        <div className="space-y-3.5 my-6 overflow-y-auto max-h-56 pr-1">
                          {subjects.map(sub => {
                            const countGrades = schoolGrades.filter(g => g.subjectId === sub.id).length;
                            return (
                              <div key={sub.id} className="flex justify-between items-center p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{sub.name}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">{countGrades} évals</span>
                                  <span className="text-xs font-mono font-bold text-indigo-500">Coeff. {sub.coefficient}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="text-[10px] text-slate-400 text-center italic bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800">
                          Les coefficients définissent le calcul intelligent de la moyenne générale pondérée.
                        </div>
                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* ========================================================= */}
              {/* TAB : CLASSES & NIVEAUX */}
              {/* ========================================================= */}
              {activeTab === 'classes' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white">Gestion des Classes & Structures</h2>
                      <p className="text-xs text-slate-400">Configurez les différentes divisions académiques de votre établissement.</p>
                    </div>
                    <button
                      onClick={() => setIsClassModalOpen(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-semibold text-xs rounded-xl flex items-center gap-2 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Créer une Classe
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {schoolClasses.length > 0 ? (
                      schoolClasses.map(cls => {
                        const countStudents = schoolStudents.filter(s => s.classId === cls.id).length;
                        const classGrades = schoolGrades.filter(g => {
                          const student = students.find(s => s.id === g.studentId);
                          return student?.classId === cls.id;
                        });
                        const classAvg = classGrades.length > 0
                          ? Number((classGrades.reduce((sum, g) => sum + g.value, 0) / classGrades.length).toFixed(2))
                          : 13.5;

                        return (
                          <div key={cls.id} className="glass-panel p-6 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-slate-800 dark:text-white font-display text-base">{cls.name}</h4>
                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-bold uppercase tracking-wide">{cls.gradeLevel}</span>
                              </div>
                              <span className="text-xs font-semibold px-2 py-1 bg-indigo-500/10 text-indigo-500 rounded-lg">{countStudents} élèves</span>
                            </div>

                            <div className="pt-2 flex justify-between items-center text-xs border-t border-slate-100 dark:border-slate-850">
                              <span className="text-slate-400">Moyenne de classe :</span>
                              <strong className="font-mono text-indigo-500">{classAvg.toFixed(2)} / 20</strong>
                            </div>

                            <div className="flex gap-2.5">
                              <button 
                                onClick={() => {
                                  setActiveTab('students');
                                }}
                                className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[10px] uppercase tracking-wider rounded-xl transition"
                              >
                                Gérer les élèves
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-slate-400 py-12 text-center col-span-3">Aucune classe enregistrée pour cet établissement.</p>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB : STUDENTS (ÉLÈVES) */}
              {/* ========================================================= */}
              {activeTab === 'students' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white">Dossiers Individuels des Élèves</h2>
                      <p className="text-xs text-slate-400">Examinez les dossiers d'évaluation académique, lancez les diagnostics prédictifs IA et visualisez les bulletins de notes.</p>
                    </div>
                    <button
                      onClick={() => setIsStudentModalOpen(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-semibold text-xs rounded-xl flex items-center gap-2 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter un Élève
                    </button>
                  </div>

                  {/* Grid of students card style */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {schoolStudents.length > 0 ? (
                      schoolStudents.map(s => {
                        const cls = classes.find(c => c.id === s.classId);
                        return (
                          <div 
                            key={s.id}
                            onClick={() => { setSelectedStudent(s); setIsAIModalOpen(true); }}
                            className="glass-panel p-6 rounded-2xl border border-slate-150 dark:border-slate-850 hover:border-indigo-500/40 cursor-pointer space-y-4 group transition-all"
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-500 flex items-center justify-center font-bold font-display group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                  {s.name.charAt(0)}
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-800 dark:text-white font-display text-sm truncate">{s.name}</h4>
                                  <span className="text-[10px] text-slate-400">{s.email}</span>
                                </div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                s.status === 'excellent' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                                s.status === 'stable' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                                s.status === 'warning' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                                'bg-rose-500/10 text-rose-600 dark:text-rose-400 animate-pulse'
                              }`}>
                                {s.status === 'excellent' ? 'Excellent' : s.status === 'stable' ? 'Stable' : s.status === 'warning' ? 'Avertissement' : 'À Risque'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 py-2 text-xs border-y border-slate-100 dark:border-slate-850">
                              <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Classe</span>
                                <strong className="text-slate-700 dark:text-slate-300 truncate block">{cls?.name || 'N/A'}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Moyenne</span>
                                <strong className="text-slate-700 dark:text-slate-300 font-mono block">{s.globalAverage.toFixed(2)} / 20</strong>
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400">
                              <span>Examen prévision : <strong className="text-indigo-500">{s.predictedSuccessRate}% de succès</strong></span>
                              <span className="text-indigo-600 dark:text-indigo-400 group-hover:underline flex items-center gap-1">Dossier complet <ChevronRight className="w-3 h-3" /></span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-slate-400 py-12 text-center col-span-3">Aucun élève enregistré.</p>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB : TEACHERS (ENSEIGNANTS) */}
              {/* ========================================================= */}
              {activeTab === 'teachers' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white">Corps Enseignant rattaché</h2>
                      <p className="text-xs text-slate-400">Gérez le personnel éducatif et la distribution des matières par professeur.</p>
                    </div>
                    <button
                      onClick={() => setIsTeacherModalOpen(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-semibold text-xs rounded-xl flex items-center gap-2 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Créer un Enseignant
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {schoolTeachers.length > 0 ? (
                      schoolTeachers.map(t => (
                        <div key={t.id} className="glass-panel p-6 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold text-lg font-display">
                              {t.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-850 dark:text-white text-sm">{t.name}</h4>
                              <p className="text-[10px] text-slate-400">{t.email}</p>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Matières assignées</span>
                            <div className="flex flex-wrap gap-1.5">
                              {t.subjects.length > 0 ? (
                                t.subjects.map((sub, sidx) => (
                                  <span key={sidx} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 rounded text-[10px] font-semibold">
                                    {sub}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[10px] text-slate-400 italic">Aucune matière assignée</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 py-12 text-center col-span-3">Aucun enseignant enregistré pour cet établissement.</p>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB : GRADES ENTRY (SAISIE DES NOTES) */}
              {/* ========================================================= */}
              {activeTab === 'grades_entry' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white">Saisie Rapide d'Évaluations</h2>
                      <p className="text-xs text-slate-400">Insérez de nouvelles notes pour mettre à jour instantanément les moyennes générales et classements.</p>
                    </div>
                  </div>

                  <div className="glass-panel p-8 rounded-3xl border border-slate-150 dark:border-slate-850 max-w-2xl mx-auto space-y-6">
                    <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-850 pb-4">
                      <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl">
                        <Award className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white">Création et Saisie de Notes</h4>
                        <p className="text-xs text-slate-400">Remplissez les informations de l'évaluation scolaire.</p>
                      </div>
                    </div>

                    <div className="py-4 flex flex-col items-center justify-center text-center space-y-4">
                      <p className="text-xs text-slate-500 max-w-sm">
                        Ouvrez le formulaire de saisie pour sélectionner un élève, choisir la matière, le coefficient, et affecter la note sur 20.
                      </p>
                      
                      <button
                        onClick={() => setIsGradeModalOpen(true)}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-500/20 transition flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Ouvrir le formulaire de Saisie
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB : TEACHER AI ASSISTANT */}
              {/* ========================================================= */}
              {activeTab === 'ai_assistant' && (
                <TeacherAssistantTab activeSchoolName={activeSchool ? activeSchool.name : 'Henri IV'} />
              )}

              {/* ========================================================= */}
              {/* TAB : ANALYTICS & HEATMAPS */}
              {/* ========================================================= */}
              {activeTab === 'analytics' && (
                <AnalyticsTab 
                  students={schoolStudents}
                  subjects={subjects}
                  grades={schoolGrades}
                />
              )}

            </motion.div>
          </AnimatePresence>

        </div>

      </main>

      {/* ========================================== */}
      {/* GLOBAL FLOATING SYSTEM MODALS */}
      {/* ========================================== */}
      
      {/* Grade modal */}
      <AddGradeModal 
        isOpen={isGradeModalOpen}
        onClose={() => setIsGradeModalOpen(false)}
        students={schoolStudents}
        subjects={subjects}
        onGradeAdded={handleRefresh}
      />

      {/* AI Detailed Student Modal */}
      <AIStudentModal 
        isOpen={isAIModalOpen}
        onClose={() => { setIsAIModalOpen(false); setSelectedStudent(null); }}
        student={selectedStudent}
        subjects={subjects}
        onActionCompleted={handleRefresh}
      />

      {/* Custom EdTech Modals */}
      <AddSchoolModal 
        isOpen={isSchoolModalOpen}
        onClose={() => setIsSchoolModalOpen(false)}
        onSchoolAdded={handleRefresh}
      />

      <AddClassModal 
        isOpen={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        activeSchoolId={activeSchoolId}
        onClassAdded={handleRefresh}
      />

      <AddTeacherModal 
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        activeSchoolId={activeSchoolId}
        onTeacherAdded={handleRefresh}
      />

      <AddStudentModal 
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        activeSchoolId={activeSchoolId}
        classes={classes}
        onStudentAdded={handleRefresh}
      />

    </div>
  );
}
