import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";

const AdminHeader: React.FC = () => {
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
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
