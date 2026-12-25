import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Activity,
  BarChart3,
  CalendarCheck,
  FileSpreadsheet,
  LogOut
} from "lucide-react";

function Sidebar() {
  return (
    <div className="w-64 min-h-screen bg-slate-900 text-white p-5">

      <h1 className="text-2xl font-bold mb-10">
        Gym Analytics
      </h1>

      <nav className="space-y-3">
         

  <NavLink
    to="/dashboard"
    className={({ isActive }) =>
      `flex items-center gap-3 p-3 rounded-lg ${
        isActive ? "bg-blue-600" : "hover:bg-slate-700"
      }`
    }
  >
    <LayoutDashboard size={20} />
    <span>Dashboard</span>
  </NavLink>

  <NavLink
    to="/members"
    className={({ isActive }) =>
      `flex items-center gap-3 p-3 rounded-lg ${
        isActive ? "bg-blue-600" : "hover:bg-slate-700"
      }`
    }
  >
    <Users size={20} />
    <span>Members</span>
  </NavLink>

  <NavLink
  to="/attendance"
  className={({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-gray-300 hover:bg-gray-700"
    }`
  }
>
  <CalendarCheck size={20} />
  Attendance
</NavLink>
  

 <NavLink
  to="/engagement"
  className={({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-lg cursor-pointer ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-slate-300 hover:bg-slate-700"
    }`
  }
>
  <Activity size={20} />
  <span>Engagement</span>
</NavLink>
 
 <NavLink
  to="/reports"
  className={({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-lg cursor-pointer ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-slate-300 hover:bg-slate-700"
    }`
  }
>
  <FileSpreadsheet size={20} />
  <span>Reports</span>
</NavLink>

      </nav>

      <div className="mt-16 flex items-center gap-3 p-3 hover:bg-slate-700 rounded-lg cursor-pointer">
        <LogOut size={20} />
        <span>Logout</span>
      </div>

    </div>
  );
}

export default Sidebar;