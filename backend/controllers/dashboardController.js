const Member = require("../models/GymMember");
const Attendance = require("../models/Attendance");

// Dashboard Statistics
const getDashboardStats = async (req, res) => {
  try {

    // Total Members
    const totalMembers = await Member.countDocuments();

    // Active Members
    const activeMembers = await Member.countDocuments({
      membership: "Active"
    });

    // Inactive Members
    const inactiveMembers = await Member.countDocuments({
      membership: "Inactive"
    });

    // Today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's Attendance
    const todayAttendance = await Attendance.countDocuments({
      checkIn: {
        $gte: today,
        $lt: tomorrow
      }
    });

    // Recent Attendance
    const recentAttendance = await Attendance.find()
      .sort({ checkIn: -1 })
      .limit(5);

    res.status(200).json({
      totalMembers,
      activeMembers,
      inactiveMembers,
      todayAttendance,
      recentAttendance
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};