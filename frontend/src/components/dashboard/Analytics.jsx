import {
    PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
} from "recharts";
import { BarChart2 } from "lucide-react";

const COLORS = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const Analytics = ({ products = [] }) => {
    const safeProducts = Array.isArray(products) ? products : [];

    const categoryData = Object.values(
        safeProducts.reduce((acc, p) => {
            const cat = p.category || "Other";
            acc[cat] = acc[cat] || { name: cat, value: 0 };
            acc[cat].value += 1;
            return acc;
        }, {})
    );

    // Calculate Revenue Over Time
    const revenueData = Object.values(
        safeProducts
            .filter(p => p.status === "sold")
            .reduce((acc, p) => {
                const date = new Date(p.updatedAt || p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                acc[date] = acc[date] || { name: date, value: 0 };
                acc[date].value += (Number(p.price) || 0);
                return acc;
            }, {})
    ).reverse(); // Sort by date if needed, or rely on array order from backend

    return (
        <div className="grid lg:grid-cols-2 gap-8 mt-12">
            {/* Category Distribution */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-semibold mb-6 text-gray-900">Category Distribution</h3>
                <div className="h-72">
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    fill="#8884d8"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {categoryData.map((_, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-gray-400">
                            No products listed yet
                        </div>
                    )}
                </div>
            </div>

            {/* Revenue Trends */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-semibold mb-6 text-gray-900">Revenue Over Time</h3>
                <div className="h-72">
                    {revenueData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value) => [`₹${value}`, "Revenue"]}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    dot={{ fill: '#2563eb', strokeWidth: 2, r: 4, stroke: '#fff' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <BarChart2 size={32} className="mb-2 opacity-50" />
                            <p>No sales data to display yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Analytics;
