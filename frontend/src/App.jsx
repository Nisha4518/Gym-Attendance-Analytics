import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import Login from "./pages/Login";
import AddMember from "./pages/AddMember";
import Attendance from "./pages/Attendance";
import Engagement from "./pages/Engagement";
import Reports from "./pages/Reports";

function App() {
  return (
    <Routes>

      <Route path="/" element={<Login />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/members" element={<Members />} />

      <Route path="/add-member" element={<AddMember />} />

      <Route path="/attendance" element={<Attendance />} />

      <Route path="/engagement" element={<Engagement />} />

      <Route path="/reports" element={<Reports />} />

      <Route path="*" element={<Navigate to="/" />} />

      

    </Routes>
  );
}

export default App;