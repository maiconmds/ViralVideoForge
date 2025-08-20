import * as fs from 'fs';
import * as path from 'path';

export interface TTSRequest {
  text: string;
  voiceType?: 'male_young' | 'female_adult' | 'male_adult';
  speed?: number;
  outputPath: string;
}

export class TTSService {
  private apiKey: string;
  private baseUrl = 'https://texttospeech.googleapis.com/v1';

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || '';
  }

  private getVoiceConfig(voiceType: string) {
    const configs = {
      male_young: {
        languageCode: 'pt-BR',
        name: 'pt-BR-Wavenet-B',
        ssmlGender: 'MALE' as const
      },
      female_adult: {
        languageCode: 'pt-BR', 
        name: 'pt-BR-Wavenet-A',
        ssmlGender: 'FEMALE' as const
      },
      male_adult: {
        languageCode: 'pt-BR',
        name: 'pt-BR-Wavenet-C', 
        ssmlGender: 'MALE' as const
      }
    };

    return configs[voiceType as keyof typeof configs] || configs.male_young;
  }

  async generateAudio(request: TTSRequest): Promise<string> {
    try {
      const voiceConfig = this.getVoiceConfig(request.voiceType || 'male_young');
      
      const ttsRequest = {
        input: { text: request.text },
        voice: voiceConfig,
        audioConfig: {
          audioEncoding: 'MP3' as const,
          speakingRate: request.speed || 1.0,
        },
      };

      const response = await fetch(`${this.baseUrl}/text:synthesize?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ttsRequest),
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.audioContent) {
        throw new Error('No audio content received from TTS service');
      }

      // Ensure directory exists
      const dir = path.dirname(request.outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Write audio content to file (base64 decode)
      const audioBuffer = Buffer.from(data.audioContent, 'base64');
      fs.writeFileSync(request.outputPath, audioBuffer);
      
      console.log(`Audio content written to file: ${request.outputPath}`);
      return request.outputPath;
    } catch (error) {
      console.error('Error generating audio:', error);
      throw new Error(`Failed to generate audio: ${error}`);
    }
  }

  async generateScriptAudio(segments: Array<{title: string, content: string, startTime: string, endTime: string}>, voiceConfig: any): Promise<{audioPath: string, duration: number}> {
    try {
      // Combine all segments into one script with pauses
      const fullScript = segments.map(segment => {
        return `<break time="0.5s"/>${segment.content}<break time="1s"/>`;
      }).join(' ');

      const outputPath = path.join(process.cwd(), 'temp', `audio_${Date.now()}.mp3`);
      
      await this.generateAudio({
        text: fullScript,
        voiceType: voiceConfig.voiceType,
        speed: voiceConfig.speed,
        outputPath
      });

      // Calculate approximate duration (rough estimate: 150 words per minute)
      const wordCount = fullScript.split(' ').length;
      const estimatedDuration = Math.ceil(wordCount / 2.5); // words per second

      return {
        audioPath: outputPath,
        duration: estimatedDuration
      };
    } catch (error) {
      console.error('Error generating script audio:', error);
      throw error;
    }
  }
}

export const ttsService = new TTSService();
