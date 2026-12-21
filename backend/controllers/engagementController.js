const Member = require("../models/GymMember");
const Attendance = require("../models/Attendance");

// Get member engagement and inactivity details
const getEngagementData = async (req, res) => {
  try {
    const members = await Member.find();

    const engagementData = await Promise.all(
      members.map(async (member) => {
        const lastVisit = await Attendance.findOne({
          memberId: member.id
        }).sort({ checkIn: -1 });

        let inactiveDays = null;
        let engagementStatus = "No Visits";

        if (lastVisit) {
          const today = new Date();
          const lastVisitDate = new Date(lastVisit.checkIn);

          inactiveDays = Math.floor(
            (today - lastVisitDate) / (1000 * 60 * 60 * 24)
          );

          if (inactiveDays >= 7) {
            engagementStatus = "Inactive";
          } else if (inactiveDays >= 3) {
            engagementStatus = "Moderate";
          } else {
            engagementStatus = "Active";
          }
        }

        return {
          memberId: member.id,
          memberName: member.name,
          membership: member.membership,
          lastVisit: lastVisit ? lastVisit.checkIn : null,
          inactiveDays,
          engagementStatus
        };
      })
    );

    res.status(200).json({
      count: engagementData.length,
      engagement: engagementData
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch engagement data",
      error: error.message
    });
  }
};

module.exports = { getEngagementData };