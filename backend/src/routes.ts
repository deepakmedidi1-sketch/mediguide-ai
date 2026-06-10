import { Router, Request, Response } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { checkEmergency } from './safety.js';
import { analyzeSymptoms, analyzeMedicalImage, analyzeMedicalReport } from './gemini.js';

const router = Router();

// Configure multer for in-memory storage. Files are processed on the fly and never stored on disk.
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * Route: POST /api/chat
 * Handles text symptom conversations and health-related questions.
 */
router.post('/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { query, history } = req.body;

    if (!query || typeof query !== 'string') {
      res.status(400).json({ error: "Missing query parameter." });
      return;
    }

    // 1. Core Safety Layer: Run emergency keyword scanner first.
    const emergencyAssessment = checkEmergency(query);
    if (emergencyAssessment) {
      console.log(`[Safety Override] Emergency detected for query: "${query.substring(0, 30)}..."`);
      res.json(emergencyAssessment);
      return;
    }

    // 2. Chat history mapping
    const chatHistory = Array.isArray(history) ? history : [];

    // 3. Request Gemini analysis
    const assessment = await analyzeSymptoms(query, chatHistory);
    res.json(assessment);
  } catch (error: any) {
    console.error("Error in /api/chat endpoint:", error);
    res.status(500).json({ error: "Internal server error during chat analysis." });
  }
});

/**
 * Route: POST /api/analyze-report
 * Accepts PDF or image medical reports, extracts content, and summarizes findings.
 */
router.post('/analyze-report', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    const file = req.file;
    const { userNotes = "" } = req.body;

    if (!file) {
      res.status(400).json({ error: "No file uploaded." });
      return;
    }

    let reportText = "";

    // Check if the uploaded file is a PDF
    if (file.mimetype === 'application/pdf') {
      try {
        const parsedPdf = await pdfParse(file.buffer);
        reportText = parsedPdf.text;
        if (!reportText || reportText.trim().length === 0) {
          reportText = "No readable text found in PDF. The document may be scanned or empty.";
        }
      } catch (pdfError) {
        console.error("PDF parsing failed:", pdfError);
        res.status(400).json({ error: "Failed to parse PDF file. Ensure it is a valid PDF." });
        return;
      }
    } else if (file.mimetype.startsWith('image/')) {
      // If it's a prescription/report image, we analyze it as a report using Gemini Vision
      const assessment = await analyzeMedicalImage(file.buffer, file.mimetype, `This is a medical report/prescription image. User notes: "${userNotes}". Please extract all legible text, summarize the medical findings, explain any abnormal values, and provide educational context.`);
      res.json(assessment);
      return;
    } else {
      res.status(400).json({ error: "Unsupported file type. Please upload a PDF or an image." });
      return;
    }

    // Run emergency check on extracted text or notes just in case
    const emergencyTextCheck = checkEmergency(reportText + " " + userNotes);
    if (emergencyTextCheck) {
      res.json(emergencyTextCheck);
      return;
    }

    // Analyze report text with Gemini 2.5 Pro
    const assessment = await analyzeMedicalReport(reportText, userNotes);
    res.json(assessment);
  } catch (error) {
    console.error("Error in /api/analyze-report endpoint:", error);
    res.status(500).json({ error: "Internal server error during report analysis." });
  }
});

/**
 * Route: POST /api/analyze-image
 * Accepts visual symptoms (rash, eye conditions, etc.) and analyzes them.
 */
router.post('/analyze-image', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    const file = req.file;
    const { description = "" } = req.body;

    if (!file) {
      res.status(400).json({ error: "No image file uploaded." });
      return;
    }

    if (!file.mimetype.startsWith('image/')) {
      res.status(400).json({ error: "Uploaded file is not a valid image." });
      return;
    }

    // Run emergency check on user description first
    const emergencyTextCheck = checkEmergency(description);
    if (emergencyTextCheck) {
      res.json(emergencyTextCheck);
      return;
    }

    // Analyze using Gemini Vision
    const assessment = await analyzeMedicalImage(file.buffer, file.mimetype, description);
    res.json(assessment);
  } catch (error) {
    console.error("Error in /api/analyze-image endpoint:", error);
    res.status(500).json({ error: "Internal server error during image analysis." });
  }
});

export default router;
