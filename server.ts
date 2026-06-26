import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI client if API key is provided
let aiClient: any = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    aiClient = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("✓ GoogleGenAI initialized successfully.");
  } catch (error) {
    console.error("✗ Failed to initialize GoogleGenAI:", error);
  }
} else {
  console.log("⚠ GEMINI_API_KEY not configured or is placeholder. Falling back to local heuristic analysis.");
}

// Data store path
const DATA_FILE = path.join(process.cwd(), "data.json");

// Helper types for local statistics
interface DbState {
  schools: any[];
  classes: any[];
  teachers: any[];
  subjects: any[];
  students: any[];
  grades: any[];
}

// Seed Initial Data
const INITIAL_DATA: DbState = {
  schools: [
    { id: "sch-1", name: "Lycée Henri-IV", city: "Paris (75)", logoUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=120&auto=format&fit=crop&q=60", principalName: "Mme Claire Valette", type: "lycee" },
    { id: "sch-2", name: "Collège Étoile du Nord", city: "Lille (59)", logoUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=60", principalName: "M. Jean-Marc Durand", type: "college" },
    { id: "sch-3", name: "IST - Institut Supérieur de Technologie", city: "Lyon (69)", logoUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=120&auto=format&fit=crop&q=60", principalName: "Prof. Alexandre Dumas", type: "superieur" }
  ],
  classes: [
    { id: "cls-1", name: "Terminale S1", schoolId: "sch-1", gradeLevel: "Terminale" },
    { id: "cls-2", name: "Seconde A", schoolId: "sch-1", gradeLevel: "Seconde" },
    { id: "cls-3", name: "3ème Alpha", schoolId: "sch-2", gradeLevel: "3ème" },
    { id: "cls-4", name: "Master 1 IA", schoolId: "sch-3", gradeLevel: "M1" }
  ],
  teachers: [
    { id: "tch-1", name: "M. Antoine Dubois", email: "antoine.dubois@henri4.ed.fr", schoolId: "sch-1", subjects: ["Mathématiques", "Algorithmique"] },
    { id: "tch-2", name: "Mme Sophie Martin", email: "sophie.martin@henri4.ed.fr", schoolId: "sch-1", subjects: ["Physique-Chimie", "Sciences de l'Ingénieur"] },
    { id: "tch-3", name: "M. Laurent Petit", email: "l.petit@etoile-nord.fr", schoolId: "sch-2", subjects: ["Français", "Histoire-Géographie"] },
    { id: "tch-4", name: "Mme Valérie Moreau", email: "v.moreau@ist.lyon.fr", schoolId: "sch-3", subjects: ["Machine Learning", "Mathématiques"] }
  ],
  subjects: [
    { id: "sub-1", name: "Mathématiques", coefficient: 5 },
    { id: "sub-2", name: "Physique-Chimie", coefficient: 4 },
    { id: "sub-3", name: "Histoire-Géographie", coefficient: 2 },
    { id: "sub-4", name: "Français", coefficient: 3 },
    { id: "sub-5", name: "Anglais", coefficient: 2 },
    { id: "sub-6", name: "Algorithmique & IA", coefficient: 4 }
  ],
  students: [
    { id: "std-1", name: "Lucas Bernard", email: "lucas.bernard@henri4.ed.fr", classId: "cls-1", schoolId: "sch-1", status: "excellent", predictedSuccessRate: 98, birthDate: "2008-04-12" },
    { id: "std-2", name: "Chloé Girard", email: "chloe.girard@henri4.ed.fr", classId: "cls-1", schoolId: "sch-1", status: "stable", predictedSuccessRate: 85, birthDate: "2008-11-23" },
    { id: "std-3", name: "Maxime Lemaire", email: "maxime.lemaire@henri4.ed.fr", classId: "cls-1", schoolId: "sch-1", status: "warning", predictedSuccessRate: 62, birthDate: "2008-01-30" },
    { id: "std-4", name: "Léa Roussel", email: "lea.roussel@henri4.ed.fr", classId: "cls-1", schoolId: "sch-1", status: "risk", predictedSuccessRate: 35, birthDate: "2008-08-15" },
    { id: "std-5", name: "Thomas Petit", email: "thomas.petit@etoile-nord.fr", classId: "cls-3", schoolId: "sch-2", status: "stable", predictedSuccessRate: 90, birthDate: "2011-05-09" },
    { id: "std-6", name: "Inès Masson", email: "ines.masson@etoile-nord.fr", classId: "cls-3", schoolId: "sch-2", status: "excellent", predictedSuccessRate: 99, birthDate: "2011-09-17" },
    { id: "std-7", name: "Yanis Benali", email: "yanis.benali@ist-lyon.fr", classId: "cls-4", schoolId: "sch-3", status: "stable", predictedSuccessRate: 88, birthDate: "2004-03-22" }
  ],
  grades: [
    // Lucas Bernard (Terminale S1) - Mathématiques
    { id: "grd-1", studentId: "std-1", subjectId: "sub-1", value: 18.5, coefficient: 2, term: "Trimestre 1", description: "Contrôle Commun", date: "2026-04-10" },
    { id: "grd-2", studentId: "std-1", subjectId: "sub-1", value: 19, coefficient: 1, term: "Trimestre 1", description: "Interrogation Écrite", date: "2026-05-02" },
    // Lucas Bernard - Physique
    { id: "grd-3", studentId: "std-1", subjectId: "sub-2", value: 16, coefficient: 2, term: "Trimestre 1", description: "TP Noté", date: "2026-04-15" },
    { id: "grd-4", studentId: "std-1", subjectId: "sub-2", value: 17.5, coefficient: 2, term: "Trimestre 1", description: "Devoir Surveillé", date: "2026-05-18" },
    // Lucas Bernard - Hist-Geo
    { id: "grd-5", studentId: "std-1", subjectId: "sub-3", value: 14, coefficient: 1, term: "Trimestre 1", description: "Exposé oral", date: "2026-04-20" },

    // Chloé Girard (Terminale S1) - Mathématiques
    { id: "grd-6", studentId: "std-2", subjectId: "sub-1", value: 14, coefficient: 2, term: "Trimestre 1", description: "Contrôle Commun", date: "2026-04-10" },
    { id: "grd-7", studentId: "std-2", subjectId: "sub-1", value: 13, coefficient: 1, term: "Trimestre 1", description: "Interrogation Écrite", date: "2026-05-02" },
    // Chloé Girard - Physique
    { id: "grd-8", studentId: "std-2", subjectId: "sub-2", value: 15, coefficient: 2, term: "Trimestre 1", description: "TP Noté", date: "2026-04-15" },
    { id: "grd-9", studentId: "std-2", subjectId: "sub-2", value: 14.5, coefficient: 2, term: "Trimestre 1", description: "Devoir Surveillé", date: "2026-05-18" },
    // Chloé Girard - Français
    { id: "grd-10", studentId: "std-2", subjectId: "sub-4", value: 16, coefficient: 2, term: "Trimestre 1", description: "Commentaire littéraire", date: "2026-04-28" },

    // Maxime Lemaire (Terminale S1) - Mathématiques
    { id: "grd-11", studentId: "std-3", subjectId: "sub-1", value: 10, coefficient: 2, term: "Trimestre 1", description: "Contrôle Commun", date: "2026-04-10" },
    { id: "grd-12", studentId: "std-3", subjectId: "sub-1", value: 9.5, coefficient: 1, term: "Trimestre 1", description: "Interrogation Écrite", date: "2026-05-02" },
    // Maxime Lemaire - Physique
    { id: "grd-13", studentId: "std-3", subjectId: "sub-2", value: 11, coefficient: 2, term: "Trimestre 1", description: "TP Noté", date: "2026-04-15" },
    { id: "grd-14", studentId: "std-3", subjectId: "sub-2", value: 12, coefficient: 2, term: "Trimestre 1", description: "Devoir Surveillé", date: "2026-05-18" },
    // Maxime Lemaire - Français
    { id: "grd-15", studentId: "std-3", subjectId: "sub-4", value: 8.5, coefficient: 2, term: "Trimestre 1", description: "Commentaire littéraire", date: "2026-04-28" },

    // Léa Roussel (Terminale S1) - Mathématiques
    { id: "grd-16", studentId: "std-4", subjectId: "sub-1", value: 6.5, coefficient: 2, term: "Trimestre 1", description: "Contrôle Commun", date: "2026-04-10" },
    { id: "grd-17", studentId: "std-4", subjectId: "sub-1", value: 5.0, coefficient: 1, term: "Trimestre 1", description: "Interrogation Écrite", date: "2026-05-02" },
    // Léa Roussel - Physique
    { id: "grd-18", studentId: "std-4", subjectId: "sub-2", value: 8.0, coefficient: 2, term: "Trimestre 1", description: "TP Noté", date: "2026-04-15" },
    { id: "grd-19", studentId: "std-4", subjectId: "sub-2", value: 7.5, coefficient: 2, term: "Trimestre 1", description: "Devoir Surveillé", date: "2026-05-18" },
    // Léa Roussel - Français
    { id: "grd-20", studentId: "std-4", subjectId: "sub-4", value: 9.0, coefficient: 2, term: "Trimestre 1", description: "Commentaire littéraire", date: "2026-04-28" },

    // Inès Masson (3ème Alpha) - Mathématiques
    { id: "grd-21", studentId: "std-6", subjectId: "sub-1", value: 19.5, coefficient: 2, term: "Trimestre 1", description: "DS 1", date: "2026-04-10" },
    { id: "grd-22", studentId: "std-6", subjectId: "sub-4", value: 18.0, coefficient: 2, term: "Trimestre 1", description: "Rédaction", date: "2026-04-15" },
    // Thomas Petit (3ème Alpha) - Mathématiques
    { id: "grd-23", studentId: "std-5", subjectId: "sub-1", value: 14.5, coefficient: 2, term: "Trimestre 1", description: "DS 1", date: "2026-04-10" },
    { id: "grd-24", studentId: "std-5", subjectId: "sub-4", value: 13.0, coefficient: 2, term: "Trimestre 1", description: "Rédaction", date: "2026-04-15" }
  ]
};

// Database state management
let db: DbState = { ...INITIAL_DATA };

function loadDb() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
      // Ensure arrays exist
      if (!db.schools) db.schools = [];
      if (!db.classes) db.classes = [];
      if (!db.teachers) db.teachers = [];
      if (!db.subjects) db.subjects = [];
      if (!db.students) db.students = [];
      if (!db.grades) db.grades = [];
    } catch (e) {
      console.error("Failed to read database file, resetting to seeds", e);
      db = { ...INITIAL_DATA };
    }
  } else {
    saveDb();
  }
}

function saveDb() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save database file", e);
  }
}

// Initial DB load
loadDb();

// Calculate Intelligent Statistics
function calculateStudentStats(studentId: string, targetTerm: string = "Trimestre 1") {
  const student = db.students.find(s => s.id === studentId);
  if (!student) return null;

  // Find all grades for student
  const grades = db.grades.filter(g => g.studentId === studentId && g.term === targetTerm);
  
  // Calculate averages grouped by subject
  const subjectAverages = db.subjects.map(sub => {
    const subGrades = grades.filter(g => g.subjectId === sub.id);
    if (subGrades.length === 0) return null;

    let totalPoints = 0;
    let totalCoeffs = 0;
    subGrades.forEach(g => {
      totalPoints += g.value * g.coefficient;
      totalCoeffs += g.coefficient;
    });

    return {
      subjectId: sub.id,
      subjectName: sub.name,
      average: Number((totalPoints / totalCoeffs).toFixed(2)),
      coefficient: sub.coefficient
    };
  }).filter(Boolean) as any[];

  // Global weighted average calculation
  let globalTotal = 0;
  let globalCoeffSum = 0;
  subjectAverages.forEach(sa => {
    globalTotal += sa.average * sa.coefficient;
    globalCoeffSum += sa.coefficient;
  });

  const globalAverage = globalCoeffSum > 0 ? Number((globalTotal / globalCoeffSum).toFixed(2)) : 0;

  // Determine actual rank inside class
  const classStudents = db.students.filter(s => s.classId === student.classId);
  const classAverages = classStudents.map(s => {
    const sGrades = db.grades.filter(g => g.studentId === s.id && g.term === targetTerm);
    
    // Weighted subject averages
    const subAvs = db.subjects.map(sub => {
      const subGrades = sGrades.filter(g => g.subjectId === sub.id);
      if (subGrades.length === 0) return null;
      let tp = 0, tc = 0;
      subGrades.forEach(g => { tp += g.value * g.coefficient; tc += g.coefficient; });
      return { average: tp / tc, coefficient: sub.coefficient };
    }).filter(Boolean) as any[];

    let gt = 0, gc = 0;
    subAvs.forEach(sa => { gt += sa.average * sa.coefficient; gc += sa.coefficient; });
    const avg = gc > 0 ? gt / gc : 0;

    return { studentId: s.id, average: avg };
  }).sort((a, b) => b.average - a.average);

  const rankIndex = classAverages.findIndex(ca => ca.studentId === studentId);
  const classRank = rankIndex !== -1 ? rankIndex + 1 : classStudents.length;

  return {
    student,
    grades,
    subjectAverages,
    globalAverage,
    classRank,
    classSize: classStudents.length
  };
}

// REST API Endpoints

// 1. Schools (Établissements)
app.get("/api/schools", (req, res) => {
  res.json(db.schools);
});

app.post("/api/schools", (req, res) => {
  const { name, city, logoUrl, principalName, type } = req.body;
  const newSchool = {
    id: `sch-${Date.now()}`,
    name,
    city,
    logoUrl: logoUrl || "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=120",
    principalName,
    type: type || "lycee"
  };
  db.schools.push(newSchool);
  saveDb();
  res.status(201).json(newSchool);
});

app.put("/api/schools/:id", (req, res) => {
  const { name, city, logoUrl, principalName, type } = req.body;
  const index = db.schools.findIndex(s => s.id === req.params.id);
  if (index !== -1) {
    db.schools[index] = { ...db.schools[index], name, city, logoUrl, principalName, type };
    saveDb();
    res.json(db.schools[index]);
  } else {
    res.status(404).json({ error: "School not found" });
  }
});

app.delete("/api/schools/:id", (req, res) => {
  db.schools = db.schools.filter(s => s.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// 2. Classes
app.get("/api/classes", (req, res) => {
  res.json(db.classes);
});

app.post("/api/classes", (req, res) => {
  const { name, schoolId, gradeLevel } = req.body;
  const newClass = {
    id: `cls-${Date.now()}`,
    name,
    schoolId,
    gradeLevel
  };
  db.classes.push(newClass);
  saveDb();
  res.status(201).json(newClass);
});

app.delete("/api/classes/:id", (req, res) => {
  db.classes = db.classes.filter(c => c.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// 3. Teachers (Enseignants)
app.get("/api/teachers", (req, res) => {
  res.json(db.teachers);
});

app.post("/api/teachers", (req, res) => {
  const { name, email, schoolId, subjects } = req.body;
  const newTeacher = {
    id: `tch-${Date.now()}`,
    name,
    email,
    schoolId,
    subjects: subjects || []
  };
  db.teachers.push(newTeacher);
  saveDb();
  res.status(201).json(newTeacher);
});

app.delete("/api/teachers/:id", (req, res) => {
  db.teachers = db.teachers.filter(t => t.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// 4. Subjects (Matières)
app.get("/api/subjects", (req, res) => {
  res.json(db.subjects);
});

app.post("/api/subjects", (req, res) => {
  const { name, coefficient } = req.body;
  const newSub = {
    id: `sub-${Date.now()}`,
    name,
    coefficient: Number(coefficient) || 2
  };
  db.subjects.push(newSub);
  saveDb();
  res.status(201).json(newSub);
});

// 5. Students (Élèves)
app.get("/api/students", (req, res) => {
  // Return stats with students for ease of listing
  const studentsWithStats = db.students.map(std => {
    const stats = calculateStudentStats(std.id);
    return {
      ...std,
      globalAverage: stats ? stats.globalAverage : 0,
      classRank: stats ? stats.classRank : 1,
      classSize: stats ? stats.classSize : 1
    };
  });
  res.json(studentsWithStats);
});

app.post("/api/students", (req, res) => {
  const { name, email, classId, schoolId, birthDate } = req.body;
  const newStudent = {
    id: `std-${Date.now()}`,
    name,
    email,
    classId,
    schoolId,
    status: "stable" as const,
    predictedSuccessRate: 85,
    birthDate: birthDate || "2008-01-01"
  };
  db.students.push(newStudent);
  saveDb();
  res.status(201).json(newStudent);
});

app.put("/api/students/:id", (req, res) => {
  const { name, email, classId, schoolId, status, predictedSuccessRate, birthDate } = req.body;
  const index = db.students.findIndex(s => s.id === req.params.id);
  if (index !== -1) {
    db.students[index] = { 
      ...db.students[index], 
      name, 
      email, 
      classId, 
      schoolId, 
      status: status || db.students[index].status,
      predictedSuccessRate: predictedSuccessRate !== undefined ? Number(predictedSuccessRate) : db.students[index].predictedSuccessRate,
      birthDate: birthDate || db.students[index].birthDate
    };
    saveDb();
    res.json(db.students[index]);
  } else {
    res.status(404).json({ error: "Student not found" });
  }
});

app.delete("/api/students/:id", (req, res) => {
  db.students = db.students.filter(s => s.id !== req.params.id);
  // Also clean up grades
  db.grades = db.grades.filter(g => g.studentId !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// 6. Grades (Notes)
app.get("/api/grades", (req, res) => {
  res.json(db.grades);
});

app.post("/api/grades", (req, res) => {
  const { studentId, subjectId, value, coefficient, term, description, date } = req.body;
  const newGrade = {
    id: `grd-${Date.now()}`,
    studentId,
    subjectId,
    value: Number(value),
    coefficient: Number(coefficient) || 1,
    term: term || "Trimestre 1",
    description: description || "Évaluation",
    date: date || new Date().toISOString().split("T")[0]
  };
  db.grades.push(newGrade);
  
  // Dynamically update student status and predicted success rate based on new stats
  const stats = calculateStudentStats(studentId, term);
  if (stats) {
    const studentIndex = db.students.findIndex(s => s.id === studentId);
    if (studentIndex !== -1) {
      const avg = stats.globalAverage;
      let status: 'excellent' | 'stable' | 'warning' | 'risk' = 'stable';
      let predSuccess = 85;

      if (avg >= 16) {
        status = 'excellent';
        predSuccess = Math.min(99, 90 + Math.round((avg - 16) * 2.2));
      } else if (avg >= 12) {
        status = 'stable';
        predSuccess = 75 + Math.round((avg - 12) * 2.5);
      } else if (avg >= 9) {
        status = 'warning';
        predSuccess = 50 + Math.round((avg - 9) * 8);
      } else {
        status = 'risk';
        predSuccess = Math.max(10, Math.round(avg * 5.5));
      }

      db.students[studentIndex].status = status;
      db.students[studentIndex].predictedSuccessRate = predSuccess;
    }
  }

  saveDb();
  res.status(201).json(newGrade);
});

app.delete("/api/grades/:id", (req, res) => {
  db.grades = db.grades.filter(g => g.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// 7. Get calculated stats for a specific student
app.get("/api/students/:id/stats", (req, res) => {
  const term = (req.query.term as string) || "Trimestre 1";
  const stats = calculateStudentStats(req.params.id, term);
  if (stats) {
    res.json(stats);
  } else {
    res.status(404).json({ error: "Student not found" });
  }
});

// 8. Generate Bulletin HTML / Simulated PDF representation
app.get("/api/bulletin/:studentId", (req, res) => {
  const term = (req.query.term as string) || "Trimestre 1";
  const stats = calculateStudentStats(req.params.studentId, term);
  if (!stats) {
    return res.status(404).json({ error: "Student not found" });
  }

  const school = db.schools.find(s => s.id === stats.student.schoolId);
  const studentClass = db.classes.find(c => c.id === stats.student.classId);

  // Simple QR Code verification URL - simulated
  const validationUrl = `https://stronggrade-ai.verify/bulletin/${stats.student.id}?term=${encodeURIComponent(term)}`;

  // Generate an elegant PDF bulletin visual structure
  const rows = stats.subjectAverages.map(sa => {
    const subGrades = stats.grades.filter(g => g.subjectId === sa.subjectId);
    const gradesStr = subGrades.map(g => `${g.value} (coeff ${g.coefficient})`).join(", ");
    
    // Simple mock appreciation generator
    let appreciation = "Bon travail d'ensemble.";
    if (sa.average >= 16) appreciation = "Excellent trimestre. Travail sérieux et rigoureux.";
    else if (sa.average >= 14) appreciation = "Très bon niveau. Poursuivez vos efforts.";
    else if (sa.average >= 12) appreciation = "Trimestre satisfaisant. Le travail est régulier.";
    else if (sa.average >= 10) appreciation = "Résultats corrects mais perfectibles. Accentuez le travail.";
    else if (sa.average >= 8) appreciation = "Ensemble fragile. Doit approfondir l'apprentissage.";
    else appreciation = "Résultats insuffisants. Une réaction urgente est attendue.";

    return `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px; font-weight: 600; color: #1e293b;">${sa.subjectName}</td>
        <td style="padding: 10px; text-align: center; color: #64748b;">${sa.coefficient}</td>
        <td style="padding: 10px; color: #64748b; font-size: 11px; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${gradesStr}">${gradesStr || 'N/A'}</td>
        <td style="padding: 10px; text-align: center; font-weight: 700; color: ${sa.average >= 10 ? '#0f766e' : '#be123c'};">${sa.average.toFixed(2)} / 20</td>
        <td style="padding: 10px; font-size: 12px; color: #334155;">${appreciation}</td>
      </tr>
    `;
  }).join("");

  const globalAvgColor = stats.globalAverage >= 14 ? "#0f766e" : stats.globalAverage >= 10 ? "#0284c7" : "#be123c";

  // QR Code vector drawing (subtle SVG)
  const qrSvg = `
    <svg width="80" height="80" viewBox="0 0 29 29" fill="none" xmlns="http://www.w3.org/2000/svg" style="background: #ffffff; padding: 4px; border: 1px solid #e2e8f0; border-radius: 6px;">
      <path d="M0 0h9v9H0V0zm1 1v7h7V1H1zm11 0h5v2h-2v2h2v4h-5V1zm1 1v2h2V2h-2zm6-1h11v9H19V0zm1 1v7h9V1h-9zm-20 11h9v9H0v-9zm1 1v7h7v-7H1zm11 0h3v4h2v3h-5v-7zm6 0h2v2h3v-2h3v4h-3v3h-2v-3h-3v-4zm-3 5h2v2h-2v-2zm8 0h3v4h-3v-4zm-8 4h3v2h-3v-2zm5 1h3v2h-3v-2zm-12-19h3v3h-3V3zm3 0h2v2h-2V3zm14 0h3v3h-3V3zm3 0h2v2h-2V3z" fill="#0f172a"/>
    </svg>
  `;

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Bulletin Trimestriel - ${stats.student.name}</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; padding: 30px; background: #f8fafc; }
        .bulletin-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 800px; margin: 0 auto; box-shadow: 0 4px 15px rgba(0,0,0,0.05); padding: 40px; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 30px; }
        .school-info { font-size: 14px; }
        .school-title { font-size: 20px; font-weight: 700; color: #0f172a; }
        .bulletin-title { font-size: 24px; font-weight: 800; color: #0f172a; text-align: right; text-transform: uppercase; letter-spacing: 1px; }
        .student-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; background: #f1f5f9; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .info-label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
        .info-value { font-size: 16px; font-weight: 700; color: #0f172a; }
        .grades-table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
        .grades-table th { background: #0f172a; color: #ffffff; padding: 12px 10px; text-align: left; font-size: 13px; font-weight: 600; }
        .summary-box { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 40px; }
        .average-big { font-size: 32px; font-weight: 800; color: ${globalAvgColor}; }
        .footer-signatures { display: grid; grid-template-columns: 2fr 1.5fr 1.2fr; gap: 20px; border-top: 1px solid #e2e8f0; padding-top: 30px; }
        .signature-box { font-size: 13px; }
        .signature-title { font-weight: 700; color: #0f172a; margin-bottom: 10px; }
        .signature-graphic { font-family: 'Georgia', serif; font-style: italic; font-size: 18px; color: #3b82f6; margin-top: 5px; }
        .verification-info { display: flex; align-items: center; gap: 15px; font-size: 11px; color: #64748b; background: #fff; padding: 10px; border-radius: 6px; border: 1px dashed #cbd5e1; }
      </style>
    </head>
    <body>
      <div class="bulletin-card">
        <div class="header">
          <div class="school-info">
            <div class="school-title">${school ? school.name : "Établissement Partenaire"}</div>
            <div>${school ? school.city : "France"}</div>
            <div style="color: #64748b; font-size: 12px; margin-top: 4px;">Code Établissement: UA-973${school ? school.id.split('-')[1] : '88'}</div>
          </div>
          <div>
            <div class="bulletin-title">Bulletin Scolaire</div>
            <div style="text-align: right; color: #64748b; font-weight: 600;">${term}</div>
          </div>
        </div>

        <div class="student-info-grid">
          <div>
            <div class="info-label">Élève</div>
            <div class="info-value">${stats.student.name}</div>
            <div style="color: #475569; font-size: 13px; margin-top: 4px;">Né(e) le ${stats.student.birthDate || '12/04/2008'}</div>
          </div>
          <div>
            <div class="info-label">Classe / Niveau</div>
            <div class="info-value">${studentClass ? studentClass.name : "N/A"}</div>
            <div style="color: #475569; font-size: 13px; margin-top: 4px;">Effectif : ${stats.classSize} élèves</div>
          </div>
        </div>

        <table class="grades-table">
          <thead>
            <tr>
              <th style="border-top-left-radius: 6px; padding-left: 10px;">Matière</th>
              <th style="width: 60px; text-align: center;">Coef.</th>
              <th style="width: 180px;">Évaluations</th>
              <th style="width: 120px; text-align: center;">Moyenne</th>
              <th style="border-top-right-radius: 6px;">Appréciation de l'enseignant</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="summary-box">
          <div>
            <div style="font-size: 13px; font-weight: 600; color: #475569;">RÉSULTATS DE L'ÉLÈVE</div>
            <div style="margin-top: 5px;">Rang dans la classe : <strong>${stats.classRank}<sup>e</sup> / ${stats.classSize}</strong></div>
            <div style="color: #64748b; font-size: 12px;">Décision du conseil : Passage favorable.</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase;">Moyenne Générale Pondérée</div>
            <div class="average-big">${stats.globalAverage.toFixed(2)} <span style="font-size: 16px; font-weight: 500; color: #64748b;">/ 20</span></div>
          </div>
        </div>

        <div class="footer-signatures">
          <div class="verification-info">
            ${qrSvg}
            <div>
              <div style="font-weight: 700; color: #1e293b;">Bulletin Vérifié & Certifié</div>
              <div style="margin-top: 2px;">Scannez pour valider l'authenticité de ce relevé de notes officiel.</div>
              <div style="color: #3b82f6; font-family: monospace; font-size: 9px; margin-top: 4px; word-break: break-all;">HASH: 7a8f9c0e2b3d${stats.student.id}992ef1c</div>
            </div>
          </div>
          
          <div class="signature-box" style="margin-left: 20px;">
            <div class="signature-title">Signature de l'élève</div>
            <div style="border: 1px solid #cbd5e1; height: 60px; border-radius: 6px; padding: 5px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #94a3b8;">
              Signature numérique
            </div>
          </div>

          <div class="signature-box" style="text-align: right;">
            <div class="signature-title">${school ? school.principalName : "Le Chef d'Établissement"}</div>
            <div style="font-size: 11px; color: #64748b; margin-bottom: 5px;">Signé électroniquement</div>
            <div class="signature-graphic">${school ? school.principalName.split(" ").slice(1).join(" ") : "Valette"}</div>
            <div style="font-size: 9px; font-family: monospace; color: #94a3b8; margin-top: 5px;">ID: SIGN-E-77291B</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});

// 9. AI Integration via Google Gemini API
app.post("/api/ai/analyse-student", async (req, res) => {
  const { studentId, term } = req.body;
  if (!studentId) {
    return res.status(400).json({ error: "studentId is required" });
  }

  const stats = calculateStudentStats(studentId, term || "Trimestre 1");
  if (!stats) {
    return res.status(404).json({ error: "Student not found" });
  }

  const studentName = stats.student.name;
  const globalAverage = stats.globalAverage;
  const gradeSummary = stats.subjectAverages.map(sa => `${sa.subjectName}: ${sa.average}/20 (coef ${sa.coefficient})`).join(", ");

  // Prompt construction
  const prompt = `
    En tant qu'intelligence artificielle pédagogique de premier plan pour la plateforme EdTech de prestige "StrongGrade AI", analyse de manière rigoureuse, constructive et hautement professionnelle le dossier scolaire de l'élève suivant.

    Nom de l'élève: ${studentName}
    Moyenne générale pondérée: ${globalAverage}/20
    Classement: ${stats.classRank}e sur ${stats.classSize} élèves.
    Détail des moyennes par matière:
    ${gradeSummary}

    Format requis : Vous devez renvoyer STRICTEMENT un objet JSON valide correspondant exactement au schéma suivant. Ne mettez aucun texte d'introduction ni de conclusion, juste le JSON.
    
    Schéma JSON:
    {
      "riskAssessment": {
        "level": "low" ou "medium" ou "high",
        "explanation": "Une explication détaillée en français du statut de risque de décrochage ou de fragilité de l'élève basée sur ses notes."
      },
      "strengths": ["Force 1", "Force 2", "Force 3"],
      "weaknesses": ["Point d'amélioration 1", "Point d'amélioration 2"],
      "pedagogicalSuggestions": ["Conseil concret 1", "Action corrective 2", "Ressource suggérée 3"],
      "predictedSuccessRate": 85 (Nombre entier entre 0 et 100 représentant le taux de réussite prédit pour l'examen de fin de cycle),
      "suggestedAppreciation": "Une appréciation globale rédigée dans un français soutenu, fluide et encourageant, typique des plus grands lycées d'excellence, prête à être intégrée sur le bulletin officiel."
    }
  `;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text;
      if (text) {
        try {
          const parsed = JSON.parse(text.trim());
          return res.json({ ...parsed, source: "gemini" });
        } catch (jsonErr) {
          console.error("Failed to parse Gemini JSON output, falling back to heuristic:", text);
        }
      }
    } catch (apiErr) {
      console.error("Gemini API call failed:", apiErr);
    }
  }

  // Graceful local heuristic fallback
  // Generate highly realistic educational recommendations heuristically if Gemini is unavailable
  const isBelowAverage = globalAverage < 10;
  const isExcellent = globalAverage >= 16;
  const isGood = globalAverage >= 13 && globalAverage < 16;

  let level: 'low' | 'medium' | 'high' = 'low';
  let explanation = "L'élève présente un excellent profil académique avec une maîtrise solide des concepts abordés ce trimestre.";
  let strengths = ["Excellente régularité", "Raisonnement structuré", "Bon investissement"];
  let weaknesses = ["Peut encore gagner en rapidité", "Prendre davantage confiance à l'oral"];
  let pedagogicalSuggestions = [
    "S'inscrire aux concours scolaires régionaux (Olympiades, etc.) pour stimuler son intérêt.",
    "Proposer des lectures complémentaires approfondies.",
    "Participer au tutorat pour aider d'autres élèves de sa classe."
  ];
  let predictedSuccessRate = 98;
  let suggestedAppreciation = "Un trimestre exceptionnel à tous égards. Lucas fait preuve d'une maturité intellectuelle et d'une rigueur de travail remarquables. Toutes nos félicitations.";

  if (isBelowAverage) {
    level = 'high';
    explanation = "L'élève présente d'importantes lacunes accumulées dans les matières scientifiques fondamentales. Une remédiation immédiate est nécessaire.";
    strengths = ["Volonté de bien faire", "Présence régulière aux cours"];
    weaknesses = ["Graves lacunes méthodologiques", "Fragilité sur les notions de base", "Gestion du stress lors des contrôles"];
    pedagogicalSuggestions = [
      "Mettre en place un plan de soutien individuel hebdomadaire en Mathématiques.",
      "Pratiquer quotidiennement des exercices d'application directe de 15 minutes.",
      "Travailler la gestion du temps avec des examens blancs chronométrés."
    ];
    predictedSuccessRate = 35;
    suggestedAppreciation = "Ensemble très fragile ce trimestre. Les difficultés sont réelles mais l'élève a la capacité de rebondir s'il s'approprie les méthodes de travail. Une reprise rigoureuse des cours est impérative.";
  } else if (globalAverage < 13) {
    level = 'medium';
    explanation = "L'élève se maintient juste à la moyenne. Quelques fragilités subsistent dans l'organisation personnelle et la rigueur d'apprentissage.";
    strengths = ["Compétences de base acquises", "Bonne participation active"];
    weaknesses = ["Manque de précision", "Irrégularité dans l'apprentissage des leçons"];
    pedagogicalSuggestions = [
      "Créer des fiches de synthèse colorées à la fin de chaque chapitre.",
      "Revoir systématiquement les corrections de devoirs pour identifier les erreurs récurrentes.",
      "Améliorer la planification personnelle du travail."
    ];
    predictedSuccessRate = 65;
    suggestedAppreciation = "Résultats globaux passables. Il y a du sérieux mais les résultats manquent encore de constance. En approfondissant davantage les leçons et en soignant la rigueur, les résultats progresseront rapidement.";
  } else if (isGood) {
    level = 'low';
    explanation = "Bon niveau académique global. L'élève travaille bien, fait preuve de régularité et assimile bien les cours.";
    strengths = ["Grande régularité", "Écoute attentive", "Bon esprit de synthèse"];
    weaknesses = ["Timide à l'oral", "Prend peu de risques dans les exercices complexes"];
    pedagogicalSuggestions = [
      "S'entraîner sur des exercices de niveau d'approfondissement supérieur.",
      "Prendre la parole de manière proactive pour structurer ses explications orales.",
      "Partager des méthodes de travail lors des travaux de groupe."
    ];
    predictedSuccessRate = 88;
    suggestedAppreciation = "Un trimestre très satisfaisant. Le travail est sérieux et les acquis sont solides. Continuez sur cette excellente lancée !";
  }

  res.json({
    riskAssessment: { level, explanation },
    strengths,
    weaknesses,
    pedagogicalSuggestions,
    predictedSuccessRate,
    suggestedAppreciation,
    source: "local-heuristic"
  });
});

// Teacher AI Assistant Endpoint
app.post("/api/ai/teacher-assistant", async (req, res) => {
  const { prompt, context } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const systemInstruction = `
    Tu es un assistant IA exclusif pour les enseignants de la plateforme EdTech premium "StrongGrade AI".
    Ton rôle est de faire gagner un temps précieux aux professeurs en rédigeant des plans de cours parfaits, des listes d'exercices différenciés, des questionnaires, des appréciations de bulletins personnalisées ou des modèles d'e-mails professionnels aux parents.
    Réponds toujours en français dans un ton extrêmement professionnel, poli, clair et formel. Structure tes réponses avec du Markdown propre et soigné.
  `;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Contexte additionnel s'il y en a : ${JSON.stringify(context || {})}. Recommandation de l'enseignant : ${prompt}`,
        config: {
          systemInstruction,
        },
      });

      const text = response.text;
      if (text) {
        return res.json({ response: text, source: "gemini" });
      }
    } catch (apiErr) {
      console.error("Gemini AI teacher assistant failed:", apiErr);
    }
  }

  // Graceful heuristic fallback responses for standard educational prompts
  let mockResp = `### Assistant IA - StrongGrade AI (Mode Local)

Ici l'assistant local intelligent. J'ai généré ce plan d'action adapté à votre demande :

#### 📝 Proposition Pédagogique :
1. **Évaluation diagnostique** : Commencer par un quiz rapide de 5 minutes pour tester l'assimilation du dernier cours.
2. **Phase d'assimilation** : Proposer un cas d'usage pratique (étude de cas) pour connecter le concept à une utilité concrète.
3. **Exercices différenciés** :
   - *Groupe Standard* : Exercices d'application directe (formule et logique).
   - *Groupe Approfondissement* : Problème ouvert avec étapes de résolution complexes.
4. **Conclusion active** : Demander à un élève de résumer la règle principale au tableau.

*Remarque : Configurez la clé d'API GEMINI_API_KEY dans votre espace secrets pour activer la personnalisation totale en temps réel par notre grand modèle d'intelligence artificielle.*`;

  if (prompt.toLowerCase().includes("bulletin") || prompt.toLowerCase().includes("appréciation")) {
    mockResp = `### Modèles d'Appréciations Scolaires Prêtes à l'Emploi
Généré localement pour votre matière :

1. **Profil Excellent (16-20/20)** :
   > "Trimestre remarquable. L'élève démontre un vif intérêt pour la matière, les notions sont maîtrisées avec finesse et rigueur. Un travail d'une grande régularité, félicitations."

2. **Profil Satisfaisant (12-15.9/20)** :
   > "Bilan trimestriel satisfaisant. Les acquis sont bien intégrés grâce à une attention soutenue en classe. Des progrès réguliers qui récompensent des efforts réels."

3. **Profil Fragile (8-11.9/20)** :
   > "Résultats globalement modestes ce trimestre. L'élève fait preuve de bonne volonté, mais manque encore d'organisation personnelle. Un apprentissage plus régulier est attendu pour progresser."`;
  } else if (prompt.toLowerCase().includes("parent") || prompt.toLowerCase().includes("email")) {
    mockResp = `### Modèle d'E-mail aux Parents d'Élèves
Rédigé dans un style bienveillant et institutionnel :

**Objet :** Suivi pédagogique de votre enfant - Point d'étape [Nom de l'école]

Madame, Monsieur,

Je me permets de vous contacter ce jour dans le cadre du suivi pédagogique de votre enfant, afin de vous informer de son investissement ce trimestre. 

Nous constatons une légère baisse d'attention lors des dernières sessions, ce qui influe sur ses résultats de devoirs surveillés. Votre enfant est tout à fait capable de surmonter ces fragilités avec un encadrement régulier des leçons à la maison.

Je reste à votre entière disposition pour convenir d'un rendez-vous si vous le souhaitez afin de mettre en place un plan de soutien adapté.

Je vous prie de recevoir, Madame, Monsieur, l'expression de mes salutations distinguées.

*[Votre Nom / Signature]*`;
  }

  res.json({ response: mockResp, source: "local-heuristic" });
});

// Serve Vite dev server or static build files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 StrongGrade AI Express Server running on http://localhost:${PORT}`);
  });
}

startServer();
