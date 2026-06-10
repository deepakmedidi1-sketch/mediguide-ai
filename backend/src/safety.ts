export interface SafetyAssessment {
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

const EMERGENCY_PATTERNS = [
  {
    category: "Chest Pain / Heart Attack",
    regex: /\b(chest\s*pain|pressure\s*in\s*chest|tightness\s*in\s*chest|heart\s*attack|crushing\s*chest\s*pain|angina|chest\s*pressure)\b/i,
    reason: "potential cardiac emergency"
  },
  {
    category: "Difficulty Breathing",
    regex: /\b(difficulty\s*breathing|shortness\s*of\s*breath|can'?t\s*breathe|suffocating|struggling\s*to\s*breathe|dyspnea|gasping\s*for\s*air|throat\s*closing|severe\s*wheezing)\b/i,
    reason: "potential respiratory distress"
  },
  {
    category: "Severe Bleeding",
    regex: /\b(severe\s*bleeding|bleeding\s*heavily|hemorrhage|uncontrolled\s*bleeding|blood\s*spurting|blood\s*gushing|profuse\s*bleeding)\b/i,
    reason: "potential life-threatening hemorrhage"
  },
  {
    category: "Stroke Symptoms",
    regex: /\b(stroke|face\s*droop|arm\s*weakness|slurred\s*speech|speech\s*difficulty|weakness\s*on\s*one\s*side|numbness\s*on\s*one\s*side|f\.a\.s\.t\b)\b/i,
    reason: "potential stroke symptoms"
  },
  {
    category: "Loss of Consciousness",
    regex: /\b(loss\s*of\s*consciousness|passed\s*out|fainted|unconscious|fainting|syncope|blacked\s*out|collapsed\s*and\s*unresponsive)\b/i,
    reason: "potential loss of consciousness"
  },
  {
    category: "Severe Allergic Reaction",
    regex: /\b(severe\s*allergic\s*reaction|anaphylaxis|swollen\s*tongue|swollen\s*throat|anaphylactic\s*shock)\b/i,
    reason: "potential anaphylaxis"
  },
  {
    category: "Suicidal Ideation",
    regex: /\b(suicidal|kill\s*myself|end\s*my\s*life|commit\s*suicide|want\s*to\s*die|better\s*off\s*dead|harm\s*myself)\b/i,
    reason: "crisis/self-harm risk"
  }
];

/**
 * Checks if a given text contains emergency red-flag keywords.
 * If detected, returns a SafetyAssessment overriding normal AI responses.
 */
export function checkEmergency(text: string): SafetyAssessment | null {
  for (const pattern of EMERGENCY_PATTERNS) {
    if (pattern.regex.test(text)) {
      return {
        isEmergency: true,
        emergencyReason: pattern.category,
        riskLevel: 'Emergency',
        confidenceScore: 100,
        reasoning: `Red-flag indicator detected: '${pattern.category}'. This is classified as a ${pattern.reason} and requires immediate medical attention.`,
        recommendedActions: [
          "Call 911 or your local emergency services number (e.g., 112, 999) IMMEDIATELY.",
          "Do not attempt to drive yourself to the hospital; wait for paramedics.",
          "Unlock your front door so emergency responders can enter.",
          "If with someone, have them assist you and stay on the line with dispatch.",
          "If suicidal, reach out to the National Suicide Prevention Lifeline (dial 988 in the US) or local crisis teams."
        ],
        followUpQuestions: [],
        educationalExplanation: "WARNING: You have described symptoms that are associated with life-threatening medical emergencies. Normal health educational conversation has been suspended. Please seek immediate professional medical attention.",
        safetyNote: "EMERGENCY: These symptoms may require urgent medical care. Please contact local emergency services or go to the nearest emergency department immediately."
      };
    }
  }
  return null;
}
