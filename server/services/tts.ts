import * as fs from 'fs';
import * as path from 'path';

export interface TTSRequest {
  text: string;
  voiceType?: 'male_young' | 'female_adult' | 'male_adult';
  speed?: number;
  outputPath: string;
}

export class TTSService {
  private coquiApiKey: string;
  private baseUrl = 'https://app.coqui.ai/api/v2';

  constructor() {
    // Coqui AI requires a separate API key
    this.coquiApiKey = process.env.COQUI_API_KEY || '';
  }

  private getVoiceConfig(voiceType: string) {
    // Coqui AI voice IDs - these will need to be updated with actual voice IDs from your Coqui account
    const configs = {
      male_young: {
        voice_id: 'coqui-male-young-pt',
        language: 'pt'
      },
      female_adult: {
        voice_id: 'coqui-female-adult-pt',
        language: 'pt'
      },
      male_adult: {
        voice_id: 'coqui-male-adult-pt', 
        language: 'pt'
      }
    };

    return configs[voiceType as keyof typeof configs] || configs.male_young;
  }

  async generateAudio(request: TTSRequest): Promise<string> {
    try {
      // Check if Coqui API key is available
      if (!this.coquiApiKey) {
        throw new Error('Coqui API key not configured. Please add COQUI_API_KEY to environment variables.');
      }

      const voiceConfig = this.getVoiceConfig(request.voiceType || 'male_young');
      
      // Coqui AI TTS request format
      const ttsRequest = {
        text: request.text,
        voice_id: voiceConfig.voice_id,
        language: voiceConfig.language,
        speed: request.speed || 1.0,
        format: 'mp3'
      };

      const response = await fetch(`${this.baseUrl}/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.coquiApiKey}`
        },
        body: JSON.stringify(ttsRequest),
      });

      if (!response.ok) {
        throw new Error(`Coqui TTS API error: ${response.status} ${response.statusText}`);
      }

      // Ensure directory exists
      const dir = path.dirname(request.outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Write audio stream directly to file
      const audioBuffer = await response.arrayBuffer();
      fs.writeFileSync(request.outputPath, Buffer.from(audioBuffer));
      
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
