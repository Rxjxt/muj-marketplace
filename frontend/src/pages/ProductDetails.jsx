import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { Heart, ArrowLeft, MessageCircle, Share2, MapPin, User, ShieldCheck, Wallet, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inWishlist, setInWishlist] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [buying, setBuying] = useState(false);

    useEffect(() => {
        fetchProductDetails();
    }, [id]);

    // Check if product is in wishlist
    useEffect(() => {
        if (user && user.wishlist && product) {
            setInWishlist(user.wishlist.includes(product._id));
        }
    }, [user, product]);

    const handleEscrowBuy = async () => {
        if (!user) {
            alert("Please login to buy this item");
            navigate("/login");
            return;
        }
        if (user._id === product.seller._id) {
            alert("You cannot buy your own product!");
            return;
        }

        const confirm = window.confirm(`This will reserve the item and generate a verification QR code for your meetup. You will pay ₹${product.price} physically to the seller. Continue?`);
        if (!confirm) return;

        try {
            setBuying(true);
            await api.post("/transactions/initiate", { productId: product._id });
            alert("Meetup requested! Check your Dashboard > Meetup Verification for the QR Code to show the seller.");
            navigate("/dashboard");
        } catch (error) {
            console.error("Failed to initiate escrow", error);
            alert(error.response?.data?.message || "Failed to complete purchase");
        } finally {
            setBuying(false);
        }
    };

    const handleChatWithSeller = async () => {
        if (!user) {
            alert("Please login to chat with seller");
            navigate("/login");
            return;
        }
        if (user._id === product.seller._id) {
            alert("You cannot chat with yourself!");
            return;
        }

        try {
            await api.post("/chat", {
                receiverId: product.seller._id,
                content: `👋 Hi, I'm interested in your listing: ${product.title}`,
                productId: product._id
            });

            navigate(`/chat?userId=${product.seller._id}`);
        } catch (error) {
            console.error("Failed to start chat", error);
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: product.title,
                    text: `Check out this ${product.title} on MUJ Marketplace!`,
                    url: window.location.href,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    const handleWishlist = async () => {
        if (!user) {
            alert("Please login to add to wishlist");
            return;
        }
        try {
            setWishlistLoading(true);
            const { data } = await api.post("/users/wishlist", { productId: product._id });

            // Toggle local state based on response (data is updated wishlist array)
            // But strict check: is the ID in the returned array?
            setInWishlist(data.includes(product._id));

            // Optional: Update user context if needed, but for now local UI state is enough
        } catch (error) {
            console.error("Failed to update wishlist", error);
        } finally {
            setWishlistLoading(false);
        }
    };

    const fetchProductDetails = async () => {
        try {
            const res = await api.get(`/products/${id}`);
            setProduct(res.data);
        } catch (error) {
            console.error("Failed to fetch product", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900">Loading...</div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900">Product not found.</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6">
            <div className="max-w-6xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-gray-900 mb-8 transition-colors font-medium"
                >
                    <ArrowLeft size={20} className="mr-2" /> Back
                </button>

                <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
                    {/* Image Section */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="space-y-4"
                    >
                        <div className="aspect-square bg-white rounded-[2.5rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100/60 relative group">
                            <img
                                src={product.image || product.imageUrl}
                                alt={product.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>
                    </motion.div>

                    {/* Details Section */}
                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="bg-blue-50 border border-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                                {product.category}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border border-transparent shadow-sm ${product.condition === "New" ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"
                                }`}>
                                {product.condition}
                            </span>
                        </div>

                        <h1 className="text-4xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-gray-900 via-gray-800 to-gray-600 tracking-tighter mb-4 leading-tight">
                            {product.title}
                        </h1>

                        <div className="text-5xl font-black mb-8 font-sans text-gray-900 tracking-tight">
                            ₹{product.price.toLocaleString()}
                        </div>

                        {/* Seller Info Card */}
                        <div className="bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-gray-100/80 flex items-center justify-between mb-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-tr from-gray-100 to-gray-50 shadow-inner rounded-full flex items-center justify-center text-gray-700 font-bold text-xl border border-gray-200/50">
                                    {product.seller?.name?.charAt(0) || <User size={20} />}
                                </div>
                                <div>
                                    <p className="text-base font-bold text-gray-900">{product.seller?.name || "Unknown Seller"}</p>
                                    <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5 bg-emerald-50 px-2 py-0.5 rounded-full w-fit">
                                        <ShieldCheck size={14} className="text-emerald-500" /> Verified Student
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Hostel</p>
                                <p className="text-base font-bold text-gray-900 mt-0.5">{product.seller?.hostelBlock || "N/A"}</p>
                            </div>
                        </div>

                        <div className="prose mb-10 max-w-none">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">Description</h3>
                            <p className="text-gray-700 leading-relaxed whitespace-pre-line font-light text-lg">
                                {product.description}
                            </p>
                        </div>

                        {product.isBundle && product.bundleItems && product.bundleItems.length > 0 && (
                            <div className="mb-10 bg-purple-50 p-6 rounded-2xl border border-purple-100 shadow-sm">
                                <h3 className="text-sm font-bold text-purple-700 uppercase tracking-widest mb-5 flex items-center gap-2">
                                    📦 Included in this Bundle Deal
                                </h3>
                                <div className="space-y-3">
                                    {product.bundleItems.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-purple-100 transition-colors hover:shadow-md">
                                            <CheckCircle2 size={18} className="text-purple-600 flex-shrink-0" />
                                            <span className="text-gray-900 font-medium">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {product.meetupLocation && product.meetupLocation.lat && (
                            <div className="mb-10">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <MapPin size={16} /> Campus Meetup Zone
                                </h3>
                                <div className="h-56 rounded-2xl overflow-hidden border border-gray-200 shadow-md z-0 relative">
                                    <MapContainer 
                                        center={[product.meetupLocation.lat, product.meetupLocation.lng]} 
                                        zoom={16} 
                                        scrollWheelZoom={false} 
                                        style={{ height: "100%", width: "100%", zIndex: 0 }}
                                    >
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <Marker position={[product.meetupLocation.lat, product.meetupLocation.lng]} />
                                    </MapContainer>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col gap-4 mt-auto">
                            <button
                                onClick={handleEscrowBuy}
                                disabled={buying || product.status === "sold"}
                                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
                                    product.status === "sold" 
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" 
                                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-[0_8px_30px_rgb(59,130,246,0.3)] hover:shadow-[0_12px_40px_rgb(59,130,246,0.4)] hover:-translate-y-0.5"
                                }`}
                            >
                                <Wallet size={22} />
                                <span>{product.status === "sold" ? "Item Reserved" : "Meet & Verify Item"}</span>
                            </button>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleChatWithSeller}
                                    className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold shadow-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                                >
                                    <MessageCircle size={20} />
                                    <span>Chat</span>
                                </button>
                                <button
                                    onClick={handleShare}
                                    className="bg-white border border-gray-200 text-gray-600 px-6 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm"
                                >
                                    <Share2 size={20} />
                                </button>
                                <button
                                    onClick={handleWishlist}
                                    disabled={wishlistLoading}
                                    className={`px-6 rounded-xl transition-all shadow-sm ${inWishlist ? "text-red-500 bg-red-50 border border-red-200" : "bg-white border border-gray-200 text-gray-600 hover:text-red-500 hover:bg-red-50 hover:border-red-200"
                                        }`}
                                >
                                    <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
