import axios from 'axios';

export interface WhatsAppConfig {
  apiKey: string;
  baseUrl: string;
  instanceId: string;
}

export interface SendMessageRequest {
  phoneNumber: string;
  message?: string;
  mediaUrl?: string;
  mediaType?: 'video' | 'image' | 'document';
}

export interface WhatsAppMessageResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class WhatsAppService {
  private config: WhatsAppConfig;

  constructor() {
    this.config = {
      apiKey: process.env.WATI_API_KEY || '',
      baseUrl: process.env.WATI_BASE_URL || 'https://live-server-100100.wati.io',
      instanceId: process.env.WATI_INSTANCE_ID || ''
    };
  }

  async sendTextMessage(phoneNumber: string, message: string): Promise<WhatsAppMessageResponse> {
    try {
      const response = await axios.post(
        `${this.config.baseUrl}/api/v1/sendSessionMessage/${this.config.instanceId}`,
        {
          messageText: message,
          number: phoneNumber
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messageId
      };
    } catch (error: any) {
      console.error('Error sending WhatsApp message:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send message'
      };
    }
  }

  async sendVideoMessage(phoneNumber: string, videoUrl: string, caption?: string): Promise<WhatsAppMessageResponse> {
    try {
      const response = await axios.post(
        `${this.config.baseUrl}/api/v1/sendSessionFile/${this.config.instanceId}`,
        {
          number: phoneNumber,
          messageText: caption || 'Your personalized video is ready!',
          file: videoUrl,
          fileName: 'personalized_video.mp4'
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messageId
      };
    } catch (error: any) {
      console.error('Error sending WhatsApp video:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send video'
      };
    }
  }

  async sendPersonalizedVideo(phoneNumber: string, videoUrl: string, userName: string, userCity: string): Promise<WhatsAppMessageResponse> {
    const caption = `Hi ${userName}! Your personalized video from ${userCity} is ready. Enjoy! 🎬`;
    
    return this.sendVideoMessage(phoneNumber, videoUrl, caption);
  }

  async getMessageStatus(messageId: string): Promise<{ status: string; timestamp?: string }> {
    try {
      const response = await axios.get(
        `${this.config.baseUrl}/api/v1/getMessageStatus/${messageId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        }
      );

      return {
        status: response.data.status,
        timestamp: response.data.timestamp
      };
    } catch (error: any) {
      console.error('Error getting message status:', error.response?.data || error.message);
      return {
        status: 'unknown'
      };
    }
  }
}
