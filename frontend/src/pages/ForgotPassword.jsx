import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Key, Lock, CheckCircle } from "lucide-react";
import api from "../services/api";

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: email, 2: OTP + new pass, 3: success
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await api.post("/auth/forgot-password", { email });
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send OTP. Check the email and try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        setLoading(true);
        try {
            await api.post("/auth/reset-password", { email, otp, newPassword });
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired OTP.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">

                {/* Step 1: Enter Email */}
                {step === 1 && (
                    <>
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Forgot password?</h1>
                            <p className="text-gray-500 mt-2 text-sm">
                                Enter your email and we'll send you a reset code.
                            </p>
                        </div>
                        <form onSubmit={handleSendOTP} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="email"
                                        required
                                        placeholder="name@gmail.com"
                                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            {error && <p className="text-red-500 text-sm">{error}</p>}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                            >
                                {loading ? "Sending code..." : "Send reset code"}
                            </button>
                        </form>
                    </>
                )}

                {/* Step 2: OTP + New Password */}
                {step === 2 && (
                    <>
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Reset your password</h1>
                            <p className="text-gray-500 mt-2 text-sm">
                                Enter the code sent to <span className="font-medium text-gray-700">{email}</span> and choose a new password.
                            </p>
                        </div>
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Verification Code</label>
                                <div className="relative">
                                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        required
                                        placeholder="6-digit code"
                                        maxLength={6}
                                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                            {error && <p className="text-red-500 text-sm">{error}</p>}
                            <button
                                type="button"
                                onClick={() => { setStep(1); setError(""); }}
                                className="w-full text-sm text-gray-500 hover:text-black py-2"
                            >
                                Change email
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? "Resetting..." : "Reset password"}
                            </button>
                        </form>
                    </>
                )}

                {/* Step 3: Success */}
                {step === 3 && (
                    <div className="text-center py-6">
                        <CheckCircle className="mx-auto mb-4 text-green-500" size={48} strokeWidth={1.5} />
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Password reset!</h1>
                        <p className="text-gray-500 text-sm mb-8">
                            Your password has been updated successfully. You can now log in with your new password.
                        </p>
                        <button
                            onClick={() => navigate("/login")}
                            className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm"
                        >
                            Go to Login
                        </button>
                    </div>
                )}

                {step !== 3 && (
                    <div className="mt-8 pt-6 border-t border-gray-50 text-center">
                        <p className="text-sm text-gray-500">
                            Remember your password?{" "}
                            <Link to="/login" className="text-black font-medium hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
