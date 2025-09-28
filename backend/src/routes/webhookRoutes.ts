import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// WhatsApp webhook handler
router.post('/whatsapp', async (req, res) => {
  try {
    const { messageId, status, timestamp } = req.body;

    console.log('WhatsApp webhook received:', { messageId, status, timestamp });

    // Find the video request with this message ID
    const videoRequest = await prisma.videoRequest.findFirst({
      where: { whatsappMessageId: messageId }
    });

    if (!videoRequest) {
      console.log('No video request found for message ID:', messageId);
      return res.status(404).json({ error: 'Video request not found' });
    }

    // Update WhatsApp status
    await prisma.videoRequest.update({
      where: { id: videoRequest.id },
      data: { whatsappStatus: status.toUpperCase() }
    });

    // Log the status update
    await prisma.videoLog.create({
      data: {
        videoRequestId: videoRequest.id,
        level: 'INFO',
        message: `WhatsApp message status updated: ${status}`,
        metadata: {
          messageId,
          status,
          timestamp
        }
      }
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error handling WhatsApp webhook:', error);
    res.status(500).json({ error: 'Failed to process webhook' });
  }
});

// SyncLabs webhook handler (if they provide webhooks)
router.post('/synclabs', async (req, res) => {
  try {
    const { jobId, status, videoUrl, error } = req.body;

    console.log('SyncLabs webhook received:', { jobId, status, videoUrl, error });

    // Find the video request with this job ID
    const videoRequest = await prisma.videoRequest.findFirst({
      where: { synclabsJobId: jobId }
    });

    if (!videoRequest) {
      console.log('No video request found for job ID:', jobId);
      return res.status(404).json({ error: 'Video request not found' });
    }

    // Update video request based on status
    if (status === 'completed' && videoUrl) {
      await prisma.videoRequest.update({
        where: { id: videoRequest.id },
        data: {
          status: 'COMPLETED',
          synclabsVideoUrl: videoUrl,
          completedAt: new Date()
        }
      });

      // Log completion
      await prisma.videoLog.create({
        data: {
          videoRequestId: videoRequest.id,
          level: 'INFO',
          message: 'Video generation completed',
          metadata: { jobId, videoUrl }
        }
      });

    } else if (status === 'failed') {
      await prisma.videoRequest.update({
        where: { id: videoRequest.id },
        data: { status: 'FAILED' }
      });

      // Log failure
      await prisma.videoLog.create({
        data: {
          videoRequestId: videoRequest.id,
          level: 'ERROR',
          message: 'Video generation failed',
          metadata: { jobId, error }
        }
      });
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Error handling SyncLabs webhook:', error);
    res.status(500).json({ error: 'Failed to process webhook' });
  }
});

// Health check for webhooks
router.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Webhook endpoint is healthy'
  });
});

export default router;
