import mongoose from 'mongoose';

export const getDbStats = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    if (!db) return res.status(500).json({ message: 'DB not initialized' });
    // MongoDB stats using db.command
    const stats = await db.command({ dbStats: 1, scale: 1 });
    const totalLimit = process.env.TOTAL_STORAGE_LIMIT_BYTES ? Number(process.env.TOTAL_STORAGE_LIMIT_BYTES) : null;
    const picked = {
      db: stats.db,
      collections: stats.collections,
      objects: stats.objects,
      dataSize: stats.dataSize, // bytes
      storageSize: stats.storageSize, // bytes
      indexSize: stats.indexSize, // bytes
      avgObjSize: stats.avgObjSize,
      totalLimitBytes: totalLimit,
      usedPercent: totalLimit ? Number(((stats.storageSize / totalLimit) * 100).toFixed(2)) : null,
    };
    res.json(picked);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch DB stats', error: err.message });
  }
};
