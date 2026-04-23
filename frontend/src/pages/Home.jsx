import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Zap, Apple, Play, Compass } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Html, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';
import Marquee from 'react-fast-marquee';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// -----------------------------------------------------
// 1. Hero 3D Components
// -----------------------------------------------------
const FloatingBox = ({ position, rotation, phaseOffset, color }) => {
    const mesh = useRef();
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        mesh.current.position.y = position[1] + Math.sin(t + phaseOffset) * 0.2;
        mesh.current.rotation.x = rotation[0] + Math.sin(t * 0.5 + phaseOffset) * 0.1;
        mesh.current.rotation.y = rotation[1] + t * 0.1;
    });

    return (
        <mesh ref={mesh} position={position} rotation={rotation} castShadow>
            <boxGeometry args={[1.5, 2, 0.15]} />
            <meshStandardMaterial color={color} roughness={0.1} metalness={0.2} transparent opacity={0.9} />
        </mesh>
    );
};

const HeroCanvas = () => {
    return (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
            <Canvas camera={{ position: [0, 0, 8], fov: 40 }}>
                <ambientLight intensity={0.7} />
                <directionalLight position={[10, 10, 5]} intensity={1.5} />
                
                <FloatingBox position={[-3.5, 1, -2]} rotation={[0.2, 0.5, 0]} phaseOffset={0} color="#ffffff" />
                <FloatingBox position={[3.5, -0.5, -1]} rotation={[-0.2, -0.4, 0]} phaseOffset={2} color="#f8f9fa" />
                <FloatingBox position={[-2, -2.5, 0]} rotation={[0.1, 0.8, 0]} phaseOffset={4} color="#f0fdf4" />
                <FloatingBox position={[2, 2.5, -3]} rotation={[0.3, -0.2, 0]} phaseOffset={1} color="#eff6ff" />

                <ContactShadows position={[0, -4, 0]} opacity={0.4} scale={20} blur={2.5} far={4} />
                <Environment preset="city" />
            </Canvas>
        </div>
    );
};

// -----------------------------------------------------
// 2. Featured Listing Card (Framer Motion)
// -----------------------------------------------------
const ProductCard = ({ product, index }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ y: -10, scale: 1.02 }}
            className="group relative w-full h-full bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] border border-gray-100 flex flex-col p-5 transition-all duration-300"
        >
            <div className="relative h-[240px] w-full rounded-[1.5rem] overflow-hidden bg-gray-50 mb-5">
                <img src={product.imageUrl || product.image || "https://picsum.photos/600/400"} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-gray-800 shadow-sm border border-gray-100/50">
                    {product.category}
                </span>
            </div>
            
            <div className="flex-1 flex flex-col justify-between px-1">
                <div>
                    <h3 className="text-2xl font-bold text-[#1d1d1f] leading-tight mb-2 truncate">{product.title}</h3>
                    <p className="text-sm font-medium text-gray-500 mb-6 line-clamp-2">{product.description}</p>
                </div>
                
                <div className="flex justify-between items-end border-t border-gray-50 pt-5">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Price</p>
                        <p className="text-2xl font-black text-[#1d1d1f] tracking-tight">₹{product.price}</p>
                    </div>
                    <Link to={`/product/${product._id || product.id}`} className="bg-[#1d1d1f] hover:bg-black text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-md transition-all">
                        View
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

const dummyTrending = [
    { id: "1", title: "iPad Air M1", category: "Electronics", price: 35000, description: "Like new, comes with pencil.", image: "/products/ipad.png" },
    { id: "2", title: "Engineering Math Text", category: "Books & Study", price: 450, description: "Slightly bent corners, readable.", image: "/products/book.png" },
    { id: "3", title: "Sony WH-1000XM4", category: "Gadgets", price: 12000, description: "Best ANC for study sessions.", image: "/products/headphones.png" },
];

const dummyRecent = [
    { id: "4", title: "Mini Fridge", category: "Dorm Essentials", price: 4000, description: "Perfect for hostel rooms.", image: "/products/minifridge.png" },
    { id: "5", title: "Lab Coat L", category: "Clothing", price: 300, description: "Used for 1 semester, dry cleaned.", image: "/products/labcoat.png" },
    { id: "6", title: "Mechanical Keyboard", category: "Gaming", price: 2500, description: "Red switches, RGB.", image: "/products/keyboard.png" },
];

// -----------------------------------------------------
// Main Page Component
// -----------------------------------------------------
const Home = () => {
    const heroRef = useRef(null);
    const stepsRef = useRef(null);
    const [trending, setTrending] = useState(dummyTrending);
    const [recent, setRecent] = useState(dummyRecent);

    useEffect(() => {
        const fetchHomeProducts = async () => {
            try {
                const res = await api.get('/products?limit=10');
                if (res.data && res.data.products && res.data.products.length > 0) {
                    setTrending(res.data.products.slice(0, 3));
                    setRecent(res.data.products.slice(3, 9));
                }
            } catch (error) {
                console.error("Failed to fetch products for home", error);
            }
        };
        fetchHomeProducts();

        // Simple GSAP fade up for How It Works
        const ctx = gsap.context(() => {
            gsap.fromTo(
                ".step-card",
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    stagger: 0.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: stepsRef.current,
                        start: "top 80%",
                    }
                }
            );
        });
        return () => ctx.revert();
    }, []);

    return (
        <div className="bg-[#f5f5f7] min-h-screen text-[#1d1d1f] font-sans selection:bg-blue-200">
                
                {/* 1. Hero Section */}
                <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
                    <HeroCanvas />
                    
                    <div className="relative z-10 max-w-5xl mx-auto text-center px-6">
                        <motion.h1 
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="font-serif text-7xl md:text-9xl tracking-tighter text-[#1d1d1f] mb-6"
                        >
                            Buy. Sell. <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Belong.</span>
                        </motion.h1>
                        
                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                            className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl mx-auto mb-10 leading-relaxed tracking-tight"
                        >
                            The premium marketplace built exclusively for MUJ students. Find what you need, sell what you don't.
                        </motion.p>
                        
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.6 }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            <Link to="/marketplace" className="w-full sm:w-auto bg-[#0071e3] hover:bg-[#005bb5] text-white px-10 py-4 rounded-full font-bold text-lg transition-all shadow-[0_4px_14px_rgba(0,113,227,0.39)]">
                                Explore Now
                            </Link>
                            <Link to="/sell" className="w-full sm:w-auto bg-gray-200/50 hover:bg-gray-200 text-[#1d1d1f] px-10 py-4 rounded-full font-bold text-lg transition-all backdrop-blur-md">
                                List an Item
                            </Link>
                        </motion.div>
                    </div>
                </section>

                {/* 2. Marquee Trust Bar */}
                <div className="border-y border-gray-200/60 bg-white/40 backdrop-blur-sm py-4 overflow-hidden -mt-10 relative z-10">
                    <Marquee gradient={true} gradientColor={[245, 245, 247]} speed={40} className="text-gray-500 font-semibold tracking-wide text-sm opacity-80">
                        <span className="mx-8">• 2000+ Students</span>
                        <span className="mx-8">• 500+ Active Listings</span>
                        <span className="mx-8">• Verified Sellers Only</span>
                        <span className="mx-8">• Escrow Protection</span>
                        <span className="mx-8">• Free to List</span>
                        <span className="mx-8">• MUJ Exclusive Area</span>
                    </Marquee>
                </div>

                {/* 3. Featured Listings (3D Grid) */}
                <section className="py-32 px-6 max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Trending Right Now</h2>
                        <p className="text-xl text-gray-500 font-medium">The most watched items on campus this week.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {trending.map((product, i) => (
                            <div key={product._id || product.id} className="relative w-full h-[480px] cursor-pointer">
                                <ProductCard product={product} index={i} />
                            </div>
                        ))}
                    </div>
                    
                    <div className="text-center mt-8">
                        <Link to="/marketplace" className="inline-flex items-center gap-2 text-[#0071e3] font-bold text-lg hover:underline group">
                            View All Trending <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </Link>
                    </div>
                </section>

                {/* 4. Categories Section */}
                <section className="py-20 bg-white border-y border-gray-100">
                    <div className="max-w-7xl mx-auto px-6">
                        <h2 className="text-3xl font-bold tracking-tight mb-10 text-center">Shop by Category</h2>
                        
                        <div className="flex overflow-x-auto pb-8 gap-4 no-scrollbar justify-start md:justify-center">
                            {[
                                { name: "Books", icon: "📚", color: "bg-orange-100/50" },
                                { name: "Electronics", icon: "💻", color: "bg-blue-100/50" },
                                { name: "Gadgets", icon: "🎧", color: "bg-purple-100/50" },
                                { name: "Clothing", icon: "👕", color: "bg-pink-100/50" },
                                { name: "Room Essentials", icon: "🛋️", color: "bg-emerald-100/50" },
                                { name: "Art & Craft", icon: "🎨", color: "bg-yellow-100/50" },
                                { name: "Gaming", icon: "🎮", color: "bg-indigo-100/50" },
                            ].map((cat, i) => (
                                <Link 
                                    to={`/marketplace?category=${cat.name}`} 
                                    key={i}
                                    className={`flex items-center gap-3 px-6 py-4 rounded-full whitespace-nowrap transition-all border border-gray-100 ${cat.color} hover:shadow-md hover:-translate-y-1`}
                                >
                                    <span className="text-2xl">{cat.icon}</span>
                                    <span className="font-bold text-gray-800 tracking-tight">{cat.name}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 5. How It Works */}
                <section ref={stepsRef} className="py-32 px-6 max-w-6xl mx-auto overflow-hidden">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">How It Works</h2>
                        <p className="text-xl text-gray-500 font-medium">Safe, fast, and exclusive to MUJ.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-12 lg:gap-20">
                        {[
                            { num: "01", title: "Create Your Listing", desc: "Use our AI generator to write your description in seconds. Just upload photos.", icon: <Zap size={32} /> },
                            { num: "02", title: "Students Discover", desc: "Your item goes live on the marketplace. Buyers can request to purchase via Campus Escrow.", icon: <Compass size={32} /> },
                            { num: "03", title: "Meet & Exchange", desc: "Meet on campus. Scan the buyer's QR code to securely release funds to your wallet.", icon: <MapPin size={32} /> },
                        ].map((step, i) => (
                            <div key={i} className="step-card relative rounded-3xl p-8 bg-white border border-gray-100 shadow-[0_24px_80px_rgba(0,0,0,0.03)] flex flex-col items-center text-center">
                                <div className="absolute -top-10 -right-4 text-9xl font-black text-gray-100/70 select-none z-0 tracking-tighter mix-blend-multiply">
                                    {step.num}
                                </div>
                                <div className="z-10 bg-gray-50 w-20 h-20 rounded-2xl flex items-center justify-center text-gray-800 shadow-sm border border-gray-200 mb-8">
                                    {step.icon}
                                </div>
                                <h3 className="z-10 text-2xl font-bold tracking-tight mb-3">{step.title}</h3>
                                <p className="z-10 text-gray-500 font-medium leading-relaxed">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 6. Sell CTA Banner */}
                <section className="py-20 px-6">
                    <div className="max-w-6xl mx-auto bg-gradient-to-br from-white to-blue-50/80 rounded-[3rem] p-12 md:p-20 shadow-[0_24px_80px_rgba(0,0,0,0.06)] border border-blue-100/50 flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden">
                        
                        {/* Decorative 3D elements in background */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/20 blur-[100px] rounded-full pointer-events-none"></div>

                        <div className="max-w-xl relative z-10 text-center md:text-left">
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-gray-900">Got something to sell?</h2>
                            <p className="text-xl text-gray-600 font-medium mb-10">List it in under 2 minutes. Free forever. Reclaim your space and make campus money.</p>
                            <Link to="/sell" className="inline-flex items-center gap-2 bg-[#1d1d1f] hover:bg-black text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl shadow-black/10 transition-transform hover:-translate-y-1">
                                Start Selling <ArrowRight size={20} />
                            </Link>
                        </div>
                        
                        <div className="relative w-full max-w-sm h-64 z-10">
                            <Canvas camera={{ position: [0, 0, 5], fov: 40 }} className="pointer-events-none">
                                <ambientLight intensity={1} />
                                <directionalLight position={[10, 10, 10]} intensity={1.5} />
                                <mesh rotation={[0.4, 0.4, 0]}>
                                    <boxGeometry args={[2.5, 2.5, 2.5]} />
                                    <meshStandardMaterial color="#0071e3" roughness={0.1} metalness={0.4} />
                                </mesh>
                                <ContactShadows position={[0, -2, 0]} opacity={0.3} scale={10} blur={2.5} />
                            </Canvas>
                        </div>
                    </div>
                </section>

                {/* 7. Just Dropped (Horizontal Layout) */}
                <section className="py-24 px-6 max-w-7xl mx-auto overflow-hidden">
                    <div className="flex justify-between items-end mb-10">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight mb-2">Just Dropped</h2>
                            <p className="text-gray-500 font-medium">Fresh listings from the MUJ community.</p>
                        </div>
                        <Link to="/marketplace" className="hidden md:flex items-center gap-1 text-[#0071e3] font-bold hover:underline">
                            See All
                        </Link>
                    </div>

                    <div className="flex flex-nowrap overflow-x-auto gap-8 pb-12 pt-4 no-scrollbar snap-x px-4 -mx-4">
                        {recent.map((product, i) => (
                            <div key={product._id || product.id} className="min-w-[320px] snap-center">
                                <div className="h-[480px] relative cursor-pointer group">
                                    <ProductCard product={product} index={i} />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 8. Testimonials Minimal */}
                <section className="py-24 bg-white border-y border-gray-100">
                    <div className="max-w-6xl mx-auto px-6">
                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { text: "Sold my old monitor in 2 hours flat. The QR drop-off system makes it so easy securely exchange items near my block.", name: "Rahul S.", sub: "B.Tech CSE, 3rd Year" },
                                { text: "Saved over ₹3000 buying textbooks here instead of the campus store. Escrow means I never worry about getting scammed.", name: "Priya M.", sub: "BBA, 1st Year" },
                                { text: "Love the AI listing feature. Literally typed 'red cycle' and it wrote a perfect 2-paragraph description for me to sell it.", name: "Aman D.", sub: "B.Tech IT, 4th Year" },
                            ].map((quote, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ duration: 0.8, delay: i * 0.2 }}
                                    className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100/50"
                                >
                                    <p className="font-serif italic text-xl text-gray-800 leading-relaxed mb-8">"{quote.text}"</p>
                                    <div>
                                        <p className="font-bold text-gray-900 tracking-tight">{quote.name}</p>
                                        <p className="text-sm font-medium text-gray-500">{quote.sub}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 9. App / CTA */}
                <section className="py-24 px-6 max-w-6xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6 text-gray-900 leading-[1.1]">
                                Campus living, <br/>made seamless.
                            </h2>
                            <p className="text-xl text-gray-500 font-medium mb-10 max-w-md">
                                Download the MUJ Marketplace app to get push notifications for new drops, instant chat, and mobile QR scanning.
                            </p>
                            <div className="flex gap-4">
                                <button className="flex items-center gap-3 bg-[#1d1d1f] text-white px-6 py-3.5 rounded-xl font-medium tracking-tight hover:scale-105 transition-transform shadow-lg">
                                    <Apple size={24} className="fill-current" />
                                    <div className="text-left leading-none">
                                        <div className="text-[10px] opacity-80 mb-0.5">Download on the</div>
                                        <div className="text-lg font-bold">App Store</div>
                                    </div>
                                </button>
                                <button className="flex items-center gap-3 bg-[#1d1d1f] text-white px-6 py-3.5 rounded-xl font-medium tracking-tight hover:scale-105 transition-transform shadow-lg">
                                    <Play size={24} className="fill-current" />
                                    <div className="text-left leading-none">
                                        <div className="text-[10px] opacity-80 mb-0.5">GET IT ON</div>
                                        <div className="text-lg font-bold">Google Play</div>
                                    </div>
                                </button>
                            </div>
                        </div>
                        
                        <div className="relative h-[500px] w-full bg-blue-50/50 rounded-[3rem] border border-blue-100/50 overflow-hidden flex items-center justify-center">
                            {/* Abstract Phone Mockup with R3F */}
                            <Canvas camera={{ position: [0, 0, 7], fov: 40 }} className="pointer-events-none">
                                <ambientLight intensity={1.5} />
                                <directionalLight position={[10, 10, 5]} intensity={1} />
                                <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
                                    <mesh rotation={[0.2, -0.4, 0]}>
                                        <boxGeometry args={[2.8, 5.5, 0.4]} />
                                        <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.1} />
                                        <Html transform distanceFactor={5.5} position={[0, 0, 0.21]} center>
                                            <div className="w-[280px] h-[550px] bg-white rounded-[2rem] overflow-hidden flex flex-col pt-12 px-4 shadow-[inset_0_0_10px_rgba(0,0,0,0.05)] border-4 border-black">
                                                <div className="w-1/2 h-6 bg-black absolute top-0 left-1/2 -translate-x-1/2 rounded-b-xl z-20"></div>
                                                <div className="h-20 bg-gray-100 rounded-xl mb-4 animate-pulse"></div>
                                                <div className="flex gap-2 mb-4">
                                                    <div className="w-1/2 h-32 bg-gray-100 rounded-xl animate-pulse"></div>
                                                    <div className="w-1/2 h-32 bg-gray-100 rounded-xl animate-pulse"></div>
                                                </div>
                                                <div className="h-4 bg-gray-100 rounded-full w-3/4 mb-2 animate-pulse"></div>
                                                <div className="h-4 bg-gray-100 rounded-full w-1/2 mb-4 animate-pulse"></div>
                                            </div>
                                        </Html>
                                    </mesh>
                                </Float>
                                <ContactShadows position={[0, -3.5, 0]} opacity={0.3} scale={15} blur={2.5} />
                            </Canvas>
                        </div>
                    </div>
                </section>

                {/* 10. Footer Minimum */}
                <footer className="border-t border-gray-200/60 pt-16 pb-8 bg-white text-center md:text-left">
                    <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10 mb-16">
                        <div className="md:col-span-2">
                            <h3 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2 justify-center md:justify-start">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">MUJ Marketplace</span>
                            </h3>
                            <p className="text-gray-500 font-medium text-sm max-w-xs mx-auto md:mx-0">
                                The safest, fastest, and most beautiful way to trade on campus. Built for students, by students.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4 tracking-tight">Explore</h4>
                            <ul className="space-y-3 text-sm text-gray-500 font-medium">
                                <li><Link to="/marketplace" className="hover:text-gray-900 transition-colors">Marketplace</Link></li>
                                <li><Link to="/sell" className="hover:text-gray-900 transition-colors">Sell an Item</Link></li>
                                <li><Link to="/dashboard" className="hover:text-gray-900 transition-colors">My Dashboard</Link></li>
                                <li><Link to="/rooms" className="hover:text-gray-900 transition-colors">ISO Board</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4 tracking-tight">Support</h4>
                            <ul className="space-y-3 text-sm text-gray-500 font-medium">
                                <li><a href="#" className="hover:text-gray-900 transition-colors">Safety Guide</a></li>
                                <li><a href="#" className="hover:text-gray-900 transition-colors">Terms of Service</a></li>
                                <li><a href="#" className="hover:text-gray-900 transition-colors">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-gray-900 transition-colors">Contact Us</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-100 pt-8 max-w-7xl mx-auto px-6 text-sm text-gray-400 font-medium">
                        © 2026 MUJ Marketplace. All rights reserved.
                    </div>
                </footer>
            </div>
    );
};

export default Home;
