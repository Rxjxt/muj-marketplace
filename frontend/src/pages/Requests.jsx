import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";

const Requests = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);
    const [showModal, setShowModal] = useState(false);
    
    // Form state
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await api.get("/requests");
            setRequests(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCreateRequest = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await api.post("/requests", { title, category, description });
            setShowModal(false);
            setTitle("");
            setCategory("");
            setDescription("");
            fetchRequests();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to post request");
        } finally {
            setLoading(false);
        }
    };

    const handleFulfill = async (requesterId) => {
        if (!user) {
            return navigate("/login");
        }
        if (requesterId === user._id) {
            return alert("You cannot fulfill your own request.");
        }
        try {
            // Forward to chat. Our chat route handles creating or fetching a conversation.
            await api.post("/chat", { userId: requesterId });
            navigate("/chat");
        } catch (error) {
            console.error("Error creating chat:", error);
            navigate("/chat");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6 pt-24">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10">
                    <div>
                        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
                            Requests Board
                        </h1>
                        <p className="text-gray-500 mt-2">
                            Need something specific? Post an 'In Search Of' request for the campus.
                        </p>
                    </div>
                    {user && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center justify-center gap-2 bg-black text-white px-5 py-3 rounded-xl hover:bg-gray-800 transition-all shadow-sm font-medium"
                        >
                            <Plus size={18} /> Post a Request
                        </button>
                    )}
                </div>

                {/* Grid */}
                {requests.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <Search className="text-gray-400" size={28} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No active requests</h3>
                        <p className="text-gray-500 mt-1 max-w-sm">Everyone has what they need right now. Check back later or post the first request!</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {requests.map((req) => (
                            <div key={req._id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all flex flex-col h-full group">
                                <div className="mb-4">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1.5 rounded-full inline-block">
                                        {req.category}
                                    </span>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">{req.title}</h3>
                                <p className="text-gray-600 text-sm flex-grow mb-6">{req.description}</p>
                                
                                <div className="mt-auto border-t border-gray-100 pt-5 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gray-100 to-gray-200 flex items-center justify-center text-gray-700 font-bold text-sm border border-gray-300">
                                            {req.user?.name?.charAt(0)}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-900 leading-none mb-1">{req.user?.name?.split(" ")[0]}</span>
                                            <span className="text-xs text-gray-500 leading-none">Block {req.user?.hostelBlock}</span>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={() => handleFulfill(req.user._id)}
                                        className="text-white bg-blue-600 hover:bg-blue-700 font-medium px-4 py-2 rounded-xl text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                    >
                                        Fulfill
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold tracking-tight text-gray-900">New Request</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:bg-gray-100 rounded-full p-2 transition-colors">
                                <Plus className="rotate-45" size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateRequest} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">What do you need?</label>
                                <input required type="text" placeholder="e.g. Lab Coat Size M" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black transition-all" value={title} onChange={e => setTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                                <select required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black transition-all appearance-none" value={category} onChange={e => setCategory(e.target.value)}>
                                    <option value="">Select category</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Books & Study">Books & Study</option>
                                    <option value="Room Essentials">Room Essentials</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Details</label>
                                <textarea required rows="3" placeholder="When do you need it by? How much are you willing to pay/rent it for?" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-black transition-all resize-none" value={description} onChange={e => setDescription(e.target.value)} />
                            </div>
                            <div className="pt-2">
                                <button type="submit" disabled={loading} className="w-full bg-black text-white font-medium py-3.5 rounded-xl hover:bg-gray-800 focus:ring-4 focus:ring-gray-200 transition-all shadow-md">
                                    {loading ? "Posting..." : "Submit Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Requests;
