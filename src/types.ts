export interface School {
  id: string;
  name: string;
  city: string;
  logoUrl?: string;
  principalName: string;
  type: 'college' | 'lycee' | 'superieur';
}

export interface Class {
  id: string;
  name: string;
  schoolId: string;
  gradeLevel: string; // e.g., 'Terminale S', 'Seconde', '3ème'
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  schoolId: string;
  subjects: string[]; // Subject names or IDs
}

export interface Subject {
  id: string;
  name: string;
  coefficient: number;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  value: number; // Grade out of 20
  coefficient: number;
  term: 'Trimestre 1' | 'Trimestre 2' | 'Trimestre 3';
  description: string; // e.g., 'Contrôle continu', 'Examen final'
  date: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  classId: string;
  schoolId: string;
  avatarUrl?: string;
  status: 'excellent' | 'stable' | 'warning' | 'risk';
  predictedSuccessRate?: number; // percentage
  birthDate?: string;
}

// Full calculated statistics for a student
export interface StudentStats {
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

// AI recommendations interface
export interface AIAnalysis {
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    explanation: string;
  };
  strengths: string[];
  weaknesses: string[];
  pedagogicalSuggestions: string[];
  predictedSuccessRate: number; // 0 to 100
  suggestedAppreciation: string;
}
