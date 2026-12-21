import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { Search, LogIn, LogOut } from "lucide-react";
import API from "../services/api";

function Attendance() {

const [search, setSearch] = useState("");

const [members, setMembers] = useState([]);
const [attendance, setAttendance] = useState([]);
const [loading, setLoading] = useState(true);

// Fetch members and attendance from MongoDB
const fetchAttendanceData = async () => {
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
    console.error("Attendance fetch error:", error);
    alert("Unable to fetch attendance data from the database.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchAttendanceData();
}, []);

// Check-in member using MongoDB
const handleCheckIn = async (member) => {
  try {
    await API.post("/attendance/checkin", {
      memberId: member.id
    });

    alert("Member checked in successfully!");

    await fetchAttendanceData();

  } catch (error) {
    console.error("Check-in error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to check in member."
    );
  }
};

// Check-out member using MongoDB
const handleCheckOut = async (memberId) => {
  try {
    await API.post("/attendance/checkout", {
      memberId: memberId
    });

    alert("Member checked out successfully!");

    await fetchAttendanceData();

  } catch (error) {
    console.error("Check-out error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to check out member."
    );
  }
};


  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-8">

          <h1 className="text-3xl font-bold text-gray-800">
            Attendance Management
          </h1>

          <p className="text-gray-500 mt-2">
            Manage gym member check-ins and check-outs.
          </p>

          {/* Search Bar */}
          <div className="mt-8 relative max-w-md">

            <Search className="absolute left-3 top-3 text-gray-400" size={20} />

            <input
              type="text"
              placeholder="Search by member name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg"
            />

          </div>

          {/* Member Table */}
          <div className="bg-white mt-6 rounded-xl shadow overflow-hidden">

            <table className="w-full text-left">

              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4">Member ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>

                {members
                  .filter((member) =>
                    member.name.toLowerCase().includes(search.toLowerCase()) ||
                    member.id.toLowerCase().includes(search.toLowerCase())
                  )
                  .map((member) => {

const record = attendance.find(
  (item) =>
    item.memberId === member.id &&
    item.checkOut === null
);


                    return (
                      <tr key={member.id} className="border-t">

                        <td className="p-4">{member.id}</td>

                        <td className="p-4">{member.name}</td>

                        <td className="p-4">
{!record ? (

                        
                            <button
  onClick={() => handleCheckIn(member)}
  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
>
  <LogIn size={16} className="inline mr-2" />
  Check In
</button>
                          ) : (

                           <button
  onClick={() => handleCheckOut(member.id)}
  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
>
  <LogOut size={16} className="inline mr-2" />
  Check Out
</button>

                          )}

                        </td>

                        <td className="p-4">
                          {record ? "Checked In" : "Not Checked In"}
                    
                        </td>

                      </tr>
                    );
                  })}

              </tbody>

            </table>

          </div>
          
{/* Attendance History */}
<div className="mt-8 bg-white rounded-xl shadow-sm p-6">

  <h2 className="text-xl font-bold text-slate-800 mb-5">
    Attendance History
  </h2>

  <div className="overflow-x-auto">
    <table className="w-full text-left">

      <thead>
        <tr className="border-b bg-slate-50">
          <th className="p-4">Member ID</th>
          <th className="p-4">Name</th>
          <th className="p-4">Date</th>
          <th className="p-4">Check-in</th>
          <th className="p-4">Check-out</th>
          <th className="p-4">Status</th>
        </tr>
      </thead>

     <tbody>
      {attendance.map((record, index) => {
  const matchedMember = members.find(
    (member) => member.id === record.memberId
  );

  const checkInDate = new Date(record.checkIn);

  return (
    <tr key={record._id || index}>
      <td>{record.memberId}</td>
      <td>{record.memberName || matchedMember?.name || "Unknown"}</td>
      <td>{checkInDate.toLocaleDateString()}</td>
      <td>{checkInDate.toLocaleTimeString()}</td>
      <td>
        {record.checkOut
          ? new Date(record.checkOut).toLocaleTimeString()
          : "Not checked out"}
      </td>
      <td>{record.status}</td>
    </tr>
  );
})}
 

  {attendance.length === 0 && (
    <tr>
      <td colSpan="6" className="text-center p-6 text-slate-500">
        No attendance records available.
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
  );
}

export default Attendance;