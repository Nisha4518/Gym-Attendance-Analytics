const Member = require("../models/GymMember");
const Attendance = require("../models/Attendance");

// Get report data
const getReportData = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let attendanceFilter = {};

    if (startDate || endDate) {
      attendanceFilter.checkIn = {};

      if (startDate) {
        attendanceFilter.checkIn.$gte = new Date(startDate);
      }

      if (endDate) {
        const nextDay = new Date(endDate);
        nextDay.setDate(nextDay.getDate() + 1);

        attendanceFilter.checkIn.$lt = nextDay;
      }
    }

    const totalMembers = await Member.countDocuments();

    const activeMembers = await Member.countDocuments({
      membership: "Active"
    });

    const inactiveMembers = await Member.countDocuments({
      membership: "Inactive"
    });

    const attendanceRecords = await Attendance.find(attendanceFilter)
      .sort({ checkIn: -1 });

    res.status(200).json({
      summary: {
        totalMembers,
        activeMembers,
        inactiveMembers,
        totalVisits: attendanceRecords.length
      },
      attendanceRecords
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to generate report",
      error: error.message
    });
  }
};

module.exports = { getReportData };