import { useState, useEffect } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Activity,
  Users,
  AlertTriangle,
  TrendingUp
} from "lucide-react";

function Engagement() {
const [members, setMembers] = useState([]);
const [attendance, setAttendance] = useState([]);
const [loading, setLoading] = useState(true);

const fetchEngagementData = async () => {
  try {
    const [membersResponse, attendanceResponse] = await Promise.all([
      API.get("/members"),
      API.get("/attendance/history")
    ]);

    setMembers(membersResponse.data.members || []);

    const records =
      attendanceResponse.data.attendance ||
      attendanceResponse.data.records ||
      [];

    setAttendance(records);

  } catch (error) {
    console.error("Engagement data error:", error);
    alert("Unable to fetch engagement data.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchEngagementData();
}, []);
const engagementData = members.map((member) => {

  const memberRecords = attendance
    .filter((record) => record.memberId === member.id)
    .sort((a, b) => {
      return new Date(b.checkIn) - new Date(a.checkIn);
    });

  const lastRecord = memberRecords[0];

  const inactiveDays = lastRecord
    ? Math.max(
        0,
        Math.floor(
          (new Date().setHours(0, 0, 0, 0) -
            new Date(lastRecord.checkIn).setHours(0, 0, 0, 0)) /
            (1000 * 60 * 60 * 24)
        )
      )
    : null;

  const status =
    inactiveDays === null || inactiveDays >= 7
      ? "Inactive"
      : inactiveDays >= 3
      ? "Moderate"
      : "Active";

  const risk =
    status === "Inactive"
      ? "High"
      : status === "Moderate"
      ? "Medium"
      : "Low";

  return {
    ...member,
    lastVisit: lastRecord
      ? new Date(lastRecord.checkIn).toLocaleDateString()
      : "No visits",
    inactiveDays: inactiveDays ?? "N/A",
    status,
    risk,
    recommendation:
      risk === "High"
        ? "Contact the member"
        : risk === "Medium"
        ? "Send a reminder"
        : "Continue regular visits"
  };
});
 
const cards = [
  {
    title: "Total Members",
    value: members.length,
    icon: Users
  },
  {
    title: "Active Members",
    value: engagementData.filter(
      (member) => member.status === "Active"
    ).length,
    icon: Activity
  },
  {
    title: "Inactive Members",
    value: engagementData.filter(
      (member) => member.status === "Inactive"
    ).length,
    icon: AlertTriangle
  },
  {
    title: "Engagement Rate",
    value: members.length > 0
      ? `${(
          (engagementData.filter(
            (member) => member.status === "Active"
          ).length / members.length) * 100
        ).toFixed(1)}%`
      : "0%",
    icon: TrendingUp
  }
];  

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1">

        <Navbar />

        <div className="p-8">

          <h1 className="text-3xl font-bold text-slate-800">
            Engagement Monitoring
          </h1>

          <p className="text-slate-500 mt-2 mb-8">
            Monitor member activity and identify inactive members.
          </p>

          {/* Statistics Cards */}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

            {cards.map((card, index) => {
              const Icon = card.icon;

              return (
                <div
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="text-slate-500">
                      {card.title}
                    </p>

                    <h2 className="text-2xl font-bold mt-2">
                      {card.value}
                    </h2>
                  </div>

                  <Icon size={32} className="text-blue-600" />
                </div>
              );
            })}

          </div>

          {/* Engagement Table */}

          <div className="bg-white rounded-xl shadow-sm p-6">

            <h2 className="text-xl font-bold mb-5">
              Member Engagement Details
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4">Member ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Last Visit</th>
                    <th className="p-4">Inactive Days</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Risk Level</th>
                    <th className="p-4">Recommendation</th>
                  </tr>
                </thead>

                <tbody>

                  {engagementData.map((member) => (

                    <tr key={member.id} className="border-b">

                      <td className="p-4">{member.id}</td>

                      <td className="p-4">{member.name}</td>

                      <td className="p-4">{member.lastVisit}</td>

                      <td className="p-4">{member.inactiveDays}</td>

                      <td className="p-4">
                        {member.status}
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          member.risk === "High"
                            ? "bg-red-100 text-red-700"
                            : member.risk === "Medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {member.risk}
                        </span>
                      </td>

                      <td className="p-4">
                        {member.recommendation}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Engagement;