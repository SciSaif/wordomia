import Sidebar from "@/components/sidebar/Sidebar";
import { AlignJustifyIcon } from "lucide-react";
import { Link } from "react-router-dom";

const HomeFooter = () => {
    return (
        <footer className="flex fixed right-0 bottom-0 left-0 z-20 justify-between items-center p-4 border-t backdrop-blur-md bg-slate-900/30 border-white/10">
            <Sidebar
                trigger={
                    <button className="p-2 text-white rounded-lg transition-all bg-accent active:bg-accent hover:bg-accent/75">
                        <AlignJustifyIcon size={30} />
                    </button>
                }
            ></Sidebar>

            <div className="flex flex-col justify-center items-center">
                <p className="text-xs text-white/90">
                    Made with ❤️ by{" "}
                    <Link
                        to="https://www.linkedin.com/in/scisaif/"
                        className="inline-block underline transition-transform hover:scale-105"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Saifullah Rahman
                    </Link>
                </p>
                <Link
                    to="mailto:saiflll284@gmail.com"
                    className="inline-block text-xs underline transition-transform text-white/80 hover:scale-105"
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
