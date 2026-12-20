import express from 'express';
import Content from '../_models/Content.js';
import { protect, admin } from '../_middleware/auth.js';
import {
  validateMapsLink,
  extractAndValidateMapsEmbed,
} from '../_utils/locationValidation.js';

const router = express.Router();

// Get content by type (Public)
router.get('/:type', async (req, res) => {
  try {
    const content = await Content.findOne({ type: req.params.type });
    if (content) {
      res.json(content.data);
    } else {
      res.json({}); // Return empty object if not found so frontend doesn't break
    }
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

    res.json(content);
  } catch (error) {
    res.status(400).json({ message: 'Error saving content' });
  }
});

export default router;
