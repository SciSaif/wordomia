import Sidebar from "@/components/sidebar/Sidebar";
import { AlignJustifyIcon } from "lucide-react";
import { Link } from "react-router-dom";

const HomeFooter = () => {
    return (
        <footer className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between p-4 backdrop-blur-md bg-slate-900/30 border-t border-white/10">
            <Sidebar
                trigger={
                    <button className="p-2 text-white rounded-lg bg-accent active:bg-accent hover:bg-accent/75 transition-all">
                        <AlignJustifyIcon size={30} />
                    </button>
                }
            ></Sidebar>

            <div className="flex flex-col items-center justify-center">
                <p className="text-xs text-white/90">
                    Made with ❤️ by{" "}
                    <Link
                        to="https://www.linkedin.com/in/scisaif/"
                        className="underline hover:scale-105 transition-transform inline-block"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Saifullah Rahman
                    </Link>
                </p>
                <Link
                    to="mailto:saiflll284@gmail.com"
                    className="text-xs text-white/80 underline hover:scale-105 transition-transform inline-block"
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
