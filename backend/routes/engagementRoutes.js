const express = require("express");
const router = express.Router();

const {
  getEngagementData
} = require("../controllers/engagementController");

router.get("/", getEngagementData);

module.exports = router;