const express = require('express');
const Resource = require('../models/Resource');
const Click = require('../models/Click');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Track a click (public)
router.post('/track/:slug', async (req, res) => {
  try {
    const resource = await Resource.findOne({ slug: req.params.slug, isPublished: true });

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    resource.clicks += 1;
    await resource.save();

    await Click.create({
      resource: resource._id,
      source: req.body.source || 'direct',
      userAgent: req.body.userAgent || req.headers['user-agent'] || 'unknown',
    });

    res.json({ gumroadLink: resource.gumroadLink });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Full analytics stats (Admin)
router.get('/stats', protect, adminOnly, async (_req, res) => {
  try {
    // Total clicks + per-resource breakdown
    const resources = await Resource.find({}, 'title slug clicks thumbnail isPublished').sort({ clicks: -1 });
    const totalClicks = resources.reduce((sum, r) => sum + r.clicks, 0);

    // Daily trend — last 14 days
    const since = new Date();
    since.setDate(since.getDate() - 13);
    since.setHours(0, 0, 0, 0);

    const dailyClicks = await Click.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in days with zero clicks so the chart is continuous
    const dailyMap = {};
    dailyClicks.forEach((d) => { dailyMap[d._id] = d.count; });
    const dailyTrend = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyTrend.push({ date: key, count: dailyMap[key] || 0 });
    }

    // Source breakdown
    const sourceData = await Click.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalClicks,
      resources,
      dailyTrend,
      sourceBreakdown: sourceData.map((s) => ({ source: s._id, count: s.count })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
