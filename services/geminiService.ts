import { GoogleGenAI, Type } from "@google/genai";
import { SearchResponse, SearchSource, RelevanceAnalysis } from "../types";

// Initialize Gemini AI Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Performs a search using Gemini with Google Search Grounding.
 * Returns an intent analysis, summary, and the raw source chunks.
 */
export const performSearch = async (query: string): Promise<SearchResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        You are an expert search engine analyst and information architect. 
        Perform a Google Search for the following query: "${query}".
        
        Structure your response into two distinct, clearly labeled sections:
        
        SECTION 1: INTENT_ANALYSIS
        Analyze the user's intent behind this query. Is it INFORMATIONAL, TRANSACTIONAL, or NAVIGATIONAL? 
        Briefly explain what specific concepts, facts, or resources the user is looking for. (Max 2 sentences).
        
        SECTION 2: SUMMARY
        Provide a comprehensive, direct answer to the user's query based on the search results. 
        Focus purely on the information requested (the "response"), not on describing the search results themselves. (Max 3-4 sentences).
      `,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const fullText = response.text || "";
    
    // Parsing to separate Intent from Summary
    let intent = "Analysis unavailable.";
    let summary = "";

    const intentMatch = fullText.match(/SECTION 1: INTENT_ANALYSIS\s*([\s\S]*?)\s*SECTION 2: SUMMARY/i);
    if (intentMatch && intentMatch[1]) {
      intent = intentMatch[1].trim();
      const summaryPart = fullText.split(/SECTION 2: SUMMARY/i)[1];
      if (summaryPart) summary = summaryPart.trim();
    } else {
        // Fallback: treat first paragraph as intent if labeled, otherwise whole thing is summary
        summary = fullText;
        if (fullText.toLowerCase().includes("intent")) {
            intent = fullText.split('\n')[0];
        }
    }

    // Extract grounding chunks
    const candidates = response.candidates;
    const groundingMetadata = candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks || [];

    const sources: SearchSource[] = chunks
      .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri,
      }));

    // Deduplicate sources based on URI
    const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

    // Limit to top 10 results
    return {
      intent,
      summary,
      sources: uniqueSources.slice(0, 10),
    };

  } catch (error) {
    console.error("Search failed:", error);
    throw error;
  }
};

/**
 * Asks Gemini to explain why a specific result is relevant to the query.
 * Returns a JSON object with score, explanation, snippet, and tags.
 */
export const explainResultRelevance = async (originalQuery: string, source: SearchSource): Promise<RelevanceAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        You are a search relevance evaluator. Analyze this specific search result in the context of the user query: "${originalQuery}".
        
        Result Title: "${source.title}"
        Result URL: "${source.uri}"
        
        Return a JSON object with the following fields:
        1. "matchScore": An integer between 0 and 100. Be critical. 90+ is a perfect direct answer. 70-90 is highly relevant. <70 is tangential.
        2. "explanation": A detailed paragraph (approx 40-50 words) explaining specifically WHY this result was returned. Mention domain authority (if applicable), keyword matching, and specific value prop.
        3. "snippet": A generated 2-sentence summary of what the user will likely find on this specific page.
        4. "tags": An array of exactly 3 short uppercase strings characterizing the result (e.g., "AUTHORITY", "EXACT MATCH", "CONTEXT", "ACADEMIC", "NEWS", "OFFICIAL SOURCE").
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            snippet: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as RelevanceAnalysis;
    }
    throw new Error("No JSON response");

  } catch (error) {
    console.error("Explanation failed:", error);
    return {
      matchScore: 0,
      explanation: "Unable to analyze this result at the moment.",
      snippet: "Content description unavailable.",
      tags: ["ERROR"]
    };
  }
};