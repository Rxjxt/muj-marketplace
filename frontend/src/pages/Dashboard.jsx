import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import api from "../services/api";
import Overview from "../components/dashboard/Overview";
import MyProducts from "../components/dashboard/MyProducts";
import Analytics from "../components/dashboard/Analytics";
import Settings from "../components/dashboard/Settings";
import TransactionsManager from "../components/dashboard/TransactionsManager";
import { LayoutDashboard, Package, BarChart2, Settings as SettingsIcon, LogOut, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        fetchMyProducts();
    }, []);

    const fetchMyProducts = async () => {
        try {
            const { data } = await api.get("/products/my-products");
            setProducts(data);
        } catch (error) {
            console.error("Failed to fetch my products", error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const renderContent = () => {
        switch (activeTab) {
            case "overview":
                return <Overview products={products} />;
            case "products":
                return <MyProducts products={products} setProducts={setProducts} refreshProducts={fetchMyProducts} />;
            case "transactions":
                return <TransactionsManager />;
            case "analytics":
                return <Analytics products={products} />;
            case "settings":
                return <Settings />;
            default:
                return <Overview products={products} />;
        }
    };

    const menuItems = [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "products", label: "My Listings", icon: Package },
        { id: "transactions", label: "Meetup Verification", icon: Wallet },
        { id: "analytics", label: "Analytics", icon: BarChart2 },
        { id: "settings", label: "Settings", icon: SettingsIcon },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">

            {/* Sidebar */}
            <div className="hidden md:flex flex-col w-64 bg-white/80 backdrop-blur-xl border-r border-gray-200/60 sticky top-0 h-screen shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
                <div className="p-8 border-b border-gray-100/80">
                    <h2 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-gray-900 via-gray-800 to-gray-500 flex items-center gap-2">
                        Seller Hub
                    </h2>
                </div>

                <div className="flex-1 p-5 space-y-1.5 overflow-y-auto no-scrollbar">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${activeTab === item.id
                                    ? "bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900 border border-transparent"
                                    }`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-gray-100">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 hover:border-transparent transition-all border border-transparent"
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 md:p-12 max-w-7xl mx-auto">
                <div className="mb-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">
                            {activeTab === "overview" && "Dashboard Overview"}
                            {activeTab === "products" && "My Listings"}
                            {activeTab === "transactions" && "Meetup Verification"}
                            {activeTab === "analytics" && "Performance Analytics"}
                            {activeTab === "settings" && "Account Settings"}
                        </h1>
                        <p className="text-gray-500 font-medium text-lg">
                            {activeTab === "overview" && `Welcome back, ${user?.name}`}
                            {activeTab === "products" && "Manage your active and sold listings"}
                            {activeTab === "transactions" && "Manage your delivery verifications via QR code"}
                            {activeTab === "analytics" && "Track your sales and views"}
                            {activeTab === "settings" && "Manage your profile and preferences"}
                        </p>
                    </div>
                </div>

                {renderContent()}
            </div>
        </div>
    );
};

export default Dashboard;
