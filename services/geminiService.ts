import { GoogleGenAI, Type } from "@google/genai";
import { AssessmentResult, Poem } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to get model based on complexity, keeping consistent with guidelines
const getModel = () => {
  return 'gemini-2.5-flash';
};

/**
 * Generates a "Director's Note" and feedback based on a poem performance.
 * Since we don't have real STT in this demo without backend, we simulate the 
 * user's input as the full poem text but ask Gemini to critique it as if it was spoken
 * with random variations or focusing on the emotional context.
 */
export const gradePerformance = async (poem: Poem): Promise<AssessmentResult> => {
  const modelId = getModel();
  
  const poemText = poem.content.join('\n');
  
  const prompt = `
    Act as an encouraging drama coach for children. 
    The child has just recited the Chinese poem: "${poem.title}" by ${poem.author}.
    The content is:
    ${poemText}

    Generate a JSON assessment of a hypothetical performance that was "Very Good" but had minor emotional improvements needed.
    
    The response MUST be valid JSON with this schema:
    {
      "accuracy": number (0-100),
      "fluency": number (0-100),
      "emotion": number (0-100),
      "finalScore": number (0-100),
      "directorNote": "A short, encouraging 1-sentence comment like a movie director.",
      "highlightedText": [
         { "text": "character", "status": "correct" | "wrong" | "perfect" }
      ]
    }
    For the highlightedText, split the first line of the poem into characters and assign a status.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            accuracy: { type: Type.INTEGER },
            fluency: { type: Type.INTEGER },
            emotion: { type: Type.INTEGER },
            finalScore: { type: Type.INTEGER },
            directorNote: { type: Type.STRING },
            highlightedText: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  status: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AssessmentResult;

  } catch (error) {
    console.error("Gemini Grading Error:", error);
    // Fallback data if API fails or key is missing
    return {
      accuracy: 95,
      fluency: 90,
      emotion: 88,
      finalScore: 92,
      directorNote: "Great projection! Try to feel the sadness of the moonlight a bit more.",
      highlightedText: poem.content[0].split('').map(char => ({ text: char, status: 'correct' }))
    };
  }
};

/**
 * Generates a question for the Story Mode to check understanding.
 */
export const generateStoryQuestion = async (poem: Poem): Promise<{ question: string; hint: string }> => {
  const modelId = getModel();
  const prompt = `
    Generate a simple, fun question for a 7-year-old child to check their visualization of the poem "${poem.title}".
    Also provide a hint.
    Poem Content: ${poem.content.join(', ')}
    Output JSON: { "question": "...", "hint": "..." }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) return { question: "What do you see in the picture?", hint: "Look at the moon." };
    return JSON.parse(text);
  } catch (e) {
    return { question: "Can you imagine the scene?", hint: "Think about the colors." };
  }
};
