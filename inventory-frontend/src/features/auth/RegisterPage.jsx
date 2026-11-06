import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, clearAuthError } from "./authSlice";

import {
  Smartphone,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
} from "lucide-react";

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      return;
    }

    try {
      await dispatch(registerUser(formData)).unwrap();

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
          email: formData.email,
        },
      });
    } catch (error) {
      console.error("Registration failed:", error);
    }
  };

  return (
    <main className="min-h-screen bg-ice flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl p-8 md:p-10">
        {/* Brand */}
        <div className="flex justify-center mb-5">
          <div className="bg-quantum p-3 rounded-2xl">
            <Smartphone className="text-white" size={30} />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-7">
          <h2 className="text-2xl font-bold text-ink">Create Your Account</h2>

          <p className="text-muted text-sm mt-2">
            Join us and manage your mobile shop efficiently.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Full Name
            </label>

            <div className="relative">
              <User
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                maxLength={255}
                autoComplete="name"
                className="w-full border border-slate-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-quantum/30 focus:border-quantum"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@email.com"
                required
                autoComplete="email"
                className="w-full border border-slate-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-quantum/30 focus:border-quantum"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Password
            </label>

            <div className="relative">
              <Lock
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
                autoComplete="new-password"
                className="w-full border border-slate-200 rounded-xl pl-12 pr-12 py-3 outline-none focus:ring-2 focus:ring-quantum/30 focus:border-quantum"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Confirm Password
            </label>

            <div className="relative">
              <Lock
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                autoComplete="new-password"
                className="w-full border border-slate-200 rounded-xl pl-12 pr-12 py-3 outline-none focus:ring-2 focus:ring-quantum/30 focus:border-quantum"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Validation Errors */}
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600">
              <p className="font-semibold">{error.message}</p>

              {Object.entries(error.errors || {}).map(([field, messages]) => (
                <p key={field} className="mt-1">
                  {field}: {messages.join(", ")}
                </p>
              ))}
            </div>
          )}

          {/* Password mismatch */}
          {formData.password_confirmation &&
            formData.password !== formData.password_confirmation && (
              <p className="text-red-500 text-sm">Passwords do not match.</p>
            )}

          {/* Submit */}
          <button
            type="submit"
            disabled={
              loading || formData.password !== formData.password_confirmation
            }
            className="w-full bg-quantum hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>

        {/* Login Navigation */}
        <div className="text-center mt-7">
          <p className="text-sm text-muted">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-quantum font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;
