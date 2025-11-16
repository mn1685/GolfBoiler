import mongoose from "mongoose";

const golfShotSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    club: {
      type: String,
      required: true,
      enum: [
        "Driver",
        "3 Wood",
        "5 Wood",
        "7 Wood",
        "2 Iron",
        "3 Iron",
        "4 Iron",
        "5 Iron",
        "6 Iron",
        "7 Iron",
        "8 Iron",
        "9 Iron",
        "PW",
        "GW",
        "SW",
        "LW",
        "Putter",
        "Hybrid",
      ],
    },
    shotType: {
      type: String,
      required: true,
      enum: ["Drive", "Approach", "Chip", "Pitch", "Bunker", "Putt"],
    },
    distance: {
      type: Number,
      required: true,
      min: 0,
    },
    targetDistance: {
      type: Number,
      min: 0,
    },
    accuracy: {
      type: Number, // Distance from target in yards/meters
      min: 0,
    },
    direction: {
      type: String,
      enum: ["Straight", "Left", "Right", "Pull", "Push", "Hook", "Slice"],
      default: "Straight",
    },
    lie: {
      type: String,
      enum: ["Fairway", "Rough", "Tee", "Bunker", "Green", "Fringe"],
    },
    courseName: {
      type: String,
    },
    holeNumber: {
      type: Number,
      min: 1,
      max: 18,
    },
    weather: {
      type: String,
      enum: ["Sunny", "Cloudy", "Rainy", "Windy", "Cold", "Hot"],
    },
    windSpeed: {
      type: Number, // mph
      min: 0,
    },
    temperature: {
      type: Number, // fahrenheit
    },
    elevation: {
      type: Number, // feet above/below target (positive = uphill)
    },
    carry: {
      type: Number, // carry distance
      min: 0,
    },
    roll: {
      type: Number, // roll distance
      min: 0,
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    quality: {
      type: String,
      enum: ["Excellent", "Good", "Average", "Poor"],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient querying
golfShotSchema.index({ userId: 1, date: -1 });
golfShotSchema.index({ userId: 1, club: 1 });
golfShotSchema.index({ userId: 1, shotType: 1 });

// Virtual for total distance
golfShotSchema.virtual("totalDistance").get(function () {
  return (this.carry || 0) + (this.roll || 0);
});

// Method to calculate accuracy percentage
golfShotSchema.methods.getAccuracyPercentage = function () {
  if (!this.targetDistance || this.targetDistance === 0) return null;
  const distanceError = Math.abs(this.distance - this.targetDistance);
  return Math.max(0, 100 - (distanceError / this.targetDistance) * 100);
};

export default mongoose.model("GolfShot", golfShotSchema);
