// ==================================================
// src/pages/auth/VerifyEmail.jsx
// ==================================================
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/axios";
import AuthLayout from "../../components/auth/AuthLayout";


const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || "";
  console.log("VerifyEmail page email:", email);
  useEffect(() => {
    if (!email) {
      navigate("/register");
    }
  }, [email, navigate]);

  const [loading, setLoading] = useState(false);
 
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      await api.post("/auth/verify-otp", {
        email,
        otp: data.otp,
        purpose: "EMAIL_VERIFICATION",
      });

      toast.success("Email verified successfully");
      navigate("/login");
    } catch (error) {
      const message =
        error.response?.data?.message || "Invalid or expired OTP";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

 

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={
        email
          ? `Enter the 6-digit code sent to ${email}`
          : "Enter the 6-digit code sent to your email"
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            OTP Code
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            className={`w-full text-center tracking-[0.5em] text-lg font-semibold px-3 py-2.5 rounded-lg border ${
              errors.otp ? "border-red-400" : "border-slate-300"
            } focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900`}
            {...register("otp", {
              required: "OTP is required",
              pattern: {
                value: /^\d{6}$/,
                message: "OTP must be a 6-digit number",
              },
            })}
          />
          {errors.otp && (
            <p className="text-red-500 text-xs mt-1">{errors.otp.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
        >
          {loading ? "Verifying..." : "Verify Email"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-4">
        Wrong email?{" "}
        <Link
          to="/"
          className="text-emerald-600 font-medium hover:text-emerald-700"
        >
          Go back
        </Link>
      </p>
    </AuthLayout>
  );
};

export default VerifyEmail;