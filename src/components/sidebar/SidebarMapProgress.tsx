import React from "react";

interface SidebarMapProgressProps {
    progress: number;
    found: number;
    total: number;
}

const SidebarMapProgress = ({
    progress,
    found,
    total,
}: SidebarMapProgressProps) => {
    return (
        <div className="p-3 rounded-xl bg-muted/20">
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold tracking-tight">
                    Progress
                </span>
                <span className="text-xs font-medium tracking-tight text-muted-foreground">
                    {found} / {total}
                </span>
            </div>
            <div className="relative w-full h-2 rounded-full bg-muted/50">
                <div
                    className="absolute top-0 left-0 h-full rounded-full transition-all duration-500 bg-primary"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
};

export default SidebarMapProgress;
