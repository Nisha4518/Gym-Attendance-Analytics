const express = require("express");
const router = express.Router();


const {
  createMember,
  getMembers,
  updateMember,
  deleteMember,
  importMembers
} = require("../controllers/memberController");

const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// Register a new member
router.post("/", createMember);

// Get all members
router.get("/", getMembers);

// Update member details
router.put("/:id", updateMember);

// Delete a member
router.delete("/:id", deleteMember);

router.post("/import", upload.single("file"), importMembers);

module.exports = router;