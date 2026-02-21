"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User } from "lucide-react";

export function FarmingBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ text: string; isBot: boolean }[]>([
        {
            text: "Hello! I am your AgriSync assistant. How can I help you regarding your crops today?",
            isBot: true,
        },
    ]);
    const [input, setInput] = useState("");

    const handleSend = () => {
        if (!input.trim()) return;

        setMessages((prev) => [...prev, { text: input, isBot: false }]);
        setInput("");

        // Simulate AI computing response (Mocking local fast knowledge for MVP)
        setTimeout(() => {
            let botResponse = "That's an interesting farming scenario! For personalized advice, ensure your profile soil type and location are fully updated in the settings.";

            const lowerInput = input.toLowerCase();
            if (lowerInput.includes("weather") || lowerInput.includes("rain")) {
                botResponse = "If you expect heavy rainfall, ensure proper drainage in your fields immediately to prevent root rot, especially for sensitive crops like tomatoes.";
            } else if (lowerInput.includes("profit") || lowerInput.includes("mandi")) {
                botResponse = "Market prices fluctuate heavily. You can check the 'Real-Time Insights' panel or look into our Storage Providers if you wish to hold your produce for better future rates.";
            } else if (lowerInput.includes("fertilizer") || lowerInput.includes("urea")) {
                botResponse = "Applying fertilizer is best done when the soil is slightly moist. Avoid applying right before a heavy downpour to prevent nutrient runoff.";
            } else if (lowerInput.includes("pest") || lowerInput.includes("bug")) {
                botResponse = "Early pest detection is critical. Consider using neem oil as an organic first line of defense before committing to stronger chemical pesticides.";
            }

            setMessages((prev) => [...prev, { text: botResponse, isBot: true }]);
        }, 800);
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-24 right-6 md:bottom-8 md:right-8 bg-forest-600 text-white p-4 rounded-full shadow-lg hover:bg-forest-700 hover:scale-105 transition-all z-40 ${isOpen ? "hidden" : ""}`}
            >
                <MessageSquare size={24} />
            </button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-24 right-4 md:bottom-24 md:right-8 w-[350px] bg-white rounded-2xl shadow-2xl border border-earth-100 z-50 overflow-hidden flex flex-col"
                        style={{ height: "450px" }}
                    >
                        {/* Header */}
                        <div className="bg-forest-600 p-4 text-white flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Bot size={20} />
                                <span className="font-semibold">AgriSync Assistant</span>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-white hover:text-earth-200 transition-colors"
                                aria-label="Close Chat"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-earth-50">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.isBot ? "justify-start" : "justify-end"}`}>
                                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.isBot ? "bg-white border border-earth-100 text-earth-800 rounded-tl-sm" : "bg-harvest-500 text-white rounded-tr-sm"}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-earth-100 flex gap-2">
                            <input
                                type="text"
                                className="flex-1 bg-earth-50 border border-earth-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-forest-400 focus:ring-1 focus:ring-forest-400 transition-all text-earth-900 placeholder:text-earth-400"
                                placeholder="Ask about crops, pests, market..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim()}
                                className="bg-forest-600 text-white p-2 rounded-xl hover:bg-forest-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
