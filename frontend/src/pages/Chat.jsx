import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Send, User, MessageSquare } from "lucide-react";

const Chat = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const startChatWith = searchParams.get("userId");

    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();

    // 1. Fetch Conversations on Load
    useEffect(() => {
        fetchConversations();
        const interval = setInterval(fetchConversations, 5000); // Polling for new convos
        return () => clearInterval(interval);
    }, []);

    // 2. Handle Initial "Chat with Seller" redirect
    useEffect(() => {
        if (startChatWith && conversations.length > 0) {
            const existingConvo = conversations.find(c => c._id === startChatWith);
            if (existingConvo) {
                setActiveChat(existingConvo);
            } else {
                // If new chat (not in list), we can temporarily set a "ghost" active chat
                // or just wait for the user to send the first message via ProductDetails api call
                // For now, let's assume ProductDetails sends the first message to initiate.
            }
        }
    }, [startChatWith, conversations]);

    // 3. Fetch Messages for Active Chat
    useEffect(() => {
        if (!activeChat) return;

        const fetchMessages = async () => {
            try {
                const { data } = await api.get(`/chat/${activeChat._id}`);
                setMessages(data);
                scrollToBottom();
            } catch (error) {
                console.error("Failed to fetch messages", error);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling for messages
        return () => clearInterval(interval);
    }, [activeChat]);

    const fetchConversations = async () => {
        try {
            const { data } = await api.get("/chat/conversations");
            setConversations(data);
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;

        try {
            const { data } = await api.post("/chat", {
                receiverId: activeChat._id,
                content: newMessage,
            });
            setMessages([...messages, data]);
            setNewMessage("");
            scrollToBottom();
            fetchConversations(); // Update last message in sidebar
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    const scrollToBottom = () => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 h-[calc(100vh-80px)]">
            <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_12px_40px_rgba(0,0,0,0.06)] overflow-hidden flex h-full border border-white/60 relative">
                {/* Decorative background blobs */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>

                {/* Sidebar - Conversations List */}
                <div className={`w-full md:w-[380px] border-r border-gray-100/60 flex flex-col bg-white/40 ${activeChat ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-8 border-b border-gray-100/60 flex items-center justify-between">
                        <h2 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-gray-900 via-gray-800 to-gray-500 flex items-center gap-2">
                            Messages
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {loading ? (
                            <p className="p-6 text-center text-gray-500">Loading chats...</p>
                        ) : conversations.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                <p>No conversations yet.</p>
                                <p className="text-sm mt-2">Start chatting from a product page!</p>
                            </div>
                        ) : (
                            conversations.map((chat) => (
                                <div
                                    key={chat._id}
                                    onClick={() => setActiveChat(chat)}
                                    className={`p-5 border-b border-gray-100/50 cursor-pointer transition-all hover:bg-white/60 ${activeChat?._id === chat._id ? "bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-l-4 border-l-blue-500" : ""}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 border border-white shadow-sm flex items-center justify-center text-blue-600 font-bold text-xl">
                                            {chat.name.charAt(0)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate tracking-tight">{chat.name}</h3>
                                            <p className="text-sm font-medium text-gray-500 truncate mt-0.5 opacity-80">{chat.lastMessage}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className={`w-full md:flex-1 flex flex-col bg-transparent ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
                    {activeChat ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-6 border-b border-gray-100/60 flex items-center gap-4 bg-white/40 backdrop-blur-md z-10 sticky top-0">
                                <button
                                    onClick={() => setActiveChat(null)}
                                    className="md:hidden text-gray-500 bg-white p-2 rounded-full shadow-sm border border-gray-100"
                                >
                                    ←
                                </button>
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 border border-white shadow-sm flex items-center justify-center text-blue-600 font-bold text-lg">
                                    {activeChat.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-black text-xl text-gray-900 tracking-tight">{activeChat.name}</h3>
                                    <p className="text-xs text-emerald-600 font-bold tracking-widest uppercase flex items-center gap-1 mt-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
                                        Online
                                    </p>
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar relative z-0">
                                {messages.map((msg, index) => {
                                    const isMe = msg.sender._id === user._id;
                                    return (
                                        <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                            <div
                                                className={`max-w-[70%] px-6 py-4 shadow-sm ${isMe
                                                    ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-3xl rounded-tr-sm shadow-[0_8px_20px_rgba(59,130,246,0.2)]"
                                                    : "bg-white/80 backdrop-blur-xl text-gray-800 border border-white/60 rounded-3xl rounded-tl-sm shadow-[0_8px_20px_rgba(0,0,0,0.03)]"
                                                    }`}
                                            >
                                                <p className="text-[15px] leading-relaxed font-medium">{msg.content}</p>
                                                <p className={`text-[10px] font-bold mt-2 text-right ${isMe ? "text-blue-200" : "text-gray-400"}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={scrollRef} />
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleSendMessage} className="p-6 bg-white/40 backdrop-blur-xl border-t border-gray-100/60 flex gap-4 relative z-10 m-4 rounded-[2rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Message..."
                                    className="flex-1 bg-white/70 backdrop-blur-md border border-white text-gray-900 px-8 py-4 rounded-full outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-medium placeholder-gray-400"
                                />
                                <button
                                    type="submit"
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-[0_8px_20px_rgba(59,130,246,0.3)] flex-shrink-0"
                                >
                                    <Send size={20} className="ml-1" />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 relative z-10">
                            <div className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center text-blue-200 mb-6 rotate-12 shadow-inner">
                                <MessageSquare size={48} />
                            </div>
                            <p className="text-xl font-bold text-gray-500 tracking-tight">Select a conversation</p>
                            <p className="text-gray-400 font-medium mt-2">Connecting you securely across campus.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Chat;
