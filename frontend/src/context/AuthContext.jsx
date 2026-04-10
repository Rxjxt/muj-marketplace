import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const storedUser = localStorage.getItem("user");
            return storedUser ? JSON.parse(storedUser) : null;
        } catch (error) {
            console.error("AuthContext: Failed to parse user from localStorage", error);
            return null;
        }
    });
    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        try {
            setLoading(true);
            const { data } = await api.post("/auth/login", { email, password });
            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            return data;
        } finally {
            setLoading(false);
        }
    };

    const register = async (name, email, password, hostelBlock) => {
        try {
            setLoading(true);
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password,
                hostelBlock,
            });
            // Don't set user here, just return data (which contains message)
            return data;
        } finally {
            setLoading(false);
        }
    };

    const verifyRegistrationOTP = async (email, otp) => {
        try {
            setLoading(true);
            const { data } = await api.post("/auth/verify-otp", {
                email,
                otp,
            });
            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            return data;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
    };

    return (
        <AuthContext.Provider value={{ user, login, register, verifyRegistrationOTP, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
