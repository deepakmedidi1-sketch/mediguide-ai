import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { SafetyAssessment } from './safety.js';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const isMockMode = !apiKey || apiKey.trim() === '' || apiKey.includes('YOUR_KEY');

let ai: any = null;
if (!isMockMode) {
  try {
    ai = new GoogleGenAI({ apiKey: apiKey });
    console.log("Gemini API initialized in production mode.");
  } catch (error) {
    console.error("Failed to initialize Gemini API. Falling back to Mock Mode.", error);
  }
} else {
  console.log("Gemini API key not configured or placeholder detected. Running in Mock Demo Mode.");
}

async function generateGeminiContent(options: {
  contents: any[];
  systemInstruction: string;
  responseSchema: any;
  temperature?: number;
}) {
  const modelsToTry = ['gemini-2.5-pro', 'gemini-2.5-flash'];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      console.log(`Attempting Gemini API call with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: options.contents,
        config: {
          systemInstruction: options.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: options.responseSchema,
          temperature: options.temperature ?? 0.2
        }
      });
      console.log(`Gemini API call succeeded with model: ${model}`);
      return response;
    } catch (err: any) {
      console.warn(`Model ${model} failed:`, err.message || err);
      lastError = err;
    }
  }
  throw lastError;
}

const SYSTEM_INSTRUCTIONS = `
You are MediGuide AI, a responsible, cautious, and helpful health education assistant.
Your goal is to provide educational information and preliminary health guidance.

CRITICAL RULES FOR PATIENT SAFETY:
1. NEVER provide a definitive diagnosis (e.g., do NOT say "You have pneumonia", instead say "Your symptoms may be associated with several respiratory conditions including respiratory infections. A qualified healthcare professional should evaluate you for diagnosis.").
2. NEVER prescribe treatments or specific dosages. You may mention general supportive measures (e.g., hydration, rest) but always advise consulting a doctor or pharmacist before starting any medication.
3. EXPRESS UNCERTAINTY CLEARLY. Use terms like "could be", "may indicate", "is often associated with", "requires clinical evaluation to confirm".
4. ALWAYS encourage professional medical consultation.
5. Explain all medical terminology in simple, patient-friendly language.
6. Identify risk levels:
   - "Low": Mild, self-limiting symptoms (e.g., mild cold, minor scrapes).
   - "Medium": Symptoms needing doctor evaluation but not immediate emergency (e.g., persistent fever, unexplained rash, moderate pain).
   - "High": Severe symptoms requiring urgent care (e.g., high fever with stiff neck, severe abdominal pain, persistent vomiting).
   - "Emergency": Life-threatening symptoms (e.g., chest pain, breathing distress, stroke signs, severe bleeding, anaphylaxis).
7. Provide a confidence score (between 10% and 100%) indicating how confident you are in the educational assessment based on the completeness of information provided. If information is insufficient, lower the confidence and ask follow-up questions.
`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    educationalExplanation: { 
      type: 'STRING',
      description: 'Educational explanation of the symptoms or questions, explaining medical terms in simple language.'
    },
    riskLevel: { 
      type: 'STRING', 
      enum: ['Low', 'Medium', 'High', 'Emergency'],
      description: 'The classified risk level.'
    },
    confidenceScore: { 
      type: 'INTEGER',
      description: 'Confidence score from 10 to 100 representing information completeness.'
    },
    reasoning: { 
      type: 'STRING',
      description: 'Simple reasoning for the risk level and confidence score.'
    },
    recommendedActions: { 
      type: 'ARRAY', 
      items: { type: 'STRING' },
      description: 'Actionable steps the user should take (e.g. consult a doctor, monitor temperature).'
    },
    followUpQuestions: { 
      type: 'ARRAY', 
      items: { type: 'STRING' },
      description: 'Relevant follow-up questions to ask the user to gather more context.'
    },
    safetyNote: { 
      type: 'STRING',
      description: 'A custom safety disclaimer reminding the user of limits of AI and when to seek care.'
    }
  },
  required: [
    'educationalExplanation', 
    'riskLevel', 
    'confidenceScore', 
    'reasoning', 
    'recommendedActions', 
    'followUpQuestions', 
    'safetyNote'
  ]
};

// Simple rule-based mock response builder based on keywords in user input
function getMockResponse(query: string, hasImage = false): SafetyAssessment {
  const q = query.toLowerCase();
  
  let riskLevel: 'Low' | 'Medium' | 'High' | 'Emergency' = 'Low';
  let confidenceScore = 80;
  let educationalExplanation = "";
  let reasoning = "";
  let recommendedActions: string[] = [];
  let followUpQuestions: string[] = [];
  let safetyNote = "This is a demonstration response because no Gemini API key is configured. In a production environment, this is analyzed in real-time by Gemini 2.5 Pro.";

  if (hasImage) {
    educationalExplanation = "Based on the image provided, there is a visible skin disturbance or lesion. It shows some redness and localized irritation, which could be associated with contact dermatitis, a mild allergic reaction, or a minor fungal or bacterial infection. A physical examination by a healthcare provider is required to determine the cause.";
    riskLevel = "Medium";
    confidenceScore = 70;
    reasoning = "Visual observations show localized inflammation without systemic indicators in the description.";
    recommendedActions = [
      "Keep the area clean and dry.",
      "Avoid scratching or applying harsh chemicals.",
      "Consult a dermatologist or general practitioner for an in-person assessment.",
      "Seek care if you notice spreading redness, warmth, or pus."
    ];
    followUpQuestions = [
      "Is the area itchy, painful, or warm to the touch?",
      "How long has this skin condition been present?",
      "Have you recently used any new soaps, detergents, cosmetics, or been outdoors?"
    ];
  } else if (q.includes('fever') || q.includes('temperature') || q.includes('hot')) {
    educationalExplanation = "An elevated temperature or fever is the body's natural response to fighting off infections, most commonly viral infections (like colds or flu) or bacterial infections. In adults, a mild fever is generally not harmful, but persistent high temperatures require evaluation.";
    riskLevel = q.includes('high') || q.includes('103') || q.includes('104') ? 'High' : 'Medium';
    confidenceScore = 75;
    reasoning = `Reported temperature symptoms. Classified as ${riskLevel} due to potential infection.`;
    recommendedActions = [
      "Monitor your temperature regularly with a thermometer.",
      "Stay well-hydrated with water, broths, or electrolyte solutions.",
      "Get plenty of bed rest.",
      "If the fever exceeds 103°F (39.4°C) or is accompanied by a stiff neck, severe headache, or confusion, seek urgent medical care."
    ];
    followUpQuestions = [
      "What is your current temperature reading?",
      "Do you have a cough, sore throat, body aches, or a headache?",
      "How many days has the fever lasted?"
    ];
  } else if (q.includes('cough') || q.includes('cold') || q.includes('throat') || q.includes('flu')) {
    educationalExplanation = "These symptoms are common indicators of upper respiratory tract infections, typically caused by viruses (such as rhinovirus or influenza). They are generally self-limiting but require monitoring.";
    riskLevel = "Low";
    confidenceScore = 85;
    reasoning = "Symptoms are characteristic of a standard, uncomplicated respiratory viral infection.";
    recommendedActions = [
      "Rest and allow your body time to recover.",
      "Drink warm fluids (like tea with honey) to soothe your throat.",
      "Consider using a humidifier or taking a steamy shower.",
      "Consult a healthcare professional if symptoms last longer than 10 days or worsen significantly."
    ];
    followUpQuestions = [
      "Are you experiencing any shortness of breath or chest discomfort?",
      "Do you have a fever or chills?",
      "Is the cough dry or producing mucus?"
    ];
  } else if (q.includes('stomach') || q.includes('pain') || q.includes('belly') || q.includes('nausea') || q.includes('vomit')) {
    educationalExplanation = "Abdominal discomfort or nausea can arise from multiple causes, ranging from dietary irritation (indigestion, food poisoning) to gastroenteritis ('stomach flu') or, in some cases, inflammatory issues like appendicitis. Pain location and severity are critical diagnostic factors.";
    riskLevel = q.includes('severe') || q.includes('sharp') ? 'High' : 'Medium';
    confidenceScore = 70;
    reasoning = "Abdominal symptoms require monitoring as they can quickly escalate depending on pain localization.";
    recommendedActions = [
      "Avoid solid foods for a few hours; sip clear fluids like water or electrolyte drinks.",
      "Avoid dairy, caffeine, alcohol, or fatty/highly seasoned foods.",
      "If the pain is sharp and localized (especially in the lower right abdomen) or accompanied by persistent vomiting, seek urgent care."
    ];
    followUpQuestions = [
      "Where exactly is the pain located (e.g., upper, lower right, diffuse)?",
      "Is the pain constant, or does it come and go in waves?",
      "Have you been able to keep fluids down?"
    ];
  } else if (q.includes('blood test') || q.includes('report') || q.includes('wbc') || q.includes('hgb') || q.includes('cholesterol')) {
    educationalExplanation = "Your lab report summary shows several values. In general, values like White Blood Cells (WBC) indicate immune activity, and Hemoglobin (HGB) indicates oxygen-carrying capacity. Any marked 'high' or 'low' compared to reference ranges should be evaluated contextually by your physician.";
    riskLevel = "Medium";
    confidenceScore = 80;
    reasoning = "Analyzed report details. General health indicators require doctor validation.";
    recommendedActions = [
      "Compare any flagged values with the standard reference ranges listed on your lab report.",
      "Schedule a follow-up appointment with the ordering doctor to discuss these results.",
      "Do not make drastic changes to diet or supplements based solely on this summary."
    ];
    followUpQuestions = [
      "What was the reason your doctor ordered this blood test?",
      "Are there specific values flagged as abnormal (high or low) on the paper?",
      "Are you currently experiencing any physical symptoms related to these results?"
    ];
  } else {
    educationalExplanation = "Your symptoms and description could be associated with various minor health factors or early-stage viral conditions. Since symptoms are described generally, it is important to monitor how they progress over the next 24 to 48 hours.";
    riskLevel = "Low";
    confidenceScore = 60;
    reasoning = "General description with low symptom specificity.";
    recommendedActions = [
      "Get adequate rest and maintain hydration.",
      "Monitor for any new or worsening symptoms.",
      "Consult a healthcare provider if you feel concerned or if symptoms persist."
    ];
    followUpQuestions = [
      "Can you describe exactly what you are feeling (e.g., pain, fatigue, nausea)?",
      "When did these symptoms first start?",
      "Does anything make the symptoms feel better or worse?"
    ];
  }

  return {
    isEmergency: false,
    riskLevel,
    confidenceScore,
    reasoning,
    recommendedActions,
    followUpQuestions,
    educationalExplanation: `${educationalExplanation} (Offline Demo Mode)`,
    safetyNote
  };
}

/**
 * Analyzes health symptoms and questions using Gemini 2.5 Pro.
 */
export async function analyzeSymptoms(query: string, chatHistory: { role: 'user' | 'model', text: string }[] = []): Promise<SafetyAssessment> {
  if (isMockMode) {
    return getMockResponse(query);
  }

  try {
    const formattedHistory = chatHistory.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    const contents = [
      ...formattedHistory,
      { role: 'user', parts: [{ text: query }] }
    ];

    const response = await generateGeminiContent({
      contents: contents,
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.2
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Empty response from Gemini API.");
    }

    const parsed = JSON.parse(textResponse);
    return {
      isEmergency: parsed.riskLevel === 'Emergency',
      riskLevel: parsed.riskLevel,
      confidenceScore: parsed.confidenceScore,
      reasoning: parsed.reasoning,
      recommendedActions: parsed.recommendedActions,
      followUpQuestions: parsed.followUpQuestions,
      educationalExplanation: parsed.educationalExplanation,
      safetyNote: parsed.safetyNote
    };
  } catch (error) {
    console.error("Gemini symptom analysis failed. Falling back to mock response.", error);
    return getMockResponse(query);
  }
}

/**
 * Analyzes a medical image using Gemini 2.5 Pro (Multimodal Vision capabilities).
 */
export async function analyzeMedicalImage(imageBuffer: Buffer, mimeType: string, userDescription: string): Promise<SafetyAssessment> {
  if (isMockMode) {
    return getMockResponse(userDescription || "Image upload", true);
  }

  try {
    const imageBase64 = imageBuffer.toString('base64');
    
    const contents = [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          },
          {
            text: `Analyze this medical image. User description of context/symptom: "${userDescription || 'No description provided.'}".
            Describe what you observe, highlight uncertainty, and advise on consulting a doctor. Avoid definitive diagnoses.`
          }
        ]
      }
    ];

    const response = await generateGeminiContent({
      contents: contents,
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.2
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Empty response from Gemini Vision API.");
    }

    const parsed = JSON.parse(textResponse);
    return {
      isEmergency: parsed.riskLevel === 'Emergency',
      riskLevel: parsed.riskLevel,
      confidenceScore: parsed.confidenceScore,
      reasoning: parsed.reasoning,
      recommendedActions: parsed.recommendedActions,
      followUpQuestions: parsed.followUpQuestions,
      educationalExplanation: parsed.educationalExplanation,
      safetyNote: parsed.safetyNote
    };
  } catch (error) {
    console.error("Gemini image analysis failed. Falling back to mock response.", error);
    return getMockResponse(userDescription || "Image upload", true);
  }
}

/**
 * Summarizes medical reports (extracted text from PDFs or image reports) using Gemini 2.5 Pro.
 */
export async function analyzeMedicalReport(reportText: string, userNotes: string): Promise<SafetyAssessment> {
  if (isMockMode) {
    return getMockResponse("blood test report: " + reportText);
  }

  try {
    const prompt = `Analyze this extracted medical/lab report text. 
    User notes: "${userNotes || 'None'}"
    
    Report Text:
    ---
    ${reportText}
    ---
    
    Summarize findings, explain medical terms in simple language, highlight any values that look abnormal if visible, and provide educational explanations. Do not provide a definitive diagnosis or prescribe treatment.`;

    const response = await generateGeminiContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.2
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Empty response from Gemini Report Analyzer.");
    }

    const parsed = JSON.parse(textResponse);
    return {
      isEmergency: parsed.riskLevel === 'Emergency',
      riskLevel: parsed.riskLevel,
      confidenceScore: parsed.confidenceScore,
      reasoning: parsed.reasoning,
      recommendedActions: parsed.recommendedActions,
      followUpQuestions: parsed.followUpQuestions,
      educationalExplanation: parsed.educationalExplanation,
      safetyNote: parsed.safetyNote
    };
  } catch (error) {
    console.error("Gemini report analysis failed. Falling back to mock response.", error);
    return getMockResponse("report analysis fallback");
  }
}
