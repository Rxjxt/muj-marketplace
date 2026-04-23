import { Link } from "react-router-dom";

const CTA = () => {
    return (
        <section className="py-24 bg-white">
            <div className="max-w-5xl mx-auto px-6">
                <div className="rounded-2xl bg-blue-600 text-white p-12 md:p-16 text-center shadow-lg">
                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                        Ready to Start Trading?
                    </h2>

                    <p className="mt-4 text-lg text-blue-100 max-w-2xl mx-auto">
                        Join hundreds of MUJ students already using the safest campus marketplace.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            to="/sell"
                            className="bg-white text-blue-600 px-8 py-3.5 rounded-xl font-medium hover:bg-gray-50 transition-all shadow-sm"
                        >
                            Start Selling
                        </Link>
                        <Link
                            to="/marketplace"
                            className="border border-blue-400 bg-blue-700/50 text-white px-8 py-3.5 rounded-xl font-medium hover:bg-blue-700 transition-all"
                        >
                            Browse Items
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTA;
