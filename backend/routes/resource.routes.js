const express = require('express');
const Resource = require('../models/Resource');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all resources (Admin)
router.get('/', protect, adminOnly, async (_req, res) => {
  try {
    const resources = await Resource.find({}).sort({ createdAt: -1 });
    res.json({ resources });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Create resource (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    let slug = req.body.slug || req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existing = await Resource.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`;
    }

    const resource = await Resource.create({ ...req.body, slug });
    res.status(201).json({ success: true, resource });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// Public route to fetch by slug for landing page
router.get('/slug/:slug', async (req, res) => {
  try {
    const resource = await Resource.findOne({ slug: req.params.slug, isPublished: true });
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ resource });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get all published resources (User Dashboard)
router.get('/published', protect, async (_req, res) => {
  try {
    const resources = await Resource.find({ isPublished: true }).sort({ createdAt: -1 });
    res.json({ resources });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get single resource (Admin)
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ resource });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update resource (Admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ success: true, resource });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// Toggle publish/unpublish (Admin)
router.patch('/:id/publish', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    resource.isPublished = !resource.isPublished;
    await resource.save();
    res.json({ success: true, isPublished: resource.isPublished });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete resource (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
