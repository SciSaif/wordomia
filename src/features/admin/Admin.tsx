import React, { useState } from "react";
import {
    useGetAllMapsQuery,
    useGetAllMaps2Query,
    useDeleteMapMutation,
    useDeleteMap2Mutation,
    useUpdateMapMutation,
    useUpdateMap2Mutation,
    useGetAllUsersQuery,
    AdminMap,
    AdminUser,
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
    Mail,
    Shield,
    CheckCircle,
    XCircle,
} from "lucide-react";
import { Switch } from "../../components/ui/switch";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import MapCreatorWithPreview from "./components/MapCreatorWithPreview";

const Admin: React.FC = () => {
    const { data, isLoading, error } = useGetAllMapsQuery();
    const { data: data2, isLoading: isLoading2 } = useGetAllMaps2Query();
    const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
    const [deleteMap] = useDeleteMapMutation();
    const [deleteMap2] = useDeleteMap2Mutation();
    const [updateMap] = useUpdateMapMutation();
    const [updateMap2] = useUpdateMap2Mutation();
    const { toast } = useToast();

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    const [activeTab, setActiveTab] = useState<"maps" | "users">("maps");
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
    const users = usersData?.users || [];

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
                            Manage your word search maps and users
                        </p>
                    </div>

                    {activeTab === "maps" && (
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
                    )}
                </div>

                {/* Tabs */}
                <div className="flex mb-6 space-x-2 border-b border-slate-700">
                    <button
                        onClick={() => setActiveTab("maps")}
                        className={`px-4 py-2 font-medium tracking-tight transition-colors border-b-2 ${
                            activeTab === "maps"
                                ? "text-purple-400 border-purple-400"
                                : "text-slate-400 border-transparent hover:text-slate-300"
                        }`}
                    >
                        Maps
                    </button>
                    <button
                        onClick={() => setActiveTab("users")}
                        className={`px-4 py-2 font-medium tracking-tight transition-colors border-b-2 ${
                            activeTab === "users"
                                ? "text-purple-400 border-purple-400"
                                : "text-slate-400 border-transparent hover:text-slate-300"
                        }`}
                    >
                        Users
                    </button>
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

                {/* Maps Tab */}
                {activeTab === "maps" && (
                    <>
                        {/* Maps Grid */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {maps.map((map: AdminMap) => (
                                <div
                                    key={map._id}
                                    className="p-6 rounded-lg border backdrop-blur-sm transition-all duration-200 cursor-pointer bg-slate-800/50 border-slate-700 hover:bg-slate-800/70"
                                    onClick={() =>
                                        window.open(
                                            `/${
                                                map.game_type === "curved"
                                                    ? "game2"
                                                    : "game"
                                            }/${map.map_id}`,
                                            "_blank"
                                        )
                                    }
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center space-x-2">
                                            <div>
                                                <div className="flex flex-wrap gap-2 items-center mb-1">
                                                    <h3 className="text-xl font-semibold text-white">
                                                        {map.map_name ||
                                                            map.map_id}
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
                                                    {map.game_type ===
                                                        "curved" && (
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
                                        <span>
                                            Category: {map.category || "None"}
                                        </span>
                                        <span>
                                            {map.no_help
                                                ? "No Help"
                                                : "Help Available"}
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
                    </>
                )}

                {/* Users Tab */}
                {activeTab === "users" && (
                    <div className="overflow-x-auto rounded-lg border backdrop-blur-sm bg-slate-800/50 border-slate-700">
                        {usersLoading ? (
                            <div className="flex justify-center items-center py-12">
                                <div className="text-xl text-white">
                                    Loading users...
                                </div>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="py-12 text-center">
                                <Users className="mx-auto mb-4 w-16 h-16 text-slate-600" />
                                <h3 className="mb-2 text-xl font-semibold text-slate-400">
                                    No users found
                                </h3>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="border-b bg-slate-800/70 border-slate-700">
                                    <tr>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Signup Mode
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Words Found
                                        </th>
                                        <th className="px-6 py-3 text-xs font-medium tracking-tight text-left uppercase text-slate-400">
                                            Joined
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700">
                                    {users.map((user: AdminUser) => (
                                        <tr
                                            key={user._id}
                                            className="transition-colors hover:bg-slate-800/50"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-3">
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.username}
                                                        className="w-10 h-10 rounded-full"
                                                    />
                                                    <div>
                                                        <div className="font-medium text-white">
                                                            {user.username}
                                                        </div>
                                                        {user.name && (
                                                            <div className="text-sm text-slate-400">
                                                                {user.name}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2 text-slate-300">
                                                    <Mail className="w-4 h-4 text-slate-500" />
                                                    <span>{user.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium tracking-tight rounded-full ${
                                                        user.role === "admin"
                                                            ? "text-purple-700 bg-purple-200"
                                                            : "text-blue-700 bg-blue-200"
                                                    }`}
                                                >
                                                    {user.role === "admin" && (
                                                        <Shield className="mr-1 w-3 h-3" />
                                                    )}
                                                    {user.role === "admin"
                                                        ? "Admin"
                                                        : "User"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-slate-300">
                                                    {user.signup_mode ===
                                                    "google"
                                                        ? "Google"
                                                        : "Local"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2">
                                                    {user.verified ? (
                                                        <CheckCircle className="w-5 h-5 text-green-400" />
                                                    ) : (
                                                        <XCircle className="w-5 h-5 text-red-400" />
                                                    )}
                                                    <span className="text-sm text-slate-300">
                                                        {user.verified
                                                            ? "Verified"
                                                            : "Unverified"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2">
                                                    <Target className="w-4 h-4 text-green-400" />
                                                    <span className="text-sm font-semibold text-white">
                                                        {user.totalWordsFound.toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm whitespace-nowrap text-slate-400">
                                                {new Date(
                                                    user.createdAt
                                                ).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
