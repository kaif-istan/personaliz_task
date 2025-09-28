import axios from 'axios';
import FormData from 'form-data';

export interface SyncLabsConfig {
  apiKey: string;
  baseUrl: string;
}

export interface VoiceCloneRequest {
  actorId: string;
  text: string;
  voiceId: string;
}

export interface VideoGenerationRequest {
  actorId: string;
  text: string;
  voiceId: string;
  videoUrl?: string;
}

export class SyncLabsService {
  private config: SyncLabsConfig;
  private mock: boolean;

  constructor() {
    this.config = {
      apiKey: process.env.SYNCLABS_API_KEY || '',
      baseUrl: process.env.SYNCLABS_BASE_URL || 'https://api.synclabs.so'
    };
    this.mock = (process.env.MOCK_SYNCLABS || '').toLowerCase() === 'true' || !this.config.apiKey;
  }

  async cloneVoice(actorId: string, audioFile: Buffer, voiceName: string): Promise<string> {
    try {
      if (this.mock) {
        return `mock_voice_${actorId}`;
      }

      const formData = new FormData();
      formData.append('audio', audioFile, {
        filename: 'voice_sample.wav',
        contentType: 'audio/wav'
      } as any);
      formData.append('name', voiceName);

      const response = await axios.post(
        `${this.config.baseUrl}/v1/voices`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      return response.data.voiceId;
    } catch (error) {
      console.error('Error cloning voice:', error);
      throw new Error('Failed to clone voice');
    }
  }

  async cloneVoiceFromVideo(videoUrl: string, voiceName: string = 'cloned_voice'): Promise<string> {
    try {
      if (this.mock) {
        return `mock_cloned_voice_${Date.now()}`;
      }

      // First, extract audio from the video
      const audioBuffer = await this.extractAudioFromVideo(videoUrl);
      
      // Then clone the voice using the extracted audio
      return await this.cloneVoice('default_actor', audioBuffer, voiceName);
    } catch (error) {
      console.error('Error cloning voice from video:', error);
      throw new Error('Failed to clone voice from video');
    }
  }

  private async extractAudioFromVideo(videoUrl: string): Promise<Buffer> {
    try {
      // This would typically use ffmpeg or similar to extract audio
      // For now, we'll return a mock buffer
      if (this.mock) {
        return Buffer.from('mock_audio_data');
      }

      // In a real implementation, you would:
      // 1. Download the video
      // 2. Use ffmpeg to extract audio
      // 3. Return the audio buffer
      
      const response = await axios.get(videoUrl, {
        responseType: 'arraybuffer'
      });
      
      // For now, return the video data as mock audio
      // In production, you'd process this with ffmpeg
      return Buffer.from(response.data);
    } catch (error) {
      console.error('Error extracting audio from video:', error);
      throw new Error('Failed to extract audio from video');
    }
  }

  async generateVideo(request: VideoGenerationRequest): Promise<{ jobId: string; status: string }> {
    try {
      if (this.mock) {
        // Simulate an async job id and immediate queued status
        return { jobId: `mock_job_${Date.now()}`, status: 'queued' };
      }
      const response = await axios.post(
        `${this.config.baseUrl}/v1/videos`,
        {
          actorId: request.actorId,
          text: request.text,
          voiceId: request.voiceId,
          videoUrl: request.videoUrl
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        jobId: response.data.jobId,
        status: response.data.status
      };
    } catch (error) {
      console.error('Error generating video:', error);
      throw new Error('Failed to generate video');
    }
  }

  async getVideoStatus(jobId: string): Promise<{ status: string; videoUrl?: string; error?: string }> {
    try {
      if (this.mock) {
        // After a short delay, return completed with a placeholder video
        return {
          status: 'completed',
          videoUrl: process.env.DEFAULT_VIDEO_URL || 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4'
        };
      }
      const response = await axios.get(
        `${this.config.baseUrl}/v1/videos/${jobId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        }
      );

      return {
        status: response.data.status,
        videoUrl: response.data.videoUrl,
        error: response.data.error
      };
    } catch (error) {
      console.error('Error getting video status:', error);
      throw new Error('Failed to get video status');
    }
  }

  async downloadVideo(videoUrl: string): Promise<Buffer> {
    try {
      const response = await axios.get(videoUrl, {
        responseType: 'arraybuffer'
      });
      return Buffer.from(response.data);
    } catch (error) {
      console.error('Error downloading video:', error);
      throw new Error('Failed to download video');
    }
  }
}
