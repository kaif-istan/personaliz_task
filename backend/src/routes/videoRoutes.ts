import express from 'express';
import { prisma } from '../index';
import { SyncLabsService } from '../services/synclabsService';
import { WhatsAppService } from '../services/whatsappService';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const syncLabsService = new SyncLabsService();
const whatsappService = new WhatsAppService();

// Create a new video request
router.post('/create', async (req, res) => {
  try {
    const { userName, userCity, userPhone } = req.body;

    // Validate required fields
    if (!userName || !userCity || !userPhone) {
      return res.status(400).json({
        error: 'Missing required fields: userName, userCity, userPhone'
      });
    }

    // Validate phone number format (basic validation)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(userPhone)) {
      return res.status(400).json({
        error: 'Invalid phone number format'
      });
    }

    // Create video request
    const videoRequest = await prisma.videoRequest.create({
      data: {
        userName,
        userCity,
        userPhone,
        status: 'PENDING'
      }
    });

    // Log the request creation
    await prisma.videoLog.create({
      data: {
        videoRequestId: videoRequest.id,
        level: 'INFO',
        message: 'Video request created',
        metadata: {
          userName,
          userCity,
          userPhone
        }
      }
    });

    // Start video generation process asynchronously
    processVideoRequest(videoRequest.id).catch(error => {
      console.error('Error processing video request:', error);
    });

    res.json({
      success: true,
      requestId: videoRequest.id,
      message: 'Video request created successfully. Processing will begin shortly.'
    });

  } catch (error) {
    console.error('Error creating video request:', error);
    res.status(500).json({
      error: 'Failed to create video request'
    });
  }
});

// Get video request status
router.get('/status/:requestId', async (req, res) => {
  try {
    const { requestId } = req.params;

    const videoRequest = await prisma.videoRequest.findUnique({
      where: { id: requestId },
      include: {
        logs: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!videoRequest) {
      return res.status(404).json({
        error: 'Video request not found'
      });
    }

    res.json({
      success: true,
      request: videoRequest
    });

  } catch (error) {
    console.error('Error getting video request status:', error);
    res.status(500).json({
      error: 'Failed to get video request status'
    });
  }
});

// Get all video requests (for admin/logs)
router.get('/requests', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = status ? { status: status as any } : {};

    const [requests, total] = await Promise.all([
      prisma.videoRequest.findMany({
        where,
        include: {
          logs: {
            orderBy: { createdAt: 'desc' },
            take: 5
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.videoRequest.count({ where })
    ]);

    res.json({
      success: true,
      requests,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    console.error('Error getting video requests:', error);
    res.status(500).json({
      error: 'Failed to get video requests'
    });
  }
});

// Process video request asynchronously
async function processVideoRequest(requestId: string) {
  try {
    // Update status to processing
    await prisma.videoRequest.update({
      where: { id: requestId },
      data: { status: 'PROCESSING' }
    });

    await prisma.videoLog.create({
      data: {
        videoRequestId: requestId,
        level: 'INFO',
        message: 'Video generation started'
      }
    });

    // Get the video request
    const videoRequest = await prisma.videoRequest.findUnique({
      where: { id: requestId }
    });

    if (!videoRequest) {
      throw new Error('Video request not found');
    }

    // Create personalized text
    const personalizedText = `Hello ${videoRequest.userName}, welcome to ${videoRequest.userCity}! This is your personalized video message.`;

    // Use the specific video URL from the requirements
    const baseVideoUrl = process.env.BASE_VIDEO_URL || 'https://shorturl.at/4s1wJ';
    
    // Clone voice from the base video if not already done
    let clonedVoiceId = process.env.CLONED_VOICE_ID;
    if (!clonedVoiceId) {
      await prisma.videoLog.create({
        data: {
          videoRequestId: requestId,
          level: 'INFO',
          message: 'Cloning voice from base video'
        }
      });
      
      clonedVoiceId = await syncLabsService.cloneVoiceFromVideo(baseVideoUrl, 'cloned_voice');
      
      await prisma.videoLog.create({
        data: {
          videoRequestId: requestId,
          level: 'INFO',
          message: 'Voice cloning completed',
          metadata: { voiceId: clonedVoiceId }
        }
      });
    }

    // Generate video using SyncLabs
    const videoResult = await syncLabsService.generateVideo({
      actorId: 'default_actor',
      text: personalizedText,
      voiceId: clonedVoiceId,
      videoUrl: baseVideoUrl
    });

    // Update with SyncLabs job ID
    await prisma.videoRequest.update({
      where: { id: requestId },
      data: { synclabsJobId: videoResult.jobId }
    });

    await prisma.videoLog.create({
      data: {
        videoRequestId: requestId,
        level: 'INFO',
        message: 'Video generation job started',
        metadata: { jobId: videoResult.jobId }
      }
    });

    // Poll for video completion
    await pollVideoCompletion(requestId, videoResult.jobId);

  } catch (error) {
    console.error('Error processing video request:', error);
    
    await prisma.videoRequest.update({
      where: { id: requestId },
      data: { status: 'FAILED' }
    });

    await prisma.videoLog.create({
      data: {
        videoRequestId: requestId,
        level: 'ERROR',
        message: 'Video generation failed',
        metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
      }
    });
  }
}

// Poll for video completion
async function pollVideoCompletion(requestId: string, jobId: string) {
  const maxAttempts = 30; // 5 minutes with 10-second intervals
  let attempts = 0;

  const pollInterval = setInterval(async () => {
    try {
      attempts++;
      const status = await syncLabsService.getVideoStatus(jobId);

      await prisma.videoLog.create({
        data: {
          videoRequestId: requestId,
          level: 'INFO',
          message: `Video generation status: ${status.status}`,
          metadata: { status, attempt: attempts }
        }
      });

      if (status.status === 'completed' && status.videoUrl) {
        clearInterval(pollInterval);
        
        // Update video request with completed video
        await prisma.videoRequest.update({
          where: { id: requestId },
          data: {
            status: 'COMPLETED',
            synclabsVideoUrl: status.videoUrl,
            completedAt: new Date()
          }
        });

        // Send WhatsApp message
        await sendWhatsAppMessage(requestId);

      } else if (status.status === 'failed' || attempts >= maxAttempts) {
        clearInterval(pollInterval);
        
        await prisma.videoRequest.update({
          where: { id: requestId },
          data: { status: 'FAILED' }
        });

        await prisma.videoLog.create({
          data: {
            videoRequestId: requestId,
            level: 'ERROR',
            message: 'Video generation failed or timed out',
            metadata: { status, attempts }
          }
        });
      }

    } catch (error) {
      console.error('Error polling video status:', error);
      attempts++;
      
      if (attempts >= maxAttempts) {
        clearInterval(pollInterval);
      }
    }
  }, 10000); // Poll every 10 seconds
}

// Send WhatsApp message
async function sendWhatsAppMessage(requestId: string) {
  try {
    const videoRequest = await prisma.videoRequest.findUnique({
      where: { id: requestId }
    });

    if (!videoRequest || !videoRequest.synclabsVideoUrl) {
      throw new Error('Video request or video URL not found');
    }

    // Send personalized video via WhatsApp
    const whatsappResult = await whatsappService.sendPersonalizedVideo(
      videoRequest.userPhone,
      videoRequest.synclabsVideoUrl,
      videoRequest.userName,
      videoRequest.userCity
    );

    if (whatsappResult.success) {
      await prisma.videoRequest.update({
        where: { id: requestId },
        data: {
          whatsappMessageId: whatsappResult.messageId,
          whatsappStatus: 'SENT'
        }
      });

      await prisma.videoLog.create({
        data: {
          videoRequestId: requestId,
          level: 'INFO',
          message: 'WhatsApp message sent successfully',
          metadata: { messageId: whatsappResult.messageId }
        }
      });
    } else {
      await prisma.videoRequest.update({
        where: { id: requestId },
        data: { whatsappStatus: 'FAILED' }
      });

      await prisma.videoLog.create({
        data: {
          videoRequestId: requestId,
          level: 'ERROR',
          message: 'WhatsApp message failed',
          metadata: { error: whatsappResult.error }
        }
      });
    }

  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    
    await prisma.videoLog.create({
      data: {
        videoRequestId: requestId,
        level: 'ERROR',
        message: 'WhatsApp message failed',
        metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
      }
    });
  }
}

export default router;
