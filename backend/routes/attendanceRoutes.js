const express = require("express");
const router = express.Router();

const {
  checkIn,
  checkOut,
  getAttendanceHistory
} = require("../controllers/attendanceController");

// Member Check-in
router.post("/checkin", checkIn);

// Member Check-out
router.post("/checkout", checkOut);

// Attendance History
router.get("/history", getAttendanceHistory);

module.exports = router;