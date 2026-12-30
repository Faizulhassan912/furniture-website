import express from 'express';
import Content from '../_models/Content.js';
import { protect, admin } from '../_middleware/auth.js';
import {
  validateMapsLink,
  extractAndValidateMapsEmbed,
} from '../_utils/locationValidation.js';
import { getCache, setCache, invalidateCachePrefix } from '../_utils/apiCache.js';

const CONTENT_CACHE_PREFIX = 'content:';
const CONTENT_CACHE_TTL_MS = 120_000;

const router = express.Router();

// Get content by type (Public)
router.get('/:type', async (req, res) => {
  try {
    const cacheKey = `${CONTENT_CACHE_PREFIX}${req.params.type}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }
    const content = await Content.findOne({ type: req.params.type }).select('data').lean();
    const result = content ? content.data : {};
    setCache(cacheKey, result, CONTENT_CACHE_TTL_MS);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Upsert content by type (Admin only)
router.put('/:type', protect, admin, async (req, res) => {
  try {
    const { type } = req.params;
    const { data } = req.body;

    if (type === 'settings') {
      if (!data || typeof data !== 'object') {
        return res.status(400).json({ message: 'Invalid settings payload.' });
      }

      const rawSettings =
        data.settings && typeof data.settings === 'object' ? { ...data.settings } : null;

      if (rawSettings) {
        if (Object.prototype.hasOwnProperty.call(rawSettings, 'mapsLink')) {
          const linkResult = validateMapsLink(rawSettings.mapsLink);
          if (!linkResult.valid) {
            return res.status(400).json({ message: linkResult.error });
          }
          rawSettings.mapsLink = linkResult.value;
        }

        if (Object.prototype.hasOwnProperty.call(rawSettings, 'mapsEmbed')) {
          const embedResult = extractAndValidateMapsEmbed(rawSettings.mapsEmbed);
          if (!embedResult.valid) {
            return res.status(400).json({ message: embedResult.error });
          }
          rawSettings.mapsEmbed = embedResult.value;
        }

        data.settings = rawSettings;
      }
    }

    let content = await Content.findOne({ type });

    if (content) {
      content.data = data;
      await content.save();
    } else {
      content = new Content({ type, data });
      await content.save();
    }

    invalidateCachePrefix(`${CONTENT_CACHE_PREFIX}${type}`);
    invalidateCachePrefix('home:');
    res.json(content);
  } catch (error) {
    res.status(400).json({ message: 'Error saving content' });
  }
});

export default router;
