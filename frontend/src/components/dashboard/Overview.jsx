const Overview = ({ products }) => {
    const totalListings = products.length;
    const sold = products.filter((p) => p.status === "sold").length;
    const revenue = products
        .filter((p) => p.status === "sold")
        .reduce((acc, p) => acc + (p.price || 0), 0);

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
            <div className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 transition-all hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1">
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2">Total Listings</p>
                <h2 className="text-4xl font-black text-gray-900">{totalListings}</h2>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 transition-all hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1">
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2">Items Sold</p>
                <h2 className="text-4xl font-black text-gray-900">{sold}</h2>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 transition-all hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1">
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2">Total Revenue</p>
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">₹{revenue}</h2>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 transition-all hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1">
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2">Wishlist Saves</p>
                <h2 className="text-4xl font-black text-gray-900">0</h2>
            </div>
        </div>
    );
};

export default Overview;
