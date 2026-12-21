import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useState, useEffect } from "react";
import API from "../services/api";


import {
  FileSpreadsheet,
  Users,
  ClipboardCheck,
  UserCheck,
  UserX,
  Download,
  CalendarDays,
  RotateCcw
} from "lucide-react";

import * as XLSX from "xlsx";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

function Reports() {

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
const [members, setMembers] = useState([]);
const [attendance, setAttendance] = useState([]);
const [loading, setLoading] = useState(true);

const fetchReportsData = async () => {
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
    console.error("Reports data error:", error);
    alert("Unable to fetch reports data.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchReportsData();
}, []);


  const activeMembers = members.filter(
    member => member.membership === "Active"
  );

  const inactiveMembers = members.filter(
    member => member.membership === "Inactive"
  );
  // Calculate membership percentages
const totalMembers = members.length;
const activePercentage = totalMembers > 0
  ? ((activeMembers.length / totalMembers) * 100).toFixed(1)
  : "0.0";

const inactivePercentage = totalMembers > 0
  ? ((inactiveMembers.length / totalMembers) * 100).toFixed(1)
  : "0.0";

  // Convert attendance date into YYYY-MM-DD format
  const parseAttendanceDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Filter attendance based on selected dates
const filteredAttendance = attendance.filter((record) => {
  const recordDate = parseAttendanceDate(record.checkIn);

  if (!recordDate) return false;

  const afterStartDate = !startDate || recordDate >= startDate;
  const beforeEndDate = !endDate || recordDate <= endDate;

  return afterStartDate && beforeEndDate;
});

// Prepare attendance data for the chart
const attendanceChartData = Object.entries(
  filteredAttendance.reduce((result, record) => {
    const date = parseAttendanceDate(record.checkIn);
   
   

    if (date) {
      result[date] = (result[date] || 0) + 1;
    }

    return result;
  }, {})
)
  .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
  .map(([date, count]) => ({
    date: new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short"
    }),
    attendance: count
  }));

  const invalidDateRange =
    startDate && endDate && startDate > endDate;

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
      title: "Inactive Members",
      value: inactiveMembers.length,
      icon: UserX,
      color: "bg-red-100 text-red-600"
    },
    {
      title: "Total Attendance",
      value: attendance.length,
      icon: ClipboardCheck,
      color: "bg-purple-100 text-purple-600"
    }
  ];

  // Export all members
  const exportMembers = () => {

    const worksheet = XLSX.utils.json_to_sheet(members);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Members"
    );

    XLSX.writeFile(
      workbook,
      "Gym_Members_Report.xlsx"
    );

  };

  // Export filtered attendance
  const exportAttendance = () => {

    if (invalidDateRange) {
      alert("Please select a valid date range.");
      return;
    }

    if (filteredAttendance.length === 0) {
      alert("No attendance records found for the selected dates.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(filteredAttendance);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Attendance"
    );

    XLSX.writeFile(
      workbook,
      "Gym_Attendance_Report.xlsx"
    );

  };

  // Reset date filters
  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  return (

    <div className="flex min-h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1">

        <Navbar />

        <div className="p-8">

          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Reports & Analytics
          </h2>

          <p className="text-slate-500 mb-8">
            Monitor gym membership and attendance performance.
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

                </div>

              );

            })}

          </div>

          {/* Attendance Date Filters */}

          <div className="bg-white rounded-xl shadow-sm p-6 mt-8">

            <div className="flex items-center gap-2 mb-5">

              <CalendarDays className="text-blue-600" size={24} />

              <h3 className="text-xl font-bold text-slate-800">
                Attendance Date Filters
              </h3>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              <div className="flex items-end">

                <button
                  onClick={resetFilters}
                  className="flex items-center justify-center gap-2 bg-slate-200 text-slate-700 px-5 py-3 rounded-lg hover:bg-slate-300 w-full"
                >
                  <RotateCcw size={18} />
                  Reset Filters
                </button>

              </div>

            </div>

            {invalidDateRange && (

              <p className="text-red-600 text-sm mt-4">
                Please select a valid date range.
              </p>

            )}

            <div className="mt-5 bg-blue-50 p-4 rounded-lg">

              <p className="text-blue-700 font-medium">
                Filtered Attendance Records: {invalidDateRange ? 0 : filteredAttendance.length}
              </p>

            </div>

          </div>
{/* Attendance Analytics Chart */}

<div className="bg-white rounded-xl shadow-sm p-6 mt-8">

  <h3 className="text-xl font-bold text-slate-800 mb-2">
    Attendance Analytics
  </h3>

  <p className="text-sm text-slate-500 mb-6">
    Visualize gym attendance based on the selected date range.
  </p>

  {invalidDateRange ? (

    <p className="text-red-500 text-center py-10">
      Please select a valid date range.
    </p>

  ) : attendanceChartData.length === 0 ? (

    <p className="text-slate-500 text-center py-10">
      No attendance data available for the selected dates.
    </p>

  ) : (

    <ResponsiveContainer width="100%" height={300}>

      <BarChart data={attendanceChartData}>

        <CartesianGrid strokeDasharray="3 3" />

        <XAxis dataKey="date" />

        <YAxis allowDecimals={false} />

        <Tooltip />

        <Bar
          dataKey="attendance"
          fill="#2563eb"
          radius={[6, 6, 0, 0]}
        />

      </BarChart>

    </ResponsiveContainer>

  )}

</div>
          {/* Export Reports */}

          {/* Membership Summary */}

<div className="bg-white rounded-xl shadow-sm p-6 mt-8">

  <h3 className="text-xl font-bold text-slate-800 mb-2">
    Membership Summary
  </h3>

  <p className="text-sm text-slate-500 mb-6">
    Overview of active and inactive gym memberships.
  </p>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

    {/* Active Membership */}

    <div className="border border-green-200 bg-green-50 rounded-xl p-6">

      <div className="flex justify-between items-center mb-3">

        <h4 className="font-semibold text-green-700">
          Active Members
        </h4>

        <UserCheck className="text-green-600" size={25} />

      </div>

      <h2 className="text-3xl font-bold text-green-700">
        {activePercentage}%
      </h2>

      <p className="text-sm text-green-600 mt-1">
        {activeMembers.length} out of {totalMembers} members
      </p>

      <div className="w-full bg-green-200 rounded-full h-3 mt-4">

        <div
          className="bg-green-600 h-3 rounded-full"
          style={{ width: `${activePercentage}%` }}
        />

      </div>

    </div>

    {/* Inactive Membership */}

    <div className="border border-red-200 bg-red-50 rounded-xl p-6">

      <div className="flex justify-between items-center mb-3">

        <h4 className="font-semibold text-red-700">
          Inactive Members
        </h4>

        <UserX className="text-red-600" size={25} />

      </div>

      <h2 className="text-3xl font-bold text-red-700">
        {inactivePercentage}%
      </h2>

      <p className="text-sm text-red-600 mt-1">
        {inactiveMembers.length} out of {totalMembers} members
      </p>

      <div className="w-full bg-red-200 rounded-full h-3 mt-4">

        <div
          className="bg-red-600 h-3 rounded-full"
          style={{ width: `${inactivePercentage}%` }}
        />

      </div>

    </div>

  </div>

</div>

          <div className="bg-white rounded-xl shadow-sm p-6 mt-8">

            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Download Reports
            </h3>

            <p className="text-sm text-slate-500 mb-6">
              Export your gym data for further analysis.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Member Report */}

              <div className="border border-slate-200 rounded-xl p-6">

                <div className="flex items-center gap-3 mb-4">

                  <FileSpreadsheet className="text-green-600" size={28} />

                  <div>

                    <h4 className="font-semibold text-slate-800">
                      Member Report
                    </h4>

                    <p className="text-sm text-slate-500">
                      Download member information.
                    </p>

                  </div>

                </div>

                <button
                  onClick={exportMembers}
                  className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700"
                >
                  <Download size={18} />
                  Export Members
                </button>

              </div>

              {/* Attendance Report */}

              <div className="border border-slate-200 rounded-xl p-6">

                <div className="flex items-center gap-3 mb-4">

                  <FileSpreadsheet className="text-green-600" size={28} />

                  <div>

                    <h4 className="font-semibold text-slate-800">
                      Attendance Report
                    </h4>

                    <p className="text-sm text-slate-500">
                      Download attendance history based on selected dates.
                    </p>

                  </div>

                </div>

                <button
                  onClick={exportAttendance}
                  disabled={invalidDateRange}
                  className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:bg-slate-400"
                >
                  <Download size={18} />
                  Export Attendance
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Reports;