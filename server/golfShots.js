import express from "express";
import GolfShot from "./models/GolfShot.js";
import { authenticateToken } from "./middleware/auth.js";

const router = express.Router();

// Get all golf shots for the authenticated user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const {
      club,
      shotType,
      startDate,
      endDate,
      limit = 100,
      sort = "-date",
    } = req.query;

    const query = { userId: req.user.userId };

    // Apply filters
    if (club) query.club = club;
    if (shotType) query.shotType = shotType;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const shots = await GolfShot.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      count: shots.length,
      data: shots,
    });
  } catch (error) {
    console.error("Error fetching golf shots:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching golf shots",
      error: error.message,
    });
  }
});

// Get statistics for user's golf shots
router.get("/stats", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { club, shotType, startDate, endDate } = req.query;

    const matchQuery = { userId };
    if (club) matchQuery.club = club;
    if (shotType) matchQuery.shotType = shotType;
    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) matchQuery.date.$gte = new Date(startDate);
      if (endDate) matchQuery.date.$lte = new Date(endDate);
    }

    // Overall statistics
    const overallStats = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalShots: { $sum: 1 },
          avgDistance: { $avg: "$distance" },
          maxDistance: { $max: "$distance" },
          minDistance: { $min: "$distance" },
          avgAccuracy: { $avg: "$accuracy" },
        },
      },
    ]);

    // Stats by club
    const clubStats = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$club",
          count: { $sum: 1 },
          avgDistance: { $avg: "$distance" },
          maxDistance: { $max: "$distance" },
          minDistance: { $min: "$distance" },
          avgAccuracy: { $avg: "$accuracy" },
        },
      },
      { $sort: { avgDistance: -1 } },
    ]);

    // Stats by shot type
    const shotTypeStats = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$shotType",
          count: { $sum: 1 },
          avgDistance: { $avg: "$distance" },
          avgAccuracy: { $avg: "$accuracy" },
        },
      },
    ]);

    // Direction distribution
    const directionStats = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$direction",
          count: { $sum: 1 },
        },
      },
    ]);

    // Quality distribution
    const qualityStats = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$quality",
          count: { $sum: 1 },
        },
      },
    ]);

    // Shots over time (by month)
    const shotsOverTime = await GolfShot.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
          },
          count: { $sum: 1 },
          avgDistance: { $avg: "$distance" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      success: true,
      data: {
        overall: overallStats[0] || {},
        byClub: clubStats,
        byShotType: shotTypeStats,
        byDirection: directionStats,
        byQuality: qualityStats,
        overTime: shotsOverTime,
      },
    });
  } catch (error) {
    console.error("Error calculating statistics:", error);
    res.status(500).json({
      success: false,
      message: "Error calculating statistics",
      error: error.message,
    });
  }
});

// Get a specific golf shot
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const shot = await GolfShot.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!shot) {
      return res.status(404).json({
        success: false,
        message: "Golf shot not found",
      });
    }

    res.json({
      success: true,
      data: shot,
    });
  } catch (error) {
    console.error("Error fetching golf shot:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching golf shot",
      error: error.message,
    });
  }
});

// Create a new golf shot
router.post("/", authenticateToken, async (req, res) => {
  try {
    const shotData = {
      ...req.body,
      userId: req.user.userId,
    };

    const shot = new GolfShot(shotData);
    await shot.save();

    res.status(201).json({
      success: true,
      message: "Golf shot created successfully",
      data: shot,
    });
  } catch (error) {
    console.error("Error creating golf shot:", error);
    res.status(400).json({
      success: false,
      message: "Error creating golf shot",
      error: error.message,
    });
  }
});

// Update a golf shot
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const shot = await GolfShot.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.userId,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!shot) {
      return res.status(404).json({
        success: false,
        message: "Golf shot not found",
      });
    }

    res.json({
      success: true,
      message: "Golf shot updated successfully",
      data: shot,
    });
  } catch (error) {
    console.error("Error updating golf shot:", error);
    res.status(400).json({
      success: false,
      message: "Error updating golf shot",
      error: error.message,
    });
  }
});

// Delete a golf shot
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const shot = await GolfShot.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!shot) {
      return res.status(404).json({
        success: false,
        message: "Golf shot not found",
      });
    }

    res.json({
      success: true,
      message: "Golf shot deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting golf shot:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting golf shot",
      error: error.message,
    });
  }
});

// Bulk import golf shots
router.post("/bulk", authenticateToken, async (req, res) => {
  try {
    const { shots } = req.body;

    if (!Array.isArray(shots)) {
      return res.status(400).json({
        success: false,
        message: "Shots must be an array",
      });
    }

    const shotsWithUserId = shots.map((shot) => ({
      ...shot,
      userId: req.user.userId,
    }));

    const createdShots = await GolfShot.insertMany(shotsWithUserId, {
      ordered: false,
    });

    res.status(201).json({
      success: true,
      message: `${createdShots.length} golf shots imported successfully`,
      data: createdShots,
    });
  } catch (error) {
    console.error("Error importing golf shots:", error);
    res.status(400).json({
      success: false,
      message: "Error importing golf shots",
      error: error.message,
    });
  }
});

export default router;
