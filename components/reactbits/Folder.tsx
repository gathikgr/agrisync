"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FolderTab {
    id: string;
    label: string;
    content: React.ReactNode;
}

interface FolderProps {
    tabs: FolderTab[];
    defaultTab?: string;
    className?: string;
}

export function Folder({ tabs, defaultTab, className = "" }: FolderProps) {
    const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

    return (
        <div className={`w-full ${className}`}>
            {/* Folder Tabs */}
            <div className="flex px-4 gap-1">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                relative px-6 py-3 text-sm font-medium transition-colors
                rounded-t-xl border-x border-t border-earth-200
                ${isActive ? "bg-white text-forest-700 z-10" : "bg-earth-50 text-earth-500 hover:text-earth-700 hover:bg-earth-100/50"}
              `}
                        >
                            <span className="relative z-10">{tab.label}</span>
                            {isActive && (
                                <motion.div
                                    layoutId="folder-active-indicator"
                                    className="absolute inset-0 bg-white rounded-t-xl z-0"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Folder Body */}
            <div className="relative bg-white border border-earth-200 rounded-2xl rounded-tl-none p-6 shadow-earth-sm z-10 -mt-px overflow-hidden min-h-[300px]">
                <AnimatePresence mode="wait">
                    {tabs.map(
                        (tab) =>
                            activeTab === tab.id && (
                                <motion.div
                                    key={tab.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="w-full h-full space-y-4"
                                >
                                    {tab.content}
                                </motion.div>
                            )
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
