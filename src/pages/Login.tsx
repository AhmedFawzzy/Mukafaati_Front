
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError(""); // Clear error when user types
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const loggedInUser = await login(formData.email, formData.password);
      if (loggedInUser) {
        // Navigate child users directly to tasks page
        if (loggedInUser.role === 'Child') {
          navigate("/tasks", { replace: true });
        } else {
          // Navigate parents and other users to dashboard/home
          navigate("/", { replace: true });
        }
      } else {
        setError("Invalid email or password");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-primary-50/20 font-lexend text-gray-800 flex items-center justify-center">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-lg">
        {/* Logo and Header */}
        <div className="text-center">
          <svg 
            className="mx-auto h-12 w-12 text-primary-600" 
            fill="none" 
            viewBox="0 0 48 48" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              clipRule="evenodd" 
              d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" 
              fill="currentColor" 
              fillRule="evenodd"
            />
          </svg>
          <h1 className="mt-6 text-3xl font-bold tracking-tighter text-gray-900">
            Welcome to My Reward
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Log in to manage your tasks and rewards.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email or username
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                person
              </span>
              <input
                className="w-full rounded-lg border-gray-300 bg-gray-50 py-3 pl-10 pr-4 text-gray-800 shadow-sm transition duration-150 ease-in-out focus:border-primary-500 focus:ring-primary-500 border"
                id="email"
                name="email"
                placeholder="you@example.com"
                type="text"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700" htmlFor="password">
                Password
              </label>
              <Link 
                className="text-sm font-medium text-primary-600 hover:text-primary-500" 
                to="/forgot-password"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                lock
              </span>
              <input
                className="w-full rounded-lg border-gray-300 bg-gray-50 py-3 pl-10 pr-4 text-gray-800 shadow-sm transition duration-150 ease-in-out focus:border-primary-500 focus:ring-primary-500 border"
                id="password"
                name="password"
                placeholder="••••••••"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <div>
            <button
              className="flex w-full justify-center rounded-lg bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 ease-in-out hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Logging in...
                </div>
              ) : (
                "Log in"
              )}
            </button>
          </div>
        </form>

        {/* Sign Up Link */}
        <p className="text-center text-sm text-gray-500">
          Don't have an account?{" "}
          <Link 
            className="font-medium text-primary-600 hover:text-primary-500" 
            to="/register"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
