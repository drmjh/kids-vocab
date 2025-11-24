import { GoogleGenAI } from "@google/genai";
import { Word } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a simple example sentence for a child based on a word.
 */
export const generateExampleSentence = async (term: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Make a very simple English sentence for a child using the word "${term}". Only return the sentence.`,
    });
    return response.text?.trim() || "Sorry, I couldn't think of a sentence.";
  } catch (error) {
    console.error("Error generating example:", error);
    return "Example currently unavailable.";
  }
};

/**
 * Explains a word to a child in Korean with a friendly tone.
 */
export const explainWordForChild = async (term: string): Promise<string> => {
  try {
    const prompt = `
      Explain the English word "${term}" to a 7-year-old Korean child.
      1. Use Korean language.
      2. Use a very friendly, warm, and polite tone (use endings like ~해요, ~란다).
      3. Use simple analogies that a child can understand.
      4. Use emojis to make it fun.
      5. Keep it short (max 3 sentences).
      
      Example output for 'Apple':
      "애플(Apple)은 빨갛고 동그란 사과를 말해요! 🍎 아삭아삭 씹어 먹으면 정말 달콤하답니다. 백설공주가 먹었던 그 과일이에요! 😋"
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "선생님이 잠깐 딴 생각을 했나봐요. 다시 물어봐줄래요?";
  } catch (error) {
    console.error("Error generating explanation:", error);
    return "지금은 설명해주기 어려워요. 나중에 다시 시도해주세요.";
  }
};

/**
 * Generates a short story using a list of words to help with context.
 */
export const generateStoryFromWords = async (words: Word[]): Promise<{ title: string, story: string, translation: string }> => {
  try {
    // Take up to 10 random words to avoid overwhelming the model/context
    const selectedTerms = words.slice(0, 10).map(w => w.term).join(", ");
    
    const prompt = `
      Write a short, fun, and magical story (max 150 words) for a child using these English words: [${selectedTerms}].
      Also provide a Korean translation.
      
      Return the result in this JSON format:
      {
        "title": "The Title of the Story",
        "story": "The English story text...",
        "translation": "The Korean translation text..."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating story:", error);
    return {
      title: "Error",
      story: "Sorry, we couldn't write a story right now.",
      translation: "이야기를 만들 수 없었어요."
    };
  }
};