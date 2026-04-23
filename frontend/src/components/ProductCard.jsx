import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const ProductCard = ({ product }) => {
    return (
        <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-white/80 backdrop-blur-md rounded-[1.5rem] border border-gray-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all p-4 group"
        >
            <Link to={`/product/${product._id}`}>
                <div className="relative h-56 overflow-hidden rounded-[1rem] bg-gray-100/50">
                    {product.isBundle && (
                        <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1 border border-white/20">
                            📦 BUNDLE DEAL
                        </div>
                    )}
                    <img
                        src={product.imageUrl || product.image || "https://via.placeholder.com/300"}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                </div>

                <div className="mt-5 px-1">
                    <h3 className="text-xl font-bold tracking-tight text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                        {product.title}
                    </h3>

                    <p className="text-gray-500 font-medium text-sm mt-1.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {product.category}
                    </p>

                    <div className="flex justify-between items-end mt-4">
                        <div>
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Price</p>
                            <p className="font-black text-2xl tracking-tight text-gray-900">
                                ₹{product.price}
                            </p>
                        </div>
                        <span className="text-xs text-blue-700 bg-blue-50/80 px-3 py-1.5 rounded-full font-bold shadow-sm border border-blue-100/50">
                            {product.condition}
                        </span>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
};

export default ProductCard;
