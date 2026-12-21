import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Dumbbell, Eye, EyeOff } from "lucide-react";

function Login() {
  const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  
    const handleLogin = (e) => {
  e.preventDefault();

  if (!email || !password) {
    alert("Please enter your email and password");
    return;
  }

  alert("Login successful!");

  navigate("/dashboard");
};
    

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <div className="bg-blue-600 p-3 rounded-xl text-white">
            <Dumbbell size={32} />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Gym Analytics
          </h1>

          <p className="text-slate-500 mt-2">
            Attendance & Engagement Monitoring System
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin}>

          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6 text-sm">

            <label className="flex items-center gap-2 text-slate-600">
              <input type="checkbox" className="accent-blue-600" />
              Remember me
            </label>

            <button type="button" className="text-blue-600 hover:underline">
              Forgot Password?
            </button>

          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            Sign In
          </button>

        </form>

        <p className="text-center text-xs text-slate-400 mt-8">
          © 2026 Gym Analytics. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Login;