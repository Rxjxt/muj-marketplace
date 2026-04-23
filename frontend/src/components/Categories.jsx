const categories = [
    {
        title: "Electronics",
        desc: "Laptops, phones, accessories",
        image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        title: "Books & Study Material",
        desc: "Textbooks, notes, calculators",
        image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        title: "Room Essentials",
        desc: "Furniture, bedding, decor",
        image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        title: "Other Essential Stuff",
        desc: "Bags, equipment, and more",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    }
];

import { useNavigate } from "react-router-dom";

const Categories = () => {
    const navigate = useNavigate();
    return (
        <section className="py-20 bg-gray-50 border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-6">

                <h2 className="text-3xl md:text-4xl font-semibold text-center text-gray-900 tracking-tight">
                    Curated <span className="text-blue-600">Categories</span>
                </h2>

                <p className="text-center text-gray-500 mt-4 text-lg">
                    Only relevant campus essentials. No spam, no junk.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
                    {categories.map((cat, index) => (
                        <div
                            key={index}
                            onClick={() => navigate("/marketplace")}
                            className="relative h-64 rounded-2xl overflow-hidden group shadow-sm hover:shadow-md transition-all cursor-pointer"
                        >
                            <img
                                src={cat.image}
                                className="h-full w-full object-cover group-hover:scale-105 transition duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                                <h3 className="text-lg font-medium">{cat.title}</h3>
                                <p className="text-sm opacity-90 font-light">{cat.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
};

export default Categories;
