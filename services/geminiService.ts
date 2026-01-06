
import { GoogleGenAI } from "@google/genai";

// Initialize the GoogleGenAI client with the API key from environment variables.
// As per guidelines, the API key must be obtained exclusively from process.env.API_KEY and used directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getLegalInsight = async (query: string, articles: any[]) => {
  const context = articles.map(a => `Article ${a.article_number}: ${a.title}\n${a.content}`).join('\n\n---\n\n');
  
  const prompt = `
    You are a professional legal research assistant. 
    Below are legal articles relevant to the query: "${query}".
    
    Provide a concise, professional summary explaining how these articles address the query.
    Cite article numbers directly. Use clear, accessible language.
    
    Legal Context:
    ${context}
  `;

  try {
    // Generate content using the model and prompt directly in one call as required.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });
    // Extract text output directly from the response object property.
    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Error generating legal insights. Please consult the raw articles below.";
  }
};

export const parseBooleanQuery = (query: string) => {
  // Simple interpretation of AND, OR, NOT for frontend highlighting or backend filtering
  const parts = query.split(/\s+(AND|OR|NOT)\s+/i);
  return parts;
};
