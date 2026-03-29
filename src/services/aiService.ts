import { GoogleGenAI, Type } from "@google/genai";
import { Patient, AIAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeEmergencyCase(patient: Patient, emergencyContext: string): Promise<AIAnalysis> {
  const prompt = `
    As an Emergency Clinical Decision Support AI, analyze the following patient data in the context of an emergency: ${emergencyContext}.
    
    Patient Profile:
    - Name: ${patient.name}
    - Age: ${patient.age}
    - Blood Group: ${patient.bloodGroup}
    - Allergies: ${patient.allergies.join(", ")}
    - Chronic Conditions: ${patient.chronicConditions.join(", ")}
    - Medications: ${patient.medications.join(", ")}
    - Medication History: ${patient.medicationHistory.map(m => `${m.date}: ${m.medicine} (${m.action}) - ${m.reason}`).join("; ")}
    - Surgeries: ${patient.surgeries.map(s => `${s.date}: ${s.procedure} (${s.outcome})`).join("; ")}
    - Visit History: ${patient.visitHistory.map(v => `${v.date}: ${v.diagnosis} - ${v.treatment}`).join("; ")}

    Provide a structured analysis including risk level, specific alerts (especially drug interactions or allergy risks), and treatment recommendations.
    Be concise, direct, and focus on life-saving information.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High", "Critical"] },
            alerts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["Allergy", "Interaction", "Condition", "General"] },
                  severity: { type: Type.STRING, enum: ["Warning", "Critical"] },
                  message: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ["type", "severity", "message", "reasoning"]
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            summary: { type: Type.STRING }
          },
          required: ["riskLevel", "alerts", "recommendations", "summary"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AIAnalysis;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    // Fallback analysis if AI fails
    return {
      riskLevel: 'Moderate',
      alerts: [
        {
          type: 'General',
          severity: 'Warning',
          message: 'AI Analysis Unavailable',
          reasoning: 'The system could not connect to the AI reasoning engine. Proceed with standard clinical protocols.'
        }
      ],
      recommendations: ['Review physical medical records if available', 'Monitor vital signs closely'],
      summary: 'Automated AI analysis failed. Manual review required.'
    };
  }
}
