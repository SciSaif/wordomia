import { ReactNode, forwardRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface PlayfulButtonProps {
    children: ReactNode;
    asChild?: boolean;
    href?: string;
    size?: "sm" | "md" | "lg" | "xl";
    variant?: "primary" | "secondary";
    disabled?: boolean;
    onClick?: () => void;
    className?: string;
}

const PlayfulButton = forwardRef<HTMLButtonElement, PlayfulButtonProps>(
    (
        {
            children,
            asChild = false,
            href,
            size = "md",
            variant = "primary",
            disabled = false,
            onClick,
            className,
        },
        ref
    ) => {
        const sizeClasses = {
            sm: "px-4 py-2 text-sm",
            md: "px-6 py-3 text-base",
            lg: "px-8 py-4 text-lg",
            xl: "px-10 py-5 text-xl",
        };

        const variantClasses = {
            primary:
                "bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/70 hover:scale-105 active:scale-95",
            secondary:
                "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/70 hover:scale-105 active:scale-95",
        };

        const baseClasses =
            "relative inline-flex items-center justify-center font-bold tracking-tight rounded-2xl transition-all duration-300 transform-gpu overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";

        // Animated background gradient
        const animatedBg = (
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
        );

        if (asChild && href) {
            return (
                <Link
                    to={href}
                    className={cn(
                        baseClasses,
                        sizeClasses[size],
                        variantClasses[variant],
                        className
                    )}
                >
                    {animatedBg}
                    <span className="relative z-10">{children}</span>
                </Link>
            );
        }

        return (
            <button
                ref={ref}
                onClick={onClick}
                disabled={disabled}
                className={cn(
                    baseClasses,
                    sizeClasses[size],
                    variantClasses[variant],
                    className
                )}
            >
                {animatedBg}
                <span className="relative z-10">{children}</span>
            </button>
        );
    }
);

PlayfulButton.displayName = "PlayfulButton";

export default PlayfulButton;

