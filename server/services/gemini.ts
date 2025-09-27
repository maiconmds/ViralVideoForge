import { GoogleGenAI, Modality } from "@google/genai";
import * as fs from "fs";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface VideoAnalysisResult {
  tone: string;
  writingStyle: string;
  structure: string[];
  copyPattern: string;
  hooks: string[];
  engagementTactics: string[];
  viralScore: number;
}

export interface TitleSuggestion {
  title: string;
  viralScore: number;
  ctrEstimate: number;
  pattern: string;
}

export interface ScriptSegment {
  title: string;
  content: string;
  startTime: string;
  endTime: string;
  imagePrompt: string;
}

export async function analyzeVideoContent(transcript: string, metadata: any): Promise<VideoAnalysisResult> {
  try {
    const systemPrompt = `You are a viral video content analysis expert. 
    Analyze the provided video transcript and metadata to identify patterns that make content go viral.
    Focus on tone of voice, writing style, structure, copy patterns, hooks, and engagement tactics.
    
    Respond with JSON in this format:
    {
      "tone": "description of the tone (casual, authoritative, conversational, etc.)",
      "writingStyle": "description of writing style (direct, storytelling, educational, etc.)",
      "structure": ["array of structural elements identified"],
      "copyPattern": "description of the copy pattern used",
      "hooks": ["array of hook techniques identified"],
      "engagementTactics": ["array of engagement tactics used"],
      "viralScore": number between 1-100
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            tone: { type: "string" },
            writingStyle: { type: "string" },
            structure: { type: "array", items: { type: "string" } },
            copyPattern: { type: "string" },
            hooks: { type: "array", items: { type: "string" } },
            engagementTactics: { type: "array", items: { type: "string" } },
            viralScore: { type: "number" }
          },
          required: ["tone", "writingStyle", "structure", "copyPattern", "hooks", "engagementTactics", "viralScore"]
        }
      },
      contents: `Video Metadata: ${JSON.stringify(metadata)}\n\nTranscript: ${transcript}`
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error(`Failed to analyze video content: ${error}`);
  }
}

export async function generateTitles(viralPatterns: VideoAnalysisResult[], topic: string): Promise<TitleSuggestion[]> {
  try {
    const systemPrompt = `You are a viral title generation expert. 
    Based on the provided viral patterns and topic, generate 3 highly optimized titles that follow successful viral patterns.
    
    Respond with JSON in this format:
    {
      "titles": [
        {
          "title": "generated title",
          "viralScore": number between 1-100,
          "ctrEstimate": number between 1-20,
          "pattern": "description of pattern used"
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            titles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  viralScore: { type: "number" },
                  ctrEstimate: { type: "number" },
                  pattern: { type: "string" }
                },
                required: ["title", "viralScore", "ctrEstimate", "pattern"]
              }
            }
          },
          required: ["titles"]
        }
      },
      contents: `Viral Patterns: ${JSON.stringify(viralPatterns)}\n\nTopic: ${topic}`
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return result.titles;
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error(`Failed to generate titles: ${error}`);
  }
}

export async function generateScript(title: string, duration: number, viralPatterns: VideoAnalysisResult[]): Promise<ScriptSegment[]> {
  try {
    const systemPrompt = `You are a viral YouTube video script writer with integrated visual design.
    Create an engaging script in Portuguese for a YouTube video that includes both narration and embedded visual descriptions.
    
    Follow these guidelines:
    - Create segments with specific timing for video editing
    - Include detailed visual descriptions WITHIN the script content using [VISUAL: description] tags
    - Write in an engaging, viral-worthy style in Portuguese
    - Structure content to maintain viewer attention
    - Use hooks, cliffhangers, and compelling storytelling
    - Keep segments between 10-20 seconds each
    - Integrate visual cues naturally into the narration
    
    Example format:
    "Imagine se um viajante do tempo voltasse para dar a Beethoven suas próprias músicas. [VISUAL: Uma figura sombria em um moletom moderno entregando uma partitura futurística brilhante para um jovem Ludwig van Beethoven em um quarto do século 18 iluminado por velas.] Pense nisso..."
    
    Respond with JSON in this format:
    {
      "segments": [
        {
          "title": "segment title",
          "content": "script content with embedded [VISUAL: description] tags in Portuguese",
          "startTime": "0:00",
          "endTime": "1:30"
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            segments: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                  startTime: { type: "string" },
                  endTime: { type: "string" }
                },
                required: ["title", "content", "startTime", "endTime"]
              }
            }
          },
          required: ["segments"]
        }
      },
      contents: `Title: ${title}\nDuration: ${duration} minutes\nViral Patterns: ${JSON.stringify(viralPatterns)}`
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return result.segments;
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error(`Failed to generate script: ${error}`);
  }
}

export async function generateImage(prompt: string, imagePath: string): Promise<void> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview-image-generation",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No candidates in response");
    }

    const content = candidates[0].content;
    if (!content || !content.parts) {
      throw new Error("No content parts in response");
    }

    for (const part of content.parts) {
      if (part.inlineData && part.inlineData.data) {
        const imageData = Buffer.from(part.inlineData.data, "base64");
        fs.writeFileSync(imagePath, imageData);
        console.log(`Image saved as ${imagePath}`);
        return;
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    throw new Error(`Failed to generate image: ${error}`);
  }
}

export async function analyzeChannelPatterns(videoAnalyses: any[]): Promise<{
  titlePatterns: string[];
  avgViralScore: number;
  commonTone: string;
  avgDuration: string;
}> {
  try {
    const systemPrompt = `You are a YouTube channel analysis expert.
    Analyze the provided video data to identify common patterns across viral videos.
    
    Respond with JSON in this format:
    {
      "titlePatterns": ["array of common title patterns"],
      "avgViralScore": number,
      "commonTone": "description of most common tone",
      "avgDuration": "average duration in format like '8-12min'"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            titlePatterns: { type: "array", items: { type: "string" } },
            avgViralScore: { type: "number" },
            commonTone: { type: "string" },
            avgDuration: { type: "string" }
          },
          required: ["titlePatterns", "avgViralScore", "commonTone", "avgDuration"]
        }
      },
      contents: `Video Analyses: ${JSON.stringify(videoAnalyses)}`
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error(`Failed to analyze channel patterns: ${error}`);
  }
}
