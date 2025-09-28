import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// Get all actors
router.get('/', async (req, res) => {
  try {
    const actors = await prisma.actor.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      actors
    });

  } catch (error) {
    console.error('Error getting actors:', error);
    res.status(500).json({
      error: 'Failed to get actors'
    });
  }
});

// Get actor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const actor = await prisma.actor.findUnique({
      where: { id }
    });

    if (!actor) {
      return res.status(404).json({
        error: 'Actor not found'
      });
    }

    res.json({
      success: true,
      actor
    });

  } catch (error) {
    console.error('Error getting actor:', error);
    res.status(500).json({
      error: 'Failed to get actor'
    });
  }
});

// Create new actor (admin only)
router.post('/', async (req, res) => {
  try {
    const { name, description, voiceId, imageUrl } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Actor name is required'
      });
    }

    const actor = await prisma.actor.create({
      data: {
        name,
        description,
        voiceId,
        imageUrl,
        isActive: true
      }
    });

    res.status(201).json({
      success: true,
      actor
    });

  } catch (error) {
    console.error('Error creating actor:', error);
    res.status(500).json({
      error: 'Failed to create actor'
    });
  }
});

// Update actor (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, voiceId, imageUrl, isActive } = req.body;

    const actor = await prisma.actor.update({
      where: { id },
      data: {
        name,
        description,
        voiceId,
        imageUrl,
        isActive
      }
    });

    res.json({
      success: true,
      actor
    });

  } catch (error) {
    console.error('Error updating actor:', error);
    res.status(500).json({
      error: 'Failed to update actor'
    });
  }
});

// Delete actor (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if actor has any video requests
    const videoRequests = await prisma.videoRequest.count({
      where: { actorId: id }
    });

    if (videoRequests > 0) {
      return res.status(400).json({
        error: 'Cannot delete actor with existing video requests'
      });
    }

    await prisma.actor.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Actor deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting actor:', error);
    res.status(500).json({
      error: 'Failed to delete actor'
    });
  }
});

export default router;
