import React, { useState } from "react";
import {
    useGetAllMapsQuery,
    useGetAllMaps2Query,
    useDeleteMapMutation,
    useDeleteMap2Mutation,
    useUpdateMapMutation,
    useUpdateMap2Mutation,
    AdminMap,
} from "../../redux/features/apis/adminApi";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../../components/ui/dialog";
import { useToast } from "../../hooks/use-toast";
import {
    Trash2,
    Plus,
    MapPin,
    Users,
    Target,
    Calendar,
    ExternalLink,
    Eye,
    Edit,
    BarChart3,
    UserCheck,
} from "lucide-react";
import { Switch } from "../../components/ui/switch";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import { useGetAnalyticsStatsQuery } from "../../redux/features/apis/analyticsApi";
import MapCreatorWithPreview from "./components/MapCreatorWithPreview";

const Admin: React.FC = () => {
    const { data, isLoading, error } = useGetAllMapsQuery();
    const { data: data2, isLoading: isLoading2 } = useGetAllMaps2Query();
    const { data: analyticsData, isLoading: analyticsLoading } =
        useGetAnalyticsStatsQuery();
    const [deleteMap] = useDeleteMapMutation();
    const [deleteMap2] = useDeleteMap2Mutation();
    const [updateMap] = useUpdateMapMutation();
    const [updateMap2] = useUpdateMap2Mutation();
    const { toast } = useToast();

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editMap, setEditMap] = useState<{
        map_id: string;
        map_name?: string;
        map_description?: string;
        category?: string;
        no_help?: boolean;
        is_draft?: boolean;
        is_main?: boolean;
        game_type?: string;
    } | null>(null);

    const handleDeleteMap = async (map: AdminMap) => {
        if (
            window.confirm(
                "Are you sure you want to delete this map? This action cannot be undone."
            )
        ) {
            try {
                if (map.game_type === "curved") {
                    await deleteMap2({ map_id: map.map_id }).unwrap();
                } else {
                    await deleteMap({ map_id: map.map_id }).unwrap();
                }
                toast({
                    title: "Success",
                    description: "Map deleted successfully!",
                });
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error?.data?.error || "Failed to delete map",
                    variant: "destructive",
                });
            }
        }
    };

    const handleEditMapClick = (map: AdminMap) => {
        setEditMap({
            map_id: map.map_id,
            map_name: map.map_name,
            map_description: map.map_description,
            category: map.category,
            no_help: map.no_help,
            is_draft: map.is_draft,
            is_main: map.is_main,
            game_type: map.game_type,
        });
        setIsEditDialogOpen(true);
    };

    const handleUpdateMap = async () => {
        if (!editMap) return;
        try {
            if (editMap.game_type === "curved") {
                await updateMap2(editMap).unwrap();
            } else {
                await updateMap(editMap).unwrap();
            }
            toast({
                title: "Success",
                description: "Map updated successfully!",
            });
            setIsEditDialogOpen(false);
            setEditMap(null);
        } catch (error: any) {
            toast({
                title: "Error",
                description: error?.data?.error || "Failed to update map",
                variant: "destructive",
            });
        }
    };

    const handleViewWithAnswers = (map: AdminMap) => {
        const gameRoute = map.game_type === "curved" ? "game2" : "game";
        window.open(`/${gameRoute}/${map.map_id}?showAnswers=true`, "_blank");
    };

    if (isLoading || isLoading2) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
                <div className="text-xl text-white">Loading maps...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
                <div className="text-xl text-red-400">Error loading maps</div>
            </div>
        );
    }

    // Combine both map types
    const maps = [...(data?.maps || []), ...(data2?.maps || [])];

    return (
        <div className="p-6 min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="mb-2 text-4xl font-bold text-white">
                            Admin Dashboard
                        </h1>
                        <p className="text-slate-300">
                            Manage your word search maps
                        </p>
                    </div>

                    <Dialog
                        open={isCreateDialogOpen}
                        onOpenChange={setIsCreateDialogOpen}
                    >
                        <DialogTrigger asChild>
                            <Button className="tracking-tight text-white bg-purple-600 hover:bg-purple-700">
                                <Plus className="mr-2 w-4 h-4" />
                                Create New Map
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[95vw] text-white bg-slate-800 border-slate-700 max-h-[95vh] p-6">
                            <DialogHeader>
                                <DialogTitle className="text-white">
                                    Create New Map with Preview
                                </DialogTitle>
                            </DialogHeader>
                            <MapCreatorWithPreview
                                onClose={() => setIsCreateDialogOpen(false)}
                                onSuccess={() => {
                                    // Map list will automatically refresh due to invalidatesTags
                                }}
                            />
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Edit Map Dialog */}
                <Dialog
                    open={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                >
                    <DialogContent className="max-w-2xl text-white bg-slate-800 border-slate-700">
                        <DialogHeader>
                            <DialogTitle className="text-white">
                                Edit Map
                            </DialogTitle>
                        </DialogHeader>
                        {editMap && (
                            <div className="space-y-4">
                                <div>
                                    <Label
                                        htmlFor="edit_map_name"
                                        className="text-slate-300"
                                    >
                                        Map Name
                                    </Label>
                                    <Input
                                        id="edit_map_name"
                                        value={editMap.map_name || ""}
                                        onChange={(e) =>
                                            setEditMap({
                                                ...editMap,
                                                map_name: e.target.value,
                                            })
                                        }
                                        className="text-white bg-slate-700 border-slate-600"
                                        placeholder="e.g., Beginner Level"
                                    />
                                </div>
                                <div>
                                    <Label
                                        htmlFor="edit_map_description"
                                        className="text-slate-300"
                                    >
                                        Description
                                    </Label>
                                    <Input
                                        id="edit_map_description"
                                        value={editMap.map_description || ""}
                                        onChange={(e) =>
                                            setEditMap({
                                                ...editMap,
                                                map_description: e.target.value,
                                            })
                                        }
                                        className="text-white bg-slate-700 border-slate-600"
                                        placeholder="A fun word search for beginners"
                                    />
                                </div>
                                <div>
                                    <Label
                                        htmlFor="edit_category"
                                        className="text-slate-300"
                                    >
                                        Category
                                    </Label>
                                    <Input
                                        id="edit_category"
                                        value={editMap.category || ""}
                                        onChange={(e) =>
                                            setEditMap({
                                                ...editMap,
                                                category: e.target.value,
                                            })
                                        }
                                        className="text-white bg-slate-700 border-slate-600"
                                        placeholder="e.g., Animals, Food, etc."
                                    />
                                </div>
                                <div className="flex justify-between items-center p-4 rounded-lg bg-slate-700/50">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="edit_no_help"
                                            className="text-slate-300"
                                        >
                                            No Help Mode
                                        </Label>
                                        <p className="text-xs text-slate-400">
                                            Disable help features for this map
                                        </p>
                                    </div>
                                    <Switch
                                        id="edit_no_help"
                                        checked={editMap.no_help || false}
                                        onCheckedChange={(checked) =>
                                            setEditMap({
                                                ...editMap,
                                                no_help: checked,
                                            })
                                        }
                                    />
                                </div>
                                <div className="flex justify-between items-center p-4 rounded-lg bg-slate-700/50">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="edit_is_draft"
                                            className="text-slate-300"
                                        >
                                            Draft Status
                                        </Label>
                                        <p className="text-xs text-slate-400">
                                            Published maps are visible to all
                                            users
                                        </p>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        <span className="text-sm text-slate-400">
                                            {editMap.is_draft
                                                ? "Draft"
                                                : "Published"}
                                        </span>
                                        <Switch
                                            id="edit_is_draft"
                                            checked={!editMap.is_draft}
                                            onCheckedChange={(checked) =>
                                                setEditMap({
                                                    ...editMap,
                                                    is_draft: !checked,
                                                })
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-between items-center p-4 rounded-lg border bg-purple-900/30 border-purple-500/50">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="edit_is_main"
                                            className="font-semibold text-slate-300"
                                        >
                                            Main Map
                                        </Label>
                                        <p className="text-xs tracking-tight text-slate-400">
                                            Only one map can be the main map. It
                                            appears on the home page.
                                        </p>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        <span className="text-sm text-slate-400">
                                            {editMap.is_main
                                                ? "Main"
                                                : "Regular"}
                                        </span>
                                        <Switch
                                            id="edit_is_main"
                                            checked={editMap.is_main || false}
                                            onCheckedChange={(checked) =>
                                                setEditMap({
                                                    ...editMap,
                                                    is_main: checked,
                                                })
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end pt-4 space-x-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setIsEditDialogOpen(false);
                                            setEditMap(null);
                                        }}
                                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleUpdateMap}
                                        className="tracking-tight text-white bg-purple-600 hover:bg-purple-700"
                                    >
                                        Update Map
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Analytics Section */}
                <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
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

                {/* Maps Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {maps.map((map: AdminMap) => (
                        <div
                            key={map._id}
                            className="p-6 rounded-lg border backdrop-blur-sm transition-all duration-200 cursor-pointer bg-slate-800/50 border-slate-700 hover:bg-slate-800/70"
                            onClick={() =>
                                window.open(
                                    `/${map.game_type === "curved" ? "game2" : "game"}/${map.map_id}`,
                                    "_blank"
                                )
                            }
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center space-x-2">
                                    <div>
                                        <div className="flex flex-wrap gap-2 items-center mb-1">
                                            <h3 className="text-xl font-semibold text-white">
                                                {map.map_name || map.map_id}
                                            </h3>
                                            {map.is_main && (
                                                <span className="px-2 py-0.5 text-xs font-medium tracking-tight text-purple-700 bg-purple-200 rounded">
                                                    Main Map
                                                </span>
                                            )}
                                            {map.is_draft && (
                                                <span className="px-2 py-0.5 text-xs font-medium tracking-tight text-amber-700 bg-amber-200 rounded">
                                                    Draft
                                                </span>
                                            )}
                                            {!map.is_draft && (
                                                <span className="px-2 py-0.5 text-xs font-medium tracking-tight text-green-700 bg-green-200 rounded">
                                                    Published
                                                </span>
                                            )}
                                            {map.game_type === "curved" && (
                                                <span className="px-2 py-0.5 text-xs font-medium tracking-tight text-blue-700 bg-blue-200 rounded">
                                                    Curved
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-400">
                                            {map.map_id}
                                        </p>
                                    </div>
                                    <ExternalLink className="w-4 h-4 text-slate-500" />
                                </div>
                                <div className="flex space-x-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditMapClick(map);
                                        }}
                                        className="text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                                        title="Edit map"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleViewWithAnswers(map);
                                        }}
                                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                                        title="View with answers"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteMap(map);
                                        }}
                                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                                        title="Delete map"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {map.map_description && (
                                <p className="mb-4 text-sm text-slate-300">
                                    {map.map_description}
                                </p>
                            )}

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center space-x-2">
                                    <MapPin className="w-4 h-4 text-blue-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Chunks
                                        </p>
                                        <p className="text-sm font-semibold text-white">
                                            {map.stats.totalChunks}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Target className="w-4 h-4 text-green-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Words
                                        </p>
                                        <p className="text-sm font-semibold text-white">
                                            {map.stats.totalWords}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Users className="w-4 h-4 text-purple-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Found
                                        </p>
                                        <p className="text-sm font-semibold text-white">
                                            {map.stats.foundWords}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Calendar className="w-4 h-4 text-orange-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Size
                                        </p>
                                        <p className="text-sm font-semibold text-white">
                                            {map.size}x{map.size}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Info */}
                            <div className="flex justify-between items-center text-xs text-slate-500">
                                <span>Category: {map.category || "None"}</span>
                                <span>
                                    {map.no_help ? "No Help" : "Help Available"}
                                </span>
                            </div>

                            {/* Click hint */}
                            <div className="mt-3 text-xs text-center text-slate-600">
                                Click to play this map
                            </div>
                        </div>
                    ))}
                </div>

                {maps.length === 0 && (
                    <div className="py-12 text-center">
                        <MapPin className="mx-auto mb-4 w-16 h-16 text-slate-600" />
                        <h3 className="mb-2 text-xl font-semibold text-slate-400">
                            No maps found
                        </h3>
                        <p className="text-slate-500">
                            Create your first map to get started!
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
