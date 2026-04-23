import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { UploadCloud, X, Home, Plus, Minus, PackageIcon } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function LocationMarker({ location, setLocation }) {
    useMapEvents({
        click(e) {
            setLocation({ lat: e.latlng.lat, lng: e.latlng.lng, name: "Meetup Zone" });
        },
    });
    return location ? <Marker position={[location.lat, location.lng]} /> : null;
}

const Sell = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        category: "",
        condition: "",
        price: "",
        description: "",
        hostelBlock: "",
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [meetupLocation, setMeetupLocation] = useState(null);
    const [isBundle, setIsBundle] = useState(false);
    const [bundleItems, setBundleItems] = useState(["", "", ""]);

    const handleBundleItemChange = (index, value) => {
        const newItems = [...bundleItems];
        newItems[index] = value;
        setBundleItems(newItems);
    };

    const addBundleItem = () => setBundleItems([...bundleItems, ""]);
    const removeBundleItem = (index) => setBundleItems(bundleItems.filter((_, i) => i !== index));

    const handleImageChange = (file) => {
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const removeImage = (e) => {
        e.stopPropagation();
        setImage(null);
        setPreview(null);
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) return alert("Please upload an image");

        try {
            setLoading(true);

            const formData = new FormData();
            formData.append("title", form.title);
            formData.append("category", form.category);
            formData.append("condition", form.condition);
            formData.append("price", form.price);
            formData.append("description", form.description);
            formData.append("hostelBlock", form.hostelBlock);
            formData.append("image", image);
            formData.append("isBundle", isBundle);
            if (isBundle) {
                const filteredItems = bundleItems.filter(i => i.trim() !== "");
                formData.append("bundleItems", JSON.stringify(filteredItems));
            }
            if (meetupLocation) {
                formData.append("meetupLocation", JSON.stringify(meetupLocation));
            }

            await api.post("/products", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            navigate("/marketplace");
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to create product");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6">
            <div className="max-w-3xl mx-auto">

                <div className="mb-10 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                        Sell an Item
                    </h1>
                    <p className="text-gray-500 mt-2 font-light">
                        List your item for thousands of students to see
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">

                    {/* Image Upload */}
                    <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60">
                        <label className="block text-sm font-bold text-gray-700 mb-4 uppercase tracking-widest">
                            Photos
                        </label>

                        <div
                            className={`border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all ${preview ? "border-gray-200 bg-gray-50" : "border-gray-300 hover:border-blue-500 hover:bg-gray-50"
                                }`}
                            onClick={() => !preview && document.getElementById("imageInput").click()}
                        >
                            {preview ? (
                                <div className="relative group">
                                    <img
                                        src={preview}
                                        alt="preview"
                                        className="h-64 object-contain rounded-xl shadow-md border border-gray-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all scale-90 hover:scale-100"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                                        <UploadCloud size={32} />
                                    </div>
                                    <p className="font-semibold text-gray-900">Click to upload</p>
                                    <p className="text-sm text-gray-500 mt-1 font-light">SVG, PNG, JPG or GIF (max. 5MB)</p>
                                </>
                            )}
                        </div>
                        <input
                            type="file"
                            id="imageInput"
                            hidden
                            accept="image/*"
                            onChange={(e) => handleImageChange(e.target.files[0])}
                        />
                    </div>

                    {/* Details Form */}
                    <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 space-y-8">
                        
                        {/* Bundle Toggle */}
                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50/50 p-6 rounded-[1.5rem] shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-purple-100/50 text-gray-900 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-lg flex items-center gap-2"><PackageIcon size={20} className="text-purple-600" /> Sell as a Bundle</h3>
                                <p className="text-gray-600 text-sm mt-1 font-light">Moving out? Group items together and sell them as a single package deal.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsBundle(!isBundle)}
                                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${isBundle ? "bg-purple-600" : "bg-gray-200"}`}
                            >
                                <span className={`inline-block h-6 w-6 transform rounded-full transition-transform ${isBundle ? "translate-x-7 bg-white" : "translate-x-1 bg-white"}`} />
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isBundle ? "Bundle Name" : "Product Title"}</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Engineering Mathematics Textbook"
                                className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder-gray-400"
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                            />
                        </div>

                        {isBundle && (
                            <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 space-y-4">
                                <label className="block text-sm font-bold text-purple-700">Items Included in this Bundle</label>
                                {bundleItems.map((item, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                required={index === 0}
                                                placeholder={`Item ${index + 1} (e.g. Mattress)`}
                                                className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder-gray-400"
                                                value={item}
                                                onChange={(e) => handleBundleItemChange(index, e.target.value)}
                                            />
                                        </div>
                                        {bundleItems.length > 1 && (
                                            <button type="button" onClick={() => removeBundleItem(index)} className="p-2.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-colors shrink-0">
                                                <Minus size={18} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button type="button" onClick={addBundleItem} className="text-purple-600 text-sm font-semibold flex items-center gap-1 hover:text-purple-700">
                                    <Plus size={16} /> Add another item
                                </button>
                            </div>
                        )}

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                                <div className="relative">
                                    <select
                                        required
                                        className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all appearance-none"
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    >
                                        <option value="">Select category</option>
                                        <option>Electronics</option>
                                        <option>Books & Study</option>
                                        <option>Room Essentials</option>
                                        <option>Other</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Condition</label>
                                <div className="relative">
                                    <select
                                        required
                                        className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all appearance-none"
                                        onChange={(e) => setForm({ ...form, condition: e.target.value })}
                                    >
                                        <option value="">Select condition</option>
                                        <option>New</option>
                                        <option>Like New</option>
                                        <option>Good</option>
                                        <option>Used</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (₹)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                    <input
                                        type="number"
                                        required
                                        placeholder="0.00"
                                        className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl pl-10 pr-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder-gray-400"
                                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hostel Block</label>
                                <div className="relative">
                                    <Home className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. B1"
                                        className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl pl-10 pr-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder-gray-400"
                                        onChange={(e) => setForm({ ...form, hostelBlock: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                                <label className="block text-sm font-semibold text-gray-700">Description</label>
                            <textarea
                                required
                                rows="4"
                                value={form.description}
                                placeholder="Describe the item briefly... e.g. 'old MacBook, works fine'"
                                className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none mb-6 placeholder-gray-400"
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Safe Meetup Zone (Optional)</label>
                            <p className="text-xs text-gray-500 mb-3 font-light">Click on the campus map below to securely drop a pin for where you'd like to meet the buyer.</p>
                            <div className="h-64 rounded-xl overflow-hidden border border-gray-200 shadow-sm z-0 relative">
                                <MapContainer center={[26.843, 75.565]} zoom={15.5} scrollWheelZoom={true} style={{ height: "100%", width: "100%", zIndex: 0 }}>
                                    <TileLayer
                                        attribution='&copy; OpenStreetMap contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <LocationMarker location={meetupLocation} setLocation={setMeetupLocation} />
                                </MapContainer>
                            </div>
                            {meetupLocation && <p className="text-xs text-emerald-600 mt-2 font-medium">✅ Meetup pin dropped successfully.</p>}
                        </div>
                    </div>

                    <div className="flex gap-5 pt-6">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex-1 bg-white/80 backdrop-blur-xl text-gray-700 border border-gray-200/80 py-4 rounded-2xl font-bold hover:bg-white transition-all shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.05)]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold transition-all transform hover:-translate-y-0.5 hover:scale-[1.01] shadow-[0_8px_30px_rgb(59,130,246,0.3)] hover:shadow-[0_12px_40px_rgb(59,130,246,0.4)]"
                        >
                            {loading ? "Publishing..." : "Publish Listing"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default Sell;
