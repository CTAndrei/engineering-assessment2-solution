const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cachedStats = null;
let cachedMtimeMs = null;

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const fileStats = await fs.stat(DATA_PATH);

    if (cachedStats && cachedMtimeMs === fileStats.mtimeMs) {
      return res.json(cachedStats);
    }

    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const items = JSON.parse(raw);

    const stats = {
      total: items.length,
      averagePrice: items.length
        ? items.reduce((acc, cur) => acc + cur.price, 0) / items.length
        : 0
    };

    cachedStats = stats;
    cachedMtimeMs = fileStats.mtimeMs;

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
