import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, Home, Key } from "lucide-react";

const Register = () => {
    const { register, verifyRegistrationOTP, loading } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        hostelBlock: "",
        otp: "",
    });

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(
                form.name,
                form.email,
                form.password,
                form.hostelBlock
            );
            setStep(2);
        } catch (error) {
            console.error("Registration Error:", error);
            alert(error.response?.data?.message || "Registration failed");
        }
    };

    const handleVerifySubmit = async (e) => {
        e.preventDefault();
        try {
            await verifyRegistrationOTP(form.email, form.otp);
            navigate("/dashboard");
        } catch (error) {
            console.error("Verification Error:", error);
            alert(error.response?.data?.message || "Verification failed");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
                        {step === 1 ? "Create an account" : "Verify your email"}
                    </h1>
                    <p className="text-gray-500 mt-2 text-sm">
                        {step === 1 
                            ? "Join the campus marketplace today" 
                            : `We sent a verification code to ${form.email}`}
                    </p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                        {[
                            { field: "name", label: "Full Name", icon: User, placeholder: "John Doe", type: "text" },
                            { field: "email", label: "Email Address", icon: Mail, placeholder: "name@gmail.com", type: "email" },
                            { field: "hostelBlock", label: "Hostel Block", icon: Home, placeholder: "e.g. B1", type: "text" },
                            { field: "password", label: "Password", icon: Lock, placeholder: "••••••••", type: "password" },
                        ].map(({ field, label, icon: Icon, placeholder, type }) => (
                            <div key={field}>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    {label}
                                </label>
                                <div className="relative">
                                    <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type={type}
                                        required
                                        placeholder={placeholder}
                                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                        value={form[field]}
                                        onChange={(e) =>
                                            setForm({ ...form, [field]: e.target.value })
                                        }
                                    />
                                </div>
                            </div>
                        ))}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? "Creating account..." : "Continue"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifySubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Verification Code
                            </label>
                            <div className="relative">
                                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter 6-digit code"
                                    className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
                                    value={form.otp}
                                    onChange={(e) =>
                                        setForm({ ...form, otp: e.target.value })
                                    }
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="w-full text-sm text-gray-500 hover:text-black py-2 mt-2"
                        >
                            Change Email
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? "Verifying..." : "Verify & Create Account"}
                        </button>
                    </form>
                )}

                <div className="mt-8 pt-6 border-t border-gray-50 text-center">
                    <p className="text-sm text-gray-500">
                        Already have an account?{" "}
                        <Link to="/login" className="text-black font-medium hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
