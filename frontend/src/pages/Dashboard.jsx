import { useState, useEffect } from "react";
import API from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Users,
  UserCheck,
  ClipboardCheck,
  UserX
} from "lucide-react";


function Dashboard() {

  const [members, setMembers] = useState([]);
const [attendance, setAttendance] = useState([]);
const [loading, setLoading] = useState(true);

const fetchDashboardData = async () => {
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
    console.error("Dashboard data error:", error);
    alert("Unable to fetch dashboard data.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchDashboardData();
}, []);

const today = new Date().toDateString();

const todayRecords = attendance.filter(
  (record) =>
    new Date(record.checkIn).toDateString() === today
);

const activeMembers = members.filter(
  (member) => member.membership === "Active"
);

const inactiveMembers = members.filter(
  (member) => member.membership === "Inactive"
);

// Convert attendance date into a JavaScript Date
const parseAttendanceDate = (dateString) => {
  if (!dateString) return null;

  const date = new Date(dateString);

  return isNaN(date.getTime()) ? null : date;
};



// Generate attendance data for the last 7 days
const attendanceData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));

  const count = attendance.filter((record) => {
    const recordDate = parseAttendanceDate(record.checkIn);
    

    return (
      recordDate &&
      recordDate.getFullYear() === date.getFullYear() &&
      recordDate.getMonth() === date.getMonth() &&
      recordDate.getDate() === date.getDate()
    );
  }).length;

  return {
    day: date.toLocaleDateString("en-US", { weekday: "short" }),
    members: count
  };
});
const stats = [
  {
    title: "Total Members",
    value: members.length,
    icon: Users,
    color: "bg-blue-100 text-blue-600"
  },
  {
    title: "Active Members",
    value: activeMembers.length,
    icon: UserCheck,
    color: "bg-green-100 text-green-600"
  },
  {
    title: "Today's Attendance",
    value: todayRecords.length,
    icon: ClipboardCheck,
    color: "bg-purple-100 text-purple-600"
  },
  {
    title: "Inactive Members",
    value: inactiveMembers.length,
    icon: UserX,
    color: "bg-red-100 text-red-600"
  }
];

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1">

        <Navbar />

        <div className="p-8">

          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Overview
          </h2>

          <p className="text-slate-500 mb-8">
            Here's what's happening in your gym today.
          </p>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {stats.map((item, index) => {

              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-sm flex items-center justify-between"
                >

                  <div>
                    <p className="text-sm text-slate-500">
                      {item.title}
                    </p>

                    <h3 className="text-3xl font-bold text-slate-800 mt-2">
                      {item.value}
                    </h3>
                  </div>

                  <div className={`p-4 rounded-xl ${item.color}`}>
                    <Icon size={28} />
                  </div>
               {/* Attendance Overview Chart */}

                </div>
              );
            })}
            

          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm mt-8">

  <div className="mb-6">
    <h2 className="text-xl font-bold text-slate-800">
      Attendance Overview
    </h2>

    <p className="text-sm text-slate-500 mt-1">
      Weekly gym attendance statistics
    </p>
  </div>

  <div className="w-full h-80">

    <ResponsiveContainer width="100%" height="100%">

      <BarChart data={attendanceData}>

        <CartesianGrid strokeDasharray="3 3" vertical={false} />

        <XAxis dataKey="day" />

        <YAxis />

        <Tooltip />

        <Bar
          dataKey="members"
          fill="#2563eb"
          radius={[6, 6, 0, 0]}
        />

      </BarChart>

    </ResponsiveContainer>

  </div>
  {/* Recent Activities */}
<div className="bg-white p-6 rounded-xl shadow-sm mt-8">

  <div className="mb-6">
    <h2 className="text-xl font-bold text-slate-800">
      Recent Activities
    </h2>

    <p className="text-sm text-slate-500 mt-1">
      Latest gym attendance records
    </p>
  </div>

  <div className="overflow-x-auto">

    <table className="w-full text-left">

      <thead>
        <tr className="border-b border-slate-200 text-slate-500 text-sm">
          <th className="py-3 px-4">Member ID</th>
          <th className="py-3 px-4">Member Name</th>
          <th className="py-3 px-4">Check-in Time</th>
          <th className="py-3 px-4">Status</th>
        </tr>
      </thead>

      <tbody>
{attendance.slice(0, 5).map((record, index) => (
  <tr key={record._id || index} className="border-b border-slate-100">

    <td className="py-4 px-4">
      {record.memberId}
    </td>

    <td className="py-4 px-4 font-medium">
      {record.memberName}
    </td>

    <td className="py-4 px-4">
      {record.checkIn
        ? new Date(record.checkIn).toLocaleTimeString()
        : "-"}
    </td>

    <td className="py-4 px-4">
      <span className={`px-3 py-1 rounded-full text-xs ${
        record.status === "Checked In"
          ? "bg-green-100 text-green-700"
          : "bg-slate-100 text-slate-600"
      }`}>
        {record.status}
      </span>
    </td>

  </tr>
))}



        {attendance.length === 0 && (
          <tr>
            <td colSpan="4" className="text-center py-6 text-slate-500">
              No recent attendance activities.
            </td>
          </tr>
        )}

      </tbody>

    </table>

  </div>

</div>
  
</div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;