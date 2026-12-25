const Member = require("../models/GymMember");
const XLSX = require("xlsx");

// 1. Register a new gym member
const createMember = async (req, res) => {
  try {
    const {
      id,
      name,
      email,
      phone,
      membership,
      startDate,
      endDate
    } = req.body;

    if (!id || !name || !email || !phone || !startDate || !endDate) {
      return res.status(400).json({
        message: "Please provide all required member details"
      });
    }

    const existingMember = await Member.findOne({
      $or: [{ id }, { email }]
    });

    if (existingMember) {
      return res.status(409).json({
        message: "Member ID or email already exists"
      });
    }

    const newMember = await Member.create({
      id,
      name,
      email,
      phone,
      membership,
      startDate,
      endDate
    });

    res.status(201).json({
      message: "Member registered successfully",
      member: newMember
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to register member",
      error: error.message
    });
  }
};


// 2. Get all gym members
const getMembers = async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: members.length,
      members
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch members",
      error: error.message
    });
  }
};

// Update gym member details
const updateMember = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedMember = await Member.findOneAndUpdate(
      { id },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedMember) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    res.status(200).json({
      message: "Member details updated successfully",
      member: updatedMember
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update member",
      error: error.message
    });
  }
};

// 4. Delete a gym member
const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMember = await Member.findOneAndDelete({ id });

    if (!deletedMember) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    res.status(200).json({
      message: "Member deleted successfully",
      member: deletedMember
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete member",
      error: error.message
    });
  }
};

// 5. Bulk import gym members
const importMembers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a CSV or Excel file"
      });
    }

    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
      cellDates: true
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const members = XLSX.utils.sheet_to_json(sheet, {
      defval: ""
    });

    if (members.length === 0) {
      return res.status(400).json({
        message: "The uploaded file is empty"
      });
    }

    const validMembers = [];
    const errors = [];

    for (const member of members) {
      const { id, name, email, phone, membership, startDate, endDate } = member;

      if (!id || !name || !email || !phone || !startDate || !endDate) {
        errors.push({
          member: id || name || "Unknown",
          message: "Missing required details"
        });
        continue;
      }

      const existing = await Member.findOne({
        $or: [{ id: String(id) }, { email: String(email) }]
      });

      if (existing) {
        errors.push({
          member: id,
          message: "Member ID or email already exists"
        });
        continue;
      }

      validMembers.push({
        id: String(id),
        name,
        email,
        phone: String(phone),
        membership: membership || "Active",
        startDate,
        endDate
      });
    }

    let importedMembers = [];

    if (validMembers.length > 0) {
      importedMembers = await Member.insertMany(validMembers);
    }

    res.status(200).json({
      message: "Bulk import completed",
      importedCount: importedMembers.length,
      skippedCount: errors.length,
      errors
    });

  } catch (error) {
    res.status(500).json({
      message: "Bulk import failed",
      error: error.message
    });
  }
};

// Export all controllers

module.exports = {
  createMember,
  getMembers,
  updateMember,
  deleteMember,
  importMembers
};


