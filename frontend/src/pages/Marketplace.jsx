import { useEffect, useState } from "react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import { Search, Filter, ShoppingBag, Map } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const categories = [
    "All",
    "Room Essentials",
    "Books & Study",
    "Electronics",
    "Other",
];

const Marketplace = () => {
    const [products, setProducts] = useState([]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("grid"); // "grid" | "map"

    // Debounce search input
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);
        return () => clearTimeout(handler);
    }, [search]);

    useEffect(() => {
        fetchProducts();
    }, [activeCategory, debouncedSearch]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const params = {
                limit: 50, // Increase limit for now
            };

            if (activeCategory !== "All") params.category = activeCategory;
            if (debouncedSearch) params.keyword = debouncedSearch;

            const { data } = await api.get("/products", { params });
            setProducts(data.products || []);
        } catch (err) {
            console.error("Failed to fetch products", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6 mt-10">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-gray-900 via-gray-800 to-gray-500 mb-4 pb-2">
                        Marketplace
                    </h1>
                    <p className="text-gray-500 font-medium text-lg max-w-xl mx-auto">
                        Buy and sell everything from books to electronics anywhere on campus with interactive maps and escrow safety.
                    </p>
                </div>

                {/* Search & Filter Section */}
                <div className="bg-white/80 backdrop-blur-xl rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 p-2 mb-10 max-w-4xl mx-auto flex flex-col md:flex-row gap-2 transition-all hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)]">
                    <div className="relative flex-1">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={22} />
                        <input
                            type="text"
                            placeholder="Search for items..."
                            className="w-full h-14 rounded-full pl-14 pr-4 bg-transparent outline-none text-gray-900 font-medium placeholder-gray-400"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    {/* Categories (Desktop) */}
                    <div className="hidden md:flex items-center gap-2 overflow-x-auto no-scrollbar px-3 border-l border-gray-100">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeCategory === cat
                                    ? "bg-gray-900 text-white shadow-md shadow-gray-900/20"
                                    : "text-gray-500 hover:bg-white hover:text-gray-900 hover:shadow-sm"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Categories (Mobile) */}
                <div className="md:hidden flex overflow-x-auto pb-4 gap-2 mb-6 no-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap border transition-all ${activeCategory === cat
                                ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                                : "bg-white text-gray-600 border-gray-200"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* View Mode Toggle */}
                <div className="flex justify-end mb-6 px-4">
                    <button
                        onClick={() => setViewMode(prev => prev === "grid" ? "map" : "grid")}
                        className="flex items-center gap-2 bg-white/80 backdrop-blur-md text-gray-800 border border-white/60 px-6 py-3 rounded-full text-sm font-bold hover:bg-white transition-all shadow-[0_4px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-0.5"
                    >
                        {viewMode === "grid" ? <><Map size={18} /> Campus Map View</> : <><ShoppingBag size={18} /> Grid List View</>}
                    </button>
                </div>

                {/* Content Area */}
                {viewMode === "map" ? (
                    <div className="h-[650px] rounded-3xl overflow-hidden border border-gray-200 shadow-md z-0 relative">
                        <MapContainer center={[26.843, 75.565]} zoom={15.5} style={{ height: "100%", width: "100%", zIndex: 0 }}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {products.filter(p => p.meetupLocation && p.meetupLocation.lat).map(product => (
                                <Marker 
                                    key={product._id} 
                                    position={[product.meetupLocation.lat, product.meetupLocation.lng]}
                                >
                                    <Popup>
                                        <div className="p-2 min-w-[160px] bg-white border-none text-gray-900 rounded-lg">
                                            <img src={product.imageUrl || product.image} alt={product.title} className="w-full h-28 object-cover rounded-lg mb-3 shadow-md" />
                                            <p className="font-semibold text-gray-900 truncate mb-1">{product.title}</p>
                                            <p className="text-gray-900 font-bold mb-3">₹{product.price}</p>
                                            <Link to={`/product/${product._id}`} className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-blue-500 transition-colors shadow-lg">
                                                View Item
                                            </Link>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                ) : loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <div key={n} className="bg-gray-200 rounded-2xl h-[320px] animate-pulse border border-gray-100" />
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <AnimatePresence>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                        >
                            {products.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </motion.div>
                    </AnimatePresence>
                ) : (
                    /* Empty State */
                    <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
                            <ShoppingBag className="text-gray-400" size={40} />
                        </div>
                        <h3 className="text-2xl font-semibold text-gray-900 mb-3">
                            No items found
                        </h3>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto text-lg font-light">
                            We couldn't find any items matching your search. Be the first to list something!
                        </p>
                        <Link
                            to="/sell"
                            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-700 shadow-sm transition-all hover:scale-105"
                        >
                            List an Item
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Marketplace;
