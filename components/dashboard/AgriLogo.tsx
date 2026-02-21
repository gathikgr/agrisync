export function AgriLogo({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {/* Central stalk and taproot */}
            <path d="M12 2v20" />

            {/* Horizontal ground line */}
            <path d="M4 16h16" />

            {/* Wheat grains (pointing up) */}
            <path d="M12 14c-2.5-1-4-2.5-4-4.5 2 1 4 2 4 4.5z" />
            <path d="M12 14c2.5-1 4-2.5 4-4.5-2 1-4 2-4 4.5z" />

            <path d="M12 10c-2-1-3-2-3-3.5 1.5 1 3 2 3 3.5z" />
            <path d="M12 10c2-1 3-2 3-3.5-1.5 1-3 2-3 3.5z" />

            <path d="M12 6c-1.5-1-2-1.5-2-2.5 1 .5 2 1.5 2 2.5z" />
            <path d="M12 6c1.5-1 2-1.5 2-2.5-1 .5-2 1.5-2 2.5z" />

            {/* Top tip */}
            <path d="M10.5 2.5c1-1 1.5-1.5 1.5-1.5s.5.5 1.5 1.5-1.5 2-1.5 2-1.5-1-1.5-2z" />

            {/* Roots (pointing down) */}
            <path d="M12 16l-5 5" />
            <path d="M8 19l2 2" />

            <path d="M10 17l2 2" />

            <path d="M12 16l5 5" />
            <path d="M16 19l-2 2" />

            <path d="M14 17l-2 2" />
        </svg>
    );
}
