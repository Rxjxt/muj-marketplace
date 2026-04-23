import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { Search, User, LogOut, Package, MessageCircle, Heart, Menu, X, PlusCircle, ClipboardList } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const dropdownRef = useRef(null);

    // Handle Scroll detection
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close Dropdown on Click Outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
        setDropdownOpen(false);
        setMobileMenuOpen(false);
    };

    return (
        <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-[0_4px_24px_rgba(0,0,0,0.02)]" : "bg-white/50 backdrop-blur-md md:bg-transparent md:backdrop-blur-none border-b border-transparent"}`}>
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                {/* LOGO */}
                <Link to="/" className="flex items-center gap-2 group">
                    <h1 className="text-xl font-bold tracking-tighter text-gray-900 transition-colors group-hover:text-blue-600">
                        MUJ Marketplace
                    </h1>
                </Link>

                {/* DESKTOP NAV */}
                <div className="hidden md:flex items-center gap-6">
                    <Link to="/marketplace" className="text-gray-600 hover:text-gray-900 font-medium transition duration-200 flex items-center gap-1">
                        <Search size={18} /> Browse
                    </Link>
                    <Link to="/requests" className="text-gray-600 hover:text-gray-900 font-medium transition duration-200 flex items-center gap-1">
                        <ClipboardList size={18} /> Requests
                    </Link>

                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
                            >
                                <User size={18} />
                                <span>{user.name.split(" ")[0]}</span>
                            </button>

                            {/* DROPDOWN MENU */}
                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute right-0 mt-3 w-56 bg-white border border-gray-100 rounded-xl shadow-lg py-2 overflow-hidden"
                                    >
                                        <div className="px-4 py-3 border-b border-gray-100 mb-1">
                                            <p className="text-sm text-gray-500">Signed in as</p>
                                            <p className="text-gray-900 font-medium truncate">{user.email}</p>
                                        </div>

                                        <Link to="/sell" className="flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all">
                                            <PlusCircle size={18} /> Sell Item
                                        </Link>
                                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all">
                                            <Package size={18} /> My Dashboard
                                        </Link>
                                        <Link to="/chat" className="flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all">
                                            <MessageCircle size={18} /> Messages
                                        </Link>
                                        <Link to="/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all">
                                            <Heart size={18} /> Wishlist
                                        </Link>

                                        <div className="border-t border-gray-100 mt-1 pt-1">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-red-500 hover:bg-red-50 transition-all text-left"
                                            >
                                                <LogOut size={18} /> Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium transition duration-200">
                                Login
                            </Link>
                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm"
                                >
                                    Get Started
                                </motion.button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* MOBILE MENU TOGGLE */}
                <button
                    className="md:hidden text-gray-600 hover:text-gray-900 p-2"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* MOBILE MENU */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white border-t border-gray-100 overflow-hidden shadow-2xl"
                    >
                        <div className="flex flex-col p-4 gap-2">
                            <Link to="/marketplace" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                <Search size={20} /> Browse
                            </Link>
                            <Link to="/requests" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                <ClipboardList size={20} /> Requests
                            </Link>

                            {user ? (
                                <>
                                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-2">Account</div>
                                    <Link to="/sell" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                        <PlusCircle size={20} /> Sell Item
                                    </Link>
                                    <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                        <Package size={20} /> Dashboard
                                    </Link>
                                    <Link to="/chat" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                        <MessageCircle size={20} /> Messages
                                    </Link>
                                    <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3">
                                        <Heart size={20} /> Wishlist
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 rounded-lg flex items-center gap-3 mt-2"
                                    >
                                        <LogOut size={20} /> Logout
                                    </button>
                                </>
                            ) : (
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-3 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50">
                                        Login
                                    </Link>
                                    <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 font-medium">
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
