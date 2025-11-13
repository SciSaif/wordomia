import React from "react";
import { AlignJustifyIcon } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Link } from "react-router-dom";
import Sidebar from "@/components/sidebar/Sidebar";

const Header = ({ mapId }: { mapId?: string }) => {
    return (
        <header className="absolute top-0 left-0 z-10 w-full md:w-fit">
            <div className="flex flex-row gap-2 items-center backdrop-blur-sm md:rounded-r-full bg-white/70 dark:bg-black/70">
                <Sidebar
                    mapId={mapId}
                    trigger={
                        <Button
                            variant="outline"
                            className="w-20 h-16 bg-transparent border-none outline-none hover:bg-black/10 dark:hover:bg-white/10"
                        >
                            <AlignJustifyIcon size={24} />
                        </Button>
                    }
                />
                <div className="">
                    <Link
                        to={"/"}
                        className="pr-4 text-4xl font-bold text-black dark:text-white"
                    >
                        <span className="text-accent">Word</span>omia
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default React.memo(Header);
