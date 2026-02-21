"use client";

import { motion, AnimatePresence } from "framer-motion";

interface AnimatedTextProps {
    text: string;
    className?: string;
    delay?: number;
    highlightWords?: string[];
    highlightClassName?: string;
}

export function AnimatedText({
    text,
    className = "",
    delay = 0,
    highlightWords = [],
    highlightClassName = "text-forest-600 font-bold"
}: AnimatedTextProps) {
    const words = text.split(" ");

    const container = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.05, delayChildren: delay * i },
        }),
    };

    const child = {
        visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
        hidden: {
            opacity: 0,
            y: 20,
            filter: "blur(4px)",
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
    };

    return (
        <motion.div
            className={`flex flex-wrap gap-x-2 gap-y-1 ${className}`}
            variants={container}
            initial="hidden"
            animate="visible"
        >
            {words.map((word, index) => {
                const isHighlighted = highlightWords.some(hw => word.toLowerCase().includes(hw.toLowerCase()));
                return (
                    <motion.span
                        variants={child}
                        key={index}
                        className={isHighlighted ? highlightClassName : ""}
                    >
                        {word}
                    </motion.span>
                );
            })}
        </motion.div>
    );
}
