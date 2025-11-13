import React, { useState, useEffect } from "react";
import {
    useGetAllMapsQuery,
    useCreateMapMutation,
    useDeleteMapMutation,
    useUpdateMapMutation,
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

const Admin: React.FC = () => {
    const { data, isLoading, error } = useGetAllMapsQuery();
    const { data: analyticsData, isLoading: analyticsLoading } =
        useGetAnalyticsStatsQuery();
    const [createMap] = useCreateMapMutation();
    const [deleteMap] = useDeleteMapMutation();
    const [updateMap] = useUpdateMapMutation();
    const { toast } = useToast();

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [newMap, setNewMap] = useState({
        map_id: "",
        size: 200,
        map_name: "",
        map_description: "",
        category: "",
        no_help: false,
        words_to_place: 6000,
        direction_percentages: {
            across: 25,
            down: 25,
            diag1: 12.5,
            diag2: 12.5,
            diag3: 12.5,
            diag4: 12.5,
        },
    });
    const [editMap, setEditMap] = useState<{
        map_id: string;
        map_name?: string;
        map_description?: string;
        category?: string;
        no_help?: boolean;
        is_draft?: boolean;
        is_main?: boolean;
    } | null>(null);

    const handleCreateMap = async () => {
        try {
            await createMap(newMap).unwrap();
            toast({
                title: "Success",
                description: "Map created successfully!",
            });
            setIsCreateDialogOpen(false);
            setNewMap({
                map_id: "",
                size: 200,
                map_name: "",
                map_description: "",
                category: "",
                no_help: false,
                words_to_place: 6000,
                direction_percentages: {
                    across: 25,
                    down: 25,
                    diag1: 12.5,
                    diag2: 12.5,
                    diag3: 12.5,
                    diag4: 12.5,
                },
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error?.data?.error || "Failed to create map",
                variant: "destructive",
            });
        }
    };

    const handleDeleteMap = async (mapId: string) => {
        if (
            window.confirm(
                "Are you sure you want to delete this map? This action cannot be undone."
            )
        ) {
            try {
                await deleteMap({ map_id: mapId }).unwrap();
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
        });
        setIsEditDialogOpen(true);
    };

    const handleUpdateMap = async () => {
        if (!editMap) return;
        try {
            await updateMap(editMap).unwrap();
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

    const handleToggleDraft = async (mapId: string, currentDraft: boolean) => {
        try {
            await updateMap({
                map_id: mapId,
                is_draft: !currentDraft,
            }).unwrap();
            toast({
                title: "Success",
                description: `Map ${
                    !currentDraft ? "moved to draft" : "published"
                } successfully!`,
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error?.data?.error || "Failed to update map",
                variant: "destructive",
            });
        }
    };

    const handleViewWithAnswers = (mapId: string) => {
        window.open(`/game/${mapId}?showAnswers=true`, "_blank");
    };

    if (isLoading) {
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

    const maps = data?.maps || [];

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
                        <DialogContent className="max-w-5xl text-white bg-slate-800 border-slate-700 max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle className="text-white">
                                    Create New Map
                                </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-6">
                                {/* Basic Settings */}
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-300">
                                        Basic Settings
                                    </h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <Label
                                                htmlFor="map_id"
                                                className="text-slate-300"
                                            >
                                                Map ID *
                                            </Label>
                                            <Input
                                                id="map_id"
                                                value={newMap.map_id}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        map_id: e.target.value,
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="e.g., map_v1"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="size"
                                                className="text-slate-300"
                                            >
                                                Size *
                                            </Label>
                                            <Input
                                                id="size"
                                                type="number"
                                                value={newMap.size}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        size: parseInt(
                                                            e.target.value
                                                        ),
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="200"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="words_to_place"
                                                className="text-slate-300"
                                            >
                                                Words to place
                                            </Label>
                                            <Input
                                                id="words_to_place"
                                                type="number"
                                                value={newMap.words_to_place}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        words_to_place:
                                                            parseInt(
                                                                e.target.value
                                                            ),
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="6000"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Map Details */}
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-300">
                                        Map Details
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label
                                                htmlFor="map_name"
                                                className="text-slate-300"
                                            >
                                                Map Name
                                            </Label>
                                            <Input
                                                id="map_name"
                                                value={newMap.map_name}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        map_name:
                                                            e.target.value,
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="e.g., Beginner Level"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="category"
                                                className="text-slate-300"
                                            >
                                                Category
                                            </Label>
                                            <Input
                                                id="category"
                                                value={newMap.category}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        category:
                                                            e.target.value,
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="e.g., Animals, Food, etc."
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Label
                                                htmlFor="map_description"
                                                className="text-slate-300"
                                            >
                                                Description
                                            </Label>
                                            <Input
                                                id="map_description"
                                                value={newMap.map_description}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        map_description:
                                                            e.target.value,
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                                placeholder="A fun word search for beginners"
                                            />
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="no_help"
                                                checked={newMap.no_help}
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        no_help:
                                                            e.target.checked,
                                                    })
                                                }
                                                className="rounded"
                                            />
                                            <Label
                                                htmlFor="no_help"
                                                className="text-slate-300"
                                            >
                                                No Help Mode
                                            </Label>
                                        </div>
                                    </div>
                                </div>

                                {/* Direction Percentages Section */}
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-300">
                                        Direction Percentages (Optional)
                                    </h3>
                                    <p className="mb-3 text-xs text-slate-400">
                                        Configure the percentage of words placed
                                        in each direction. Values will be
                                        normalized to 100%.
                                    </p>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <Label
                                                htmlFor="across"
                                                className="text-xs text-slate-400"
                                            >
                                                Across (→)
                                            </Label>
                                            <Input
                                                id="across"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .across
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            across: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="down"
                                                className="text-xs text-slate-400"
                                            >
                                                Down (↓)
                                            </Label>
                                            <Input
                                                id="down"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .down
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            down: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="diag1"
                                                className="text-xs text-slate-400"
                                            >
                                                Diagonal SE (↘)
                                            </Label>
                                            <Input
                                                id="diag1"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .diag1
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            diag1: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="diag2"
                                                className="text-xs text-slate-400"
                                            >
                                                Diagonal SW (↙)
                                            </Label>
                                            <Input
                                                id="diag2"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .diag2
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            diag2: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="diag3"
                                                className="text-xs text-slate-400"
                                            >
                                                Diagonal NE (↗)
                                            </Label>
                                            <Input
                                                id="diag3"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .diag3
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            diag3: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="diag4"
                                                className="text-xs text-slate-400"
                                            >
                                                Diagonal NW (↖)
                                            </Label>
                                            <Input
                                                id="diag4"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={
                                                    newMap.direction_percentages
                                                        .diag4
                                                }
                                                onChange={(e) =>
                                                    setNewMap({
                                                        ...newMap,
                                                        direction_percentages: {
                                                            ...newMap.direction_percentages,
                                                            diag4: parseFloat(
                                                                e.target.value
                                                            ),
                                                        },
                                                    })
                                                }
                                                className="text-white bg-slate-700 border-slate-600"
                                            />
                                        </div>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">
                                        Total:{" "}
                                        {(
                                            newMap.direction_percentages
                                                .across +
                                            newMap.direction_percentages.down +
                                            newMap.direction_percentages.diag1 +
                                            newMap.direction_percentages.diag2 +
                                            newMap.direction_percentages.diag3 +
                                            newMap.direction_percentages.diag4
                                        ).toFixed(1)}
                                        %
                                    </p>
                                </div>

                                <div className="flex justify-end pt-4 space-x-2">
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            setIsCreateDialogOpen(false)
                                        }
                                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleCreateMap}
                                        disabled={
                                            !newMap.map_id || !newMap.size
                                        }
                                        className="tracking-tight text-white bg-purple-600 hover:bg-purple-700"
                                    >
                                        Create Map
                                    </Button>
                                </div>
                            </div>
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
                                window.open(`/game/${map.map_id}`, "_blank")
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
                                            handleViewWithAnswers(map.map_id);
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
                                            handleDeleteMap(map.map_id);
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
