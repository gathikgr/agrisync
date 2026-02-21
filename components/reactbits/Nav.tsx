"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
    name: string;
    href: string;
    icon?: React.ReactNode;
}

interface NavProps {
    items: NavItem[];
    className?: string;
}

export function Nav({ items, className = "" }: NavProps) {
    const pathname = usePathname();
    const [hoveredPath, setHoveredPath] = useState<string | null>(null);

    return (
        <nav className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:bottom-auto md:top-6 md:sticky ${className}`}>
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="flex items-center gap-2 px-3 py-2 bg-white/80 backdrop-blur-xl border border-earth-200/50 shadow-earth-float rounded-full"
            >
                {items.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onMouseEnter={() => setHoveredPath(item.href)}
                            onMouseLeave={() => setHoveredPath(null)}
                            className={`
                relative px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-colors
                ${isActive ? "text-forest-700" : "text-earth-500 hover:text-earth-800"}
              `}
                        >
                            {item.icon && <span className="relative z-10">{item.icon}</span>}
                            <span className="relative z-10">{item.name}</span>

                            {/* Hover effect */}
                            {hoveredPath === item.href && (
                                <motion.div
                                    layoutId="nav-hover"
                                    className="absolute inset-0 bg-earth-100/60 rounded-full -z-10"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                />
                            )}

                            {/* Active indicator */}
                            {isActive && (
                                <motion.div
                                    layoutId="nav-active"
                                    className="absolute inset-0 bg-harvest-100/50 border border-harvest-200/50 shadow-sm rounded-full -z-10"
                                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                />
                            )}
                        </Link>
                    );
                })}
            </motion.div>
        </nav>
    );
}
