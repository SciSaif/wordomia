import React, { useEffect, useState, useRef } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatRelativeTime } from "@/lib/dateFunctions";

interface FoundWordPopupProps {
    user: {
        _id: string;
        email: string;
        username: string;
        avatar: string;
    };
    word: string;
    mouseX: number;
    mouseY: number;
    visible: boolean;
    foundAt?: string | Date;
}

export const FoundWordPopup: React.FC<FoundWordPopupProps> = ({
    user,
    word,
    mouseX,
    mouseY,
    visible,
    foundAt,
}) => {
    const [position, setPosition] = useState({ x: mouseX, y: mouseY });
    const [isPositioned, setIsPositioned] = useState(false);
    const popupRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!popupRef.current) return;

        const popup = popupRef.current;

        // Use requestAnimationFrame to ensure the popup is rendered before calculating position
        requestAnimationFrame(() => {
            const rect = popup.getBoundingClientRect();
            const offset = 15; // Offset from cursor
            const padding = 10; // Screen edge padding

            // mouseX and mouseY are now in board coordinates
            // We need to check edges using the popup's actual viewport position
            let finalX = mouseX + offset;
            let finalY = mouseY + offset;

            // Get the popup's viewport position for edge detection
            const popupViewportX = rect.left;
            const popupViewportY = rect.top;

            // Check if popup would go off right edge of viewport
            if (popupViewportX + rect.width > window.innerWidth - padding) {
                finalX = mouseX - rect.width - offset; // Show on left side of cursor
            }

            // Check if popup would go off bottom edge of viewport
            if (popupViewportY + rect.height > window.innerHeight - padding) {
                finalY = mouseY - rect.height - offset; // Show above cursor
            }

            // Check if popup would go off left edge
            if (popupViewportX < padding) {
                finalX = mouseX + offset;
            }

            // Check if popup would go off top edge
            if (popupViewportY < padding) {
                finalY = mouseY + offset;
            }

            setPosition({ x: finalX, y: finalY });
            setIsPositioned(true);
        });
    }, [mouseX, mouseY]);

    // Reset positioned state when visibility changes
    useEffect(() => {
        if (!visible) {
            setIsPositioned(false);
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <div
            ref={popupRef}
            className="absolute z-[100] pointer-events-none"
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                opacity: isPositioned ? 1 : 0,
                transition: "opacity 0.15s ease-in-out",
            }}
        >
            <div className="p-3 rounded-lg border shadow-2xl backdrop-blur-2xl duration-150 bg-white/40 dark:bg-black/40 border-white/20 dark:border-white/10 shadow-black/10 dark:shadow-black/50 animate-in fade-in zoom-in">
                <div className="flex gap-3 items-center min-w-[150px] ">
                    <Avatar className="w-10 h-10">
                        <AvatarImage src={user.avatar} alt={user.username} />
                        <AvatarFallback className="text-sm font-medium bg-primary text-primary-foreground">
                            {user.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            {user.username}
                        </span>

                        {foundAt && (
                            <span className="text-xs tracking-tight text-slate-400 dark:text-slate-500">
                                {formatRelativeTime(foundAt)}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
