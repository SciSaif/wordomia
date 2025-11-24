import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../../../components/ui/button";
import { ArrowLeft, Shield, MapPin, BarChart3 } from "lucide-react";

const AdminHeader: React.FC = () => {
    const location = useLocation();
    const isAnalyticsPage = location.pathname === "/admin/analytics";

    return (
        <header className="border-b backdrop-blur-sm bg-slate-900/50 border-slate-700">
            <div className="px-6 py-4 mx-auto max-w-7xl">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Link to="/">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-300 hover:text-white hover:bg-slate-800"
                            >
                                <ArrowLeft className="mr-2 w-4 h-4" />
                                Back to Home
                            </Button>
                        </Link>
                        <div className="flex items-center space-x-2">
                            <Shield className="w-5 h-5 text-purple-400" />
                            <h1 className="text-xl font-semibold text-white">
                                Admin Panel
                            </h1>
                        </div>
                    </div>
                    <nav className="flex space-x-2">
                        <Link to="/admin">
                            <Button
                                variant={!isAnalyticsPage ? "default" : "ghost"}
                                size="sm"
                                className={`tracking-tight ${
                                    !isAnalyticsPage
                                        ? "text-white bg-purple-600 hover:bg-purple-700"
                                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                                }`}
                            >
                                <MapPin className="mr-2 w-4 h-4" />
                                Maps
                            </Button>
                        </Link>
                        <Link to="/admin/analytics">
                            <Button
                                variant={isAnalyticsPage ? "default" : "ghost"}
                                size="sm"
                                className={`tracking-tight ${
                                    isAnalyticsPage
                                        ? "text-white bg-purple-600 hover:bg-purple-700"
                                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                                }`}
                            >
                                <BarChart3 className="mr-2 w-4 h-4" />
                                Analytics
                            </Button>
                        </Link>
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
