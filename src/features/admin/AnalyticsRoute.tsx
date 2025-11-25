import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../../redux/hooks";
import Analytics from "./Analytics";
import AdminHeader from "./components/AdminHeader";

const AnalyticsRoute: React.FC = () => {
    const { user } = useAppSelector((state) => state.user);

    // Check if user is logged in and has admin role
    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (user.role !== "admin") {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
                <div className="text-center">
                    <h1 className="mb-4 text-2xl font-bold text-red-400">
                        Access Denied
                    </h1>
                    <p className="text-slate-300">
                        You don't have permission to access this page.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <>
            <AdminHeader />
            <Analytics />
        </>
    );
};

export default AnalyticsRoute;


