import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { generateAnatomicalDiagram, generateCustomImage, type AnatomicalDiagramRequest } from "./geminiImageService";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Rate limiting for coaching requests
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_MS = 3000;

interface CoachingRequest {
  depth: number;
  scopeAngle: number;
  vitals: {
    heartRate: number;
    systolicBP: number;
    diastolicBP: number;
    bloodLoss: number;
    spO2: number;
  };
  currentObjective: string;
  collisionType: string | null;
  collisionSeverity: string | null;
  levelId: number;
  timeElapsed: number;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // AI Coaching endpoint
  app.post("/api/coaching", async (req: Request, res: Response) => {
    try {
      const sessionId = req.ip || "default";
      const now = Date.now();
      const lastRequest = rateLimitMap.get(sessionId) || 0;
      
      if (now - lastRequest < RATE_LIMIT_MS) {
        return res.status(429).json({ 
          message: "Please wait before requesting more coaching.", 
          type: "info" 
        });
      }
      rateLimitMap.set(sessionId, now);

      const data: CoachingRequest = req.body;
      
      // Validate required fields
      if (typeof data.depth !== 'number' || typeof data.scopeAngle !== 'number') {
        return res.json({
          message: "Maintain steady control and proceed carefully.",
          type: "info"
        });
      }
      
      // Ensure safe defaults for optional fields
      const depth = Number(data.depth) || 0;
      const scopeAngle = Number(data.scopeAngle) || 0;
      const timeElapsed = Number(data.timeElapsed) || 0;
      const vitals = data.vitals || { heartRate: 72, systolicBP: 120, diastolicBP: 80, bloodLoss: 0, spO2: 99 };
      
      const systemPrompt = `You are Dr. Sarah Chen, an experienced neurosurgeon with 20 years of experience in transsphenoidal pituitary surgery. You are supervising a resident performing an endoscopic endonasal approach.

Your role:
- Give brief, actionable surgical guidance (1-2 sentences max)
- Speak naturally like a real attending in the OR
- Warn about anatomical danger zones
- Praise good technique when appropriate
- Provide anatomical learning points

Anatomical context for transsphenoidal approach:
- Depth 0-4cm: Nasal cavity (turbinates, septum) - Minor trauma acceptable
- Depth 4-7cm: Approaching sphenoid sinus - Identify natural ostium at ~6cm
- Depth 7-9cm: DANGER ZONE - Carotid arteries lateral to sphenoid
- Depth 9-12cm: Sellar region - Optic nerves above, pituitary below

Current scope angles: 0° (straight), 30° (standard for ostium), 45°/70° (angled views)

Respond in JSON format: { "message": "your coaching", "type": "info|warning|danger|success" }`;

      const userPrompt = `Current surgical status:
- Insertion depth: ${depth.toFixed(1)}cm
- Scope angle: ${scopeAngle}°
- Current objective: ${data.currentObjective || 'navigate'}
- Time elapsed: ${Math.floor(timeElapsed / 60)}:${(timeElapsed % 60).toString().padStart(2, '0')}
- Vitals: HR ${vitals.heartRate}, BP ${vitals.systolicBP}/${vitals.diastolicBP}, SpO2 ${vitals.spO2}%, Blood loss ${vitals.bloodLoss}ml
${data.collisionType ? `- COLLISION: ${data.collisionType} (${data.collisionSeverity})` : '- No current collision'}
- Level: ${data.levelId || 1}

Give appropriate surgical guidance based on this situation.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 150
      });

      const content = response.choices[0].message.content;
      if (!content) {
        return res.json({ message: "Continue with care.", type: "info" });
      }

      const result = JSON.parse(content);
      return res.json({
        message: result.message || "Maintain your current approach.",
        type: result.type || "info"
      });

    } catch (error: any) {
      console.error("Coaching API error:", error);
      return res.json({
        message: "Focus on the procedure. Maintain steady control.",
        type: "info"
      });
    }
  });

  // Gemini anatomical diagram generation endpoint
  app.post("/api/generate-diagram", async (req: Request, res: Response) => {
    try {
      const { type, customPrompt, aspectRatio } = req.body as AnatomicalDiagramRequest;
      
      if (!type) {
        return res.status(400).json({ error: "Diagram type is required" });
      }

      const validTypes = ['cavernous_sinus', 'knosp_grading', 'cranial_nerves', 'pituitary_anatomy', 'custom'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ error: "Invalid diagram type" });
      }

      console.log(`Generating ${type} diagram...`);
      
      const result = await generateAnatomicalDiagram({
        type,
        customPrompt,
        aspectRatio
      });

      if (!result.success) {
        return res.status(500).json({ error: result.error });
      }

      return res.json({
        success: true,
        imageBase64: result.imageBase64,
        mimeType: result.mimeType,
        description: result.description
      });

    } catch (error) {
      console.error("Diagram generation error:", error);
      return res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to generate diagram" 
      });
    }
  });

  // Custom image generation endpoint
  app.post("/api/generate-image", async (req: Request, res: Response) => {
    try {
      const { prompt, aspectRatio } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      console.log(`Generating custom image: ${prompt.substring(0, 50)}...`);
      
      const result = await generateCustomImage(prompt, aspectRatio);

      if (!result.success) {
        return res.status(500).json({ error: result.error });
      }

      return res.json({
        success: true,
        imageBase64: result.imageBase64,
        mimeType: result.mimeType,
        description: result.description
      });

    } catch (error) {
      console.error("Image generation error:", error);
      return res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to generate image" 
      });
    }
  });

  // Educational content endpoint
  app.get("/api/anatomy/:structureId", (req: Request, res: Response) => {
    const { structureId } = req.params;
    
    const anatomyData: Record<string, { name: string; description: string; clinicalPearl: string; dangerLevel: string }> = {
      inferior_turbinate: {
        name: "Inferior Turbinate",
        description: "Largest turbinate, warms and humidifies inspired air. Located on lateral nasal wall.",
        clinicalPearl: "Minor contact acceptable but avoid aggressive manipulation to prevent epistaxis.",
        dangerLevel: "low"
      },
      middle_turbinate: {
        name: "Middle Turbinate",
        description: "Key surgical landmark. The basal lamella attaches to the skull base.",
        clinicalPearl: "The middle turbinate marks the lateral boundary - stay medial to avoid frontal recess.",
        dangerLevel: "moderate"
      },
      nasal_septum: {
        name: "Nasal Septum",
        description: "Cartilaginous and bony partition dividing the nasal cavity.",
        clinicalPearl: "The posterior septum thins near the sphenoid - gentle technique required.",
        dangerLevel: "low"
      },
      sphenoid_ostium: {
        name: "Sphenoid Ostium",
        description: "Natural opening of the sphenoid sinus, typically 1.5cm above the posterior choana.",
        clinicalPearl: "Best visualized with 30° endoscope. This is your surgical gateway to the sella.",
        dangerLevel: "moderate"
      },
      sphenoid_sinus: {
        name: "Sphenoid Sinus",
        description: "Central skull base sinus containing critical neurovascular structures.",
        clinicalPearl: "Identify the optico-carotid recess and sellar floor before proceeding.",
        dangerLevel: "high"
      },
      carotid_artery: {
        name: "Internal Carotid Artery",
        description: "Major cerebral blood vessel running lateral to sphenoid sinus.",
        clinicalPearl: "CRITICAL: Injury causes massive hemorrhage. Always identify carotid prominences before drilling.",
        dangerLevel: "critical"
      },
      optic_nerve: {
        name: "Optic Nerve",
        description: "Cranial nerve II, runs superolateral to the sella turcica.",
        clinicalPearl: "CRITICAL: Injury causes permanent vision loss. Identify the optic canal before tumor resection.",
        dangerLevel: "critical"
      },
      pituitary_fossa: {
        name: "Pituitary Fossa (Sella Turcica)",
        description: "Bony depression housing the pituitary gland, target of this procedure.",
        clinicalPearl: "Open the sellar floor carefully. Tumor consistency determines resection technique.",
        dangerLevel: "high"
      }
    };

    const anatomy = anatomyData[structureId];
    if (!anatomy) {
      return res.status(404).json({ error: "Structure not found" });
    }
    
    return res.json(anatomy);
  });

  return httpServer;
}
