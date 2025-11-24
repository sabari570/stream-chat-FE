import React from "react";

export const TypingDots: React.FC = () => {
    const dotStyle = {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        backgroundColor: "#2563EB", // neutral gray
        display: "inline-block",
        animation: "typingBounce 1.2s infinite ease-in-out",
    } as React.CSSProperties;

    return (
        <>
            {/* keyframes need to be injected on component mount */}
            <style>
                {`
                    @keyframes typingBounce {
                        0%, 60%, 100% {
                            transform: translateY(0);
                        }
                        30% {
                            transform: translateY(-6px);
                        }
                    }
                `}
            </style>

            <div className="flex items-center gap-1 ml-1" role="status" aria-label="typing">
                <span style={{ ...dotStyle, animationDelay: "0ms" }} />
                <span style={{ ...dotStyle, animationDelay: "200ms" }} />
                <span style={{ ...dotStyle, animationDelay: "400ms" }} />
            </div>
        </>
    );
};
