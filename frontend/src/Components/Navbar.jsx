import { Search, Bell, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <div className="flex items-center justify-between bg-white px-8 py-4 shadow-sm">

      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          Welcome back, Admin!
        </p>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">

        {/* Search Bar */}
        <div className="flex items-center bg-slate-100 px-4 py-2 rounded-lg">
          <Search size={18} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 w-40"
          />
        </div>

        {/* Notification */}
        <Bell size={22} className="text-slate-600 cursor-pointer" />

        {/* Admin Profile */}
        <div className="flex items-center gap-2">
          <UserCircle size={32} className="text-blue-600" />
          <div>
            <p className="font-semibold text-slate-800 text-sm">
              Admin
            </p>
            <p className="text-xs text-slate-500">
              Gym Manager
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Navbar;