import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BackgroundLines } from "@/components/ui/background-lines";
import HomeFooter from "./components/HomeFooter";
import { useAppSelector } from "../../redux/hooks";
import { Shield } from "lucide-react";

const Home = () => {
    const { user } = useAppSelector((state) => state.user);

    return (
        <div className="h-screen">
            <BackgroundLines className="flex z-10 flex-col justify-center items-center px-4 w-full h-screen">
                <h1 className="text-xl font-bold text-center text-black/75 dark:text-white">
                    A Massive Multiplayer Word Search Game With A HUGE Map!
                </h1>
                <div className="flex z-10 justify-center mt-4 space-x-4">
                    <Button asChild>
                        <Link to="/game/m1">Play now</Link>
                    </Button>
                    {user?.role === "admin" && (
                        <Button
                            asChild
                            variant="outline"
                            className="tracking-tight"
                        >
                            <Link to="/admin">
                                <Shield className="mr-2 w-4 h-4" />
                                Admin Panel
                            </Link>
                        </Button>
                    )}
                </div>
            </BackgroundLines>
            <HomeFooter />
        </div>
    );
};

export default Home;
