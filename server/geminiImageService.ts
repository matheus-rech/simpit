import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export interface AnatomicalDiagramRequest {
  type: 'cavernous_sinus' | 'knosp_grading' | 'cranial_nerves' | 'pituitary_anatomy' | 'custom';
  customPrompt?: string;
  aspectRatio?: '1:1' | '3:4' | '4:3' | '16:9' | '9:16';
}

const ANATOMICAL_PROMPTS: Record<string, string> = {
  cavernous_sinus: `Create a detailed medical diagram of the cavernous sinus anatomy viewed from an endoscopic endonasal transsphenoidal approach. 
Show: Internal Carotid Artery (ICA) in red, Oculomotor nerve (CN III) in yellow at superior wall, 
Trochlear nerve (CN IV) below CN III, Abducens nerve (CN VI) running medially near the ICA, 
and the medial cavernous sinus wall. Label all structures clearly with anatomical terminology. 
Style: Clean medical illustration on white background, professional anatomical diagram quality.`,

  knosp_grading: `Create a detailed medical diagram showing the Knosp classification for pituitary adenoma cavernous sinus invasion.
Show coronal MRI-style view with 5 panels:
- Grade 0: Tumor does not reach medial ICA tangent line (green zone)
- Grade 1: Tumor extends to medial tangent line (green-yellow zone)  
- Grade 2: Tumor between medial and lateral ICA tangent lines (yellow zone)
- Grade 3A: Tumor extends past lateral tangent superiorly (orange zone, GTR 53.8%)
- Grade 3B: Tumor extends past lateral tangent inferiorly (red zone, GTR 40%)
- Grade 4: Tumor encases ICA completely (dark red zone, GTR 8.7%)
Include GTR (Gross Total Resection) rates for each grade. Style: Clean medical illustration, MRI-style grayscale with colored overlay zones.`,

  cranial_nerves: `Create a detailed anatomical diagram of cranial nerves within the cavernous sinus.
Show lateral view cross-section with:
- CN III (Oculomotor): Superior wall position, yellow color
- CN IV (Trochlear): Lateral wall below CN III, orange color  
- CN VI (Abducens): Running MEDIALLY through the sinus near ICA, red color (most vulnerable)
- CN V1 (Ophthalmic): Upper lateral wall
- CN V2 (Maxillary): Lower lateral wall
- Internal Carotid Artery passing through center
Label "CN VI Most Vulnerable During Medial Wall Resection". Style: Professional medical textbook illustration.`,

  pituitary_anatomy: `Create a detailed sagittal cross-section diagram of pituitary and sellar anatomy for transsphenoidal surgery.
Show: Nasal cavity, Sphenoid sinus, Sellar floor, Dual-layer dura (periosteal and meningeal), 
Pituitary gland (anterior and posterior lobes), Suprasellar cistern, Optic chiasm, Hypothalamus.
Include distance markers in centimeters from nostril entrance.
Style: Clean anatomical illustration, color-coded structures with clear labels.`
};

export async function generateAnatomicalDiagram(request: AnatomicalDiagramRequest): Promise<{
  success: boolean;
  imageBase64?: string;
  mimeType?: string;
  description?: string;
  error?: string;
}> {
  try {
    const prompt = request.type === 'custom' 
      ? request.customPrompt || 'Generate an anatomical diagram'
      : ANATOMICAL_PROMPTS[request.type];

    const aspectRatio = request.aspectRatio || '1:1';

    console.log(`Generating anatomical diagram: ${request.type}`);
    console.log(`Prompt: ${prompt.substring(0, 100)}...`);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-05-20",
      contents: prompt,
      config: {
        responseModalities: ['TEXT', 'IMAGE']
      }
    });

    let imageBase64: string | undefined;
    let mimeType: string | undefined;
    let description: string | undefined;

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          description = part.text;
        } else if (part.inlineData) {
          imageBase64 = part.inlineData.data;
          mimeType = part.inlineData.mimeType || 'image/png';
        }
      }
    }

    if (!imageBase64) {
      return {
        success: false,
        error: 'No image was generated'
      };
    }

    return {
      success: true,
      imageBase64,
      mimeType,
      description
    };

  } catch (error) {
    console.error('Gemini image generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function generateCustomImage(prompt: string, aspectRatio: string = '1:1'): Promise<{
  success: boolean;
  imageBase64?: string;
  mimeType?: string;
  description?: string;
  error?: string;
}> {
  return generateAnatomicalDiagram({
    type: 'custom',
    customPrompt: prompt,
    aspectRatio: aspectRatio as AnatomicalDiagramRequest['aspectRatio']
  });
}
