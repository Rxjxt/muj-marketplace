import { useEffect, useState } from "react";
import api from "../../services/api";
import { QRCodeSVG } from "qrcode.react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { CheckCircle, Clock } from "lucide-react";

const TransactionsManager = () => {
    const [purchases, setPurchases] = useState([]);
    const [sales, setSales] = useState([]);
    const [activeTab, setActiveTab] = useState("purchases");
    const [scanTransactionId, setScanTransactionId] = useState(null);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const pRes = await api.get("/transactions/purchases");
            const sRes = await api.get("/transactions/sales");
            setPurchases(pRes.data);
            setSales(sRes.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (scanTransactionId) {
            const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
            scanner.render(
                async (decodedText) => {
                    scanner.clear();
                    try {
                        await api.post("/transactions/verify", { transactionId: scanTransactionId, token: decodedText });
                        alert("Transaction Verified! Physical delivery confirmed.");
                        setScanTransactionId(null);
                        fetchTransactions();
                    } catch (err) {
                        alert(err.response?.data?.message || "Verification failed");
                        setScanTransactionId(null);
                    }
                },
                (error) => {
                    // ignore scan errors
                }
            );
            return () => {
                scanner.clear().catch(e => console.error("Scanner clear error", e));
            };
        }
    }, [scanTransactionId]);

    return (
        <div className="space-y-6">
            <div className="flex gap-4 border-b border-gray-200 pb-2">
                <button
                    onClick={() => setActiveTab("purchases")}
                    className={`pb-2 px-2 font-medium ${activeTab === "purchases" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-700"}`}
                >
                    My Purchases (Show QR)
                </button>
                <button
                    onClick={() => setActiveTab("sales")}
                    className={`pb-2 px-2 font-medium ${activeTab === "sales" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-700"}`}
                >
                    My Sales (Scan QR to Verify)
                </button>
            </div>

            {activeTab === "purchases" && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {purchases.map(p => (
                        <div key={p._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
                            <h3 className="font-semibold text-gray-900 mb-1">{p.product?.title || "Unknown Item"}</h3>
                            <p className="text-sm text-gray-500 mb-4">Seller: {p.seller?.name}</p>
                            
                            {p.status !== "completed" ? (
                                <>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-4">
                                        <QRCodeSVG value={p.verificationToken || p._id} size={150} />
                                    </div>
                                    <p className="text-xs text-gray-400 font-medium tracking-wide uppercase mb-1 flex items-center gap-1 justify-center">
                                        <Clock size={12} /> Pending Meetup
                                    </p>
                                    <p className="text-sm text-gray-600">Show this QR to the seller to verify delivery.</p>
                                </>
                            ) : (
                                <div className="py-8 flex flex-col items-center text-green-600">
                                    <CheckCircle size={48} className="mb-2" />
                                    <p className="font-medium">Delivery Verified ✓</p>
                                </div>
                            )}
                        </div>
                    ))}
                    {purchases.length === 0 && <p className="text-gray-500 col-span-full">No purchases found.</p>}
                </div>
            )}

            {activeTab === "sales" && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {scanTransactionId && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
                            <div className="bg-white p-6 rounded-2xl w-full max-w-md">
                                <h3 className="font-semibold text-lg mb-4 text-center">Scan Buyer's QR Code</h3>
                                <div id="reader" className="overflow-hidden rounded-xl border border-gray-200"></div>
                                <button onClick={() => setScanTransactionId(null)} className="mt-4 w-full bg-red-100 text-red-600 py-3 rounded-xl font-medium">Cancel Scan</button>
                            </div>
                        </div>
                    )}
                    
                    {sales.map(s => (
                        <div key={s._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="font-semibold text-gray-900 mb-1 text-center">{s.product?.title || "Unknown Item"}</h3>
                            <p className="text-sm text-gray-500 mb-4 text-center">Buyer: {s.buyer?.name}</p>
                            
                            {s.status !== "completed" ? (
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                                        <Clock size={28} />
                                    </div>
                                    <p className="text-sm font-medium text-gray-700 mb-4 text-center">Meet buyer to deliver item and receive physical payment.</p>
                                    <button
                                        onClick={() => setScanTransactionId(s._id)}
                                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium shadow-sm hover:bg-blue-700 transition"
                                    >
                                        Scan Delivery QR
                                    </button>
                                </div>
                            ) : (
                                <div className="py-8 flex flex-col items-center text-green-600">
                                    <CheckCircle size={48} className="mb-2" />
                                    <p className="font-medium">Delivery Verified ✓</p>
                                </div>
                            )}
                        </div>
                    ))}
                    {sales.length === 0 && <p className="text-gray-500 col-span-full">No sales found.</p>}
                </div>
            )}
        </div>
    );
};

export default TransactionsManager;
