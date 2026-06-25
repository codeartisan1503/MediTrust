import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Create the Express app
const app = express();
const PORT = 3000;

// Middleware for parsing JSON requests
app.use(express.json());

// In-memory simulated outbox logs for email notifications (persisted on server for active session)
const emailOutbox: Array<{
  id: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  type: "confirmation" | "reminder" | "cancellation" | "prescription";
  patientName: string;
}> = [
  {
    id: "mail-001",
    to: "harshitac659@gmail.com",
    subject: "Appointment Confirmed: Dr. Sarah Jenkins",
    body: "Dear Jane Doe,\n\nYour appointment with Dr. Sarah Jenkins has been scheduled for 2026-06-10 at 10:30 AM in the Cardiology clinic at MediTrust Central Medical Center.\n\nPlease arrive 15 minutes before your scheduled slot. If you need to reschedule or cancel, please access your MediTrust Patient Portal.\n\nWarm regards,\nMediTrust Clinical Operations Division",
    timestamp: new Date(Date.now() - 3600000 * 24 * 14).toISOString(),
    type: "confirmation",
    patientName: "Jane Doe"
  }
];

// Initialize Gemini SDK with telemetry header
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Secure GoogleGenAI Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI:", err);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not set. AI Assistant will run in simulated diagnostics fallback mode.");
}

// 1. Health check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV || "development", hasAiKey: !!apiKey });
});

// 2. AI Doctor Assistant symptom analyzer API
app.post("/api/ai-assistant", async (req, res) => {
  const { symptoms, patientAge, patientGender } = req.body;

  if (!symptoms || symptoms.trim() === "") {
    return res.status(400).json({ error: "Symptoms description is required" });
  }

  const prompt = `Analyze the following symptoms for a ${patientAge || '34'}-year-old ${patientGender || 'female'} patient:
Symptoms: "${symptoms}"

Provide a diagnostic support response in JSON format. The response MUST adhere strictly to this schema:
{
  "possibleConditions": [
    { "name": "Condition Name", "explanation": "Brief non-alarmist medical overview", "likelihood": "High" | "Medium" | "Low" }
  ],
  "specialistRecommendation": "e.g., Cardiologist, Neurologist, Orthopedist, etc. based on symptoms",
  "suggestedQuestions": [
    "Question to ask their doctor"
  ],
  "selfCareAdvice": [
    "Safe, comfort-focused advice"
  ]
}

Ensure the response contains no other text or wrapper other than clean valid JSON. Do not write any markdown codeblock fences.`;

  // Fallback diagnostic data in case Gemini key is missing or there is a model error
  const fallbackConditions = [
    {
      name: "Common Respiratory Sensation",
      explanation: "A mild immune or physiological reaction often triggered by environmental changes, minor viral contact, or seasonal dust particles.",
      likelihood: "High"
    },
    {
      name: "Generalized Physical Fatigue",
      explanation: "Mild metabolic exhaust typically arising from sleep pattern changes, minor dehydration, or transient blood pressure adjustments.",
      likelihood: "Medium"
    }
  ];

  const fallbackResponse = {
    possibleConditions: fallbackConditions,
    specialistRecommendation: "General Practitioner / Primary Care",
    suggestedQuestions: [
      "Could these symptoms be related to allergies or recent seasonal changes?",
      "Are there simple lifestyle changes or dietary hydration schedules I should prioritize?",
      "When would a physical laboratory blood scan be recommended for these symptoms?"
    ],
    selfCareAdvice: [
      "Ensure robust hydration with electrolyte balance.",
      "Get 7-8 hours of sound sleep and avoid intensive physical strains for the next 24-48 hours.",
      "Track when these symptoms occur and keep a clean diary of dietary or environmental triggers."
    ],
    notice: "Running in Smart Simulation mode. Configure your GEMINI_API_KEY in Settings > Secrets for customized live AI Diagnostics."
  };

  if (!ai) {
    // Return high-fidelity fallback when API key is not present
    return res.json({
      ...fallbackResponse,
      aiNotice: "We've updated your app's Gemini API calls to run secure full-stack queries. Your API key can be found in the Settings > Secrets panel."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional, compassionate medical advisory assistant. Your role is to provide patient-facing symptom support, suggesting potential conditions in a clear, highly objective, and non-alarmist manner. Always recommend matching specialties (e.g. Cardiologist, Neurologist, Orthopedist, Pediatrician) and advise checking in with real medical professionals.",
        temperature: 0.2
      }
    });

    const text = response.text;
    if (text) {
      try {
        const cleanedJson = text.trim().replace(/^```json/, "").replace(/```$/, "").trim();
        const parsedData = JSON.parse(cleanedJson);
        return res.json(parsedData);
      } catch (parseErr) {
        console.error("Failed to parse Gemini JSON:", text, parseErr);
        return res.json(fallbackResponse);
      }
    } else {
      return res.json(fallbackResponse);
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.json({
      ...fallbackResponse,
      apiError: error?.message || "Internal Model Error",
      aiNotice: "We've updated your app's Gemini API calls to run secure full-stack queries. Your API key can be found in the Settings > Secrets panel."
    });
  }
});

// 3. Simulated Transactional Email API - Outbox Logger
app.get("/api/notifications", (req, res) => {
  res.json({ outbox: emailOutbox });
});

app.post("/api/notifications/send", (req, res) => {
  const { to, subject, body, type, patientName } = req.body;

  if (!to || !subject || !body) {
    return res.status(400).json({ error: "Recipient email, subject, and body are required." });
  }

  const newMail = {
    id: `mail-${Math.floor(100000 + Math.random() * 900000)}`,
    to,
    subject,
    body,
    timestamp: new Date().toISOString(),
    type: type || "confirmation",
    patientName: patientName || "Valued Patient"
  };

  emailOutbox.unshift(newMail);
  console.log(`[Email Dispatched] To: ${to} | Subject: ${subject}`);
  res.json({ success: true, email: newMail });
});

// Start server function
async function startServer() {
  // Vite dev server mounting in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Production static files server mounted.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
