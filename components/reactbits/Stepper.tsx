"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

interface StepperProps {
    steps: string[];
    currentStep: number; // 0-indexed
    onStepClick?: (step: number) => void;
    className?: string;
}

export function Stepper({ steps, currentStep, onStepClick, className = "" }: StepperProps) {
    return (
        <div className={`flex items-center w-full ${className}`}>
            {steps.map((step, index) => {
                const isCompleted = currentStep > index;
                const isActive = currentStep === index;
                const isClickable = onStepClick && (isCompleted || isActive);

                return (
                    <div key={step} className="flex-1 flex items-center relative gap-2">
                        <button
                            onClick={() => isClickable && onStepClick!(index)}
                            disabled={!isClickable}
                            className={`flex flex-col items-center justify-center relative z-10 transition-all ${isClickable ? "cursor-pointer" : "cursor-default"
                                }`}
                        >
                            <motion.div
                                layout
                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${isCompleted
                                        ? "bg-forest-600 border-forest-600 text-white shadow-lg shadow-forest-500/30"
                                        : isActive
                                            ? "bg-white border-forest-600 text-forest-600 shadow-md shadow-forest-500/20"
                                            : "bg-earth-50 border-earth-200 text-earth-400"
                                    }`}
                            >
                                <AnimatePresence mode="wait">
                                    {isCompleted ? (
                                        <motion.div
                                            key="check"
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0, opacity: 0 }}
                                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                        >
                                            <Check size={20} strokeWidth={3} />
                                        </motion.div>
                                    ) : (
                                        <motion.span
                                            key="number"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="font-bold text-sm"
                                        >
                                            {index + 1}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                            <span
                                className={`text-xs font-semibold mt-2 hidden sm:block absolute top-[110%] w-24 text-center transition-colors duration-300 ${isActive ? "text-forest-700" : isCompleted ? "text-earth-700" : "text-earth-400"
                                    }`}
                            >
                                {step}
                            </span>
                        </button>

                        {index < steps.length - 1 && (
                            <div className="h-[2px] w-full flex-1 mx-2 relative bg-earth-200 rounded-full overflow-hidden">
                                <motion.div
                                    className="absolute top-0 left-0 h-full bg-forest-500"
                                    initial={{ width: "0%" }}
                                    animate={{ width: currentStep > index ? "100%" : "0%" }}
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
