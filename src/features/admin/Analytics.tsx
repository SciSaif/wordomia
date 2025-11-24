import React from "react";
import { useGetAnalyticsStatsQuery } from "../../redux/features/apis/analyticsApi";
import {
    BarChart3,
    Users,
    UserCheck,
} from "lucide-react";

const Analytics: React.FC = () => {
    const { data: analyticsData, isLoading: analyticsLoading } =
        useGetAnalyticsStatsQuery();

    if (analyticsLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
                <div className="text-xl text-white">Loading analytics...</div>
            </div>
        );
    }

    return (
        <div className="p-6 min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="mb-2 text-4xl font-bold text-white">
                        Analytics Dashboard
                    </h1>
                    <p className="text-slate-300">
                        View site-wide statistics and metrics
                    </p>
                </div>

                {/* Analytics Section */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="p-6 rounded-lg border backdrop-blur-sm bg-slate-800/50 border-slate-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Total Visits
                                </p>
                                <p className="mt-2 text-3xl font-bold text-white">
                                    {analyticsLoading
                                        ? "..."
                                        : analyticsData?.stats.totalVisits.toLocaleString() ||
                                          "0"}
                                </p>
                            </div>
                            <div className="p-3 rounded-lg bg-purple-600/20">
                                <BarChart3 className="w-8 h-8 text-purple-400" />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 rounded-lg border backdrop-blur-sm bg-slate-800/50 border-slate-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Unique Guests
                                </p>
                                <p className="mt-2 text-3xl font-bold text-white">
                                    {analyticsLoading
                                        ? "..."
                                        : analyticsData?.stats.totalUniqueGuests.toLocaleString() ||
                                          "0"}
                                </p>
                            </div>
                            <div className="p-3 rounded-lg bg-blue-600/20">
                                <Users className="w-8 h-8 text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 rounded-lg border backdrop-blur-sm bg-slate-800/50 border-slate-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Logged In Users
                                </p>
                                <p className="mt-2 text-3xl font-bold text-white">
                                    {analyticsLoading
                                        ? "..."
                                        : analyticsData?.stats.totalGuestsLoggedIn.toLocaleString() ||
                                          "0"}
                                </p>
                            </div>
                            <div className="p-3 rounded-lg bg-green-600/20">
                                <UserCheck className="w-8 h-8 text-green-400" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;

