import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Hero = () => {
    return (
        <section className="text-center py-20 px-4 bg-white border-b border-gray-100">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-3xl mx-auto"
            >
                <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gray-900 mb-6">
                    Buy & Sell within <span className="text-blue-600">MUJ Campus</span>
                </h1>

                <p className="text-gray-500 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
                    The secure, student-only marketplace for textbooks, electronics, furniture, and more.
                </p>

                <div className="flex justify-center gap-4">
                    <Link to="/marketplace">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-blue-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-blue-500/25 transition-all"
                        >
                            Explore Marketplace
                        </motion.button>
                    </Link>

                    <Link to="/sell">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-white text-gray-700 border border-gray-200 px-8 py-3 rounded-xl font-medium hover:bg-gray-50 hover:border-gray-300 transition-all"
                        >
                            Sell Item
                        </motion.button>
                    </Link>
                </div>
            </motion.div>
        </section>
    );
};

export default Hero;
