const Attendance = require("../models/Attendance");
const Member = require("../models/GymMember");

// 1. Member Check-in
const checkIn = async (req, res) => {
  try {
    const { memberId } = req.body;

    // Check whether member ID is provided
    if (!memberId) {
      return res.status(400).json({
        message: "Please provide member ID"
      });
    }

    // Find member in database
    const member = await Member.findOne({ id: memberId });

    if (!member) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    // Check membership status
    if (member.membership !== "Active") {
      return res.status(400).json({
        message: "Member does not have an active membership"
      });
    }

    // Prevent duplicate check-in
    const existingAttendance = await Attendance.findOne({
      memberId,
      checkOut: null
    });

    if (existingAttendance) {
      return res.status(409).json({
        message: "Member is already checked in"
      });
    }

    // Create attendance record
    const attendance = await Attendance.create({
      memberId: member.id,
      memberName: member.name,
      checkIn: new Date(),
      status: "Checked In"
    });

    res.status(201).json({
      message: "Member checked in successfully",
      attendance
    });

  } catch (error) {
    res.status(500).json({
      message: "Check-in failed",
      error: error.message
    });
  }
};

// 2. Member Check-out
const checkOut = async (req, res) => {
  try {
    const { memberId } = req.body;

    if (!memberId) {
      return res.status(400).json({
        message: "Please provide member ID"
      });
    }

    // Find active attendance record
    const attendance = await Attendance.findOne({
      memberId,
      checkOut: null
    });

    if (!attendance) {
      return res.status(404).json({
        message: "No active check-in found for this member"
      });
    }

    // Update check-out time
    attendance.checkOut = new Date();
    attendance.status = "Checked Out";

    await attendance.save();

    res.status(200).json({
      message: "Member checked out successfully",
      attendance
    });

  } catch (error) {
    res.status(500).json({
      message: "Check-out failed",
      error: error.message
    });
  }
};

// 3. Get Attendance History
const getAttendanceHistory = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find()
      .sort({ checkIn: -1 });

    res.status(200).json({
      count: attendanceRecords.length,
      attendance: attendanceRecords
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance history",
      error: error.message
    });
  }
};
module.exports = {
  checkIn,
  checkOut,
  getAttendanceHistory
};


