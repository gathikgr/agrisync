"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

interface CardProps {
    children: ReactNode;
    className?: string;
    hoverGlow?: boolean;
    glowColor?: string;
    onClick?: () => void;
}

export function Card({
    children,
    className = "",
    hoverGlow = true,
    glowColor = "rgba(101, 163, 13, 0.4)", // harvest-500
    onClick
}: CardProps) {
    return (
        <motion.div
            onClick={onClick}
            whileHover={hoverGlow ? { y: -4, scale: 1.01 } : {}}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`
        relative bg-white/95 backdrop-blur-md rounded-2xl border border-earth-100 shadow-earth-sm
        overflow-hidden transition-all duration-300
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
        >
            {hoverGlow && (
                <div
                    className="absolute inset-0 opacity-0 transition-opacity duration-300 hover:opacity-100 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle at 50% 120%, ${glowColor} 0%, transparent 60%)`,
                    }}
                />
            )}
            <div className="relative z-10 w-full h-full">
                {children}
            </div>
        </motion.div>
    );
}
