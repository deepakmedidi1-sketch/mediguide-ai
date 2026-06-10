export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  hasFile?: boolean;
  fileName?: string;
  fileType?: 'pdf' | 'image';
  assessment?: Assessment;
}

export interface Assessment {
  isEmergency: boolean;
  emergencyReason?: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Emergency';
  confidenceScore: number;
  reasoning: string;
  recommendedActions: string[];
  followUpQuestions?: string[];
  educationalExplanation: string;
  safetyNote: string;
}
