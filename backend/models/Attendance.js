const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    memberId: {
      type: String,
      required: true
    },

    memberName: {
      type: String,
      required: true
    },

    checkIn: {
      type: Date,
      required: true,
      default: Date.now
    },

    checkOut: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Checked In", "Checked Out"],
      default: "Checked In"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Attendance", attendanceSchema);