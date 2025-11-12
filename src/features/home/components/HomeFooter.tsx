import Sidebar from "@/components/sidebar/Sidebar";
import { AlignJustifyIcon } from "lucide-react";
import { Link } from "react-router-dom";

const HomeFooter = () => {
    return (
        <footer className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between p-4">
            <Sidebar
                trigger={
                    <button className="p-2 text-white rounded-lg bg-accent active:bg-accent hover:bg-accent/75">
                        <AlignJustifyIcon size={30} />
                    </button>
                }
            ></Sidebar>

            <div className="flex flex-col items-center justify-center">
                <p className="text-xs text-black/50 dark:text-white">
                    Made with ❤️ by{" "}
                    <Link
                        to="https://www.linkedin.com/in/scisaif/"
                        className="underline hover:scale-105"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Saifullah Rahman
                    </Link>
                </p>
                <Link
                    to="mailto:saiflll284@gmail.com"
                    className="text-xs underline hover:scale-105"
                    target="_blank"
                    rel="noreferrer"
                >
                    saiflll284@gmail.com
                </Link>
            </div>
        </footer>
    );
};

export default HomeFooter;
