import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
    useGeneratePreviewMapMutation,
    useFinalizePreviewMapMutation,
    useDeletePreviewMapMutation,
    useGeneratePreviewMap2Mutation,
    useFinalizePreviewMap2Mutation,
    useDeletePreviewMap2Mutation,
} from "../../../redux/features/apis/adminApi";
import { useToast } from "../../../hooks/use-toast";
import { Loader2, Eye, Save, Sparkles, Trash2 } from "lucide-react";

type MapCreatorWithPreviewProps = {
    onClose: () => void;
    onSuccess: () => void;
};

const MapCreatorWithPreview: React.FC<MapCreatorWithPreviewProps> = ({
    onClose,
    onSuccess,
}) => {
    const { toast } = useToast();
    const [generatePreview, { isLoading: isGenerating }] =
        useGeneratePreviewMapMutation();
    const [finalizeMap, { isLoading: isFinalizing }] =
        useFinalizePreviewMapMutation();
    const [deletePreview] = useDeletePreviewMapMutation();
    const [generatePreview2, { isLoading: isGenerating2 }] =
        useGeneratePreviewMap2Mutation();
    const [finalizeMap2, { isLoading: isFinalizing2 }] =
        useFinalizePreviewMap2Mutation();
    const [deletePreview2] = useDeletePreviewMap2Mutation();

    const [previewMapId, setPreviewMapId] = useState<string | null>(null);
    const [iframeKey, setIframeKey] = useState(0);
    const [enableCurvedWords, setEnableCurvedWords] = useState(false);

    const [mapConfig, setMapConfig] = useState({
        size: 200,
        map_name: "",
        map_description: "",
        category: "",
        no_help: false,
        words_to_place: 6000,
        max_turns: 5,
        direction_percentages: {
            across: 25,
            down: 25,
            diag1: 12.5,
            diag2: 12.5,
            diag3: 12.5,
            diag4: 12.5,
        },
    });

    const [finalMapId, setFinalMapId] = useState("");

    // Cleanup preview map when component unmounts
    useEffect(() => {
        return () => {
            if (previewMapId) {
                if (enableCurvedWords) {
                    deletePreview2();
                } else {
                    deletePreview();
                }
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [previewMapId, enableCurvedWords]);

    const handleGeneratePreview = async () => {
        try {
            let result;
            if (enableCurvedWords) {
                const { direction_percentages, ...configWithoutDirections } =
                    mapConfig;
                result = await generatePreview2(
                    configWithoutDirections
                ).unwrap();
            } else {
                result = await generatePreview(mapConfig).unwrap();
            }
            setPreviewMapId(result.map_id);
            // Force iframe to reload by changing key
            setIframeKey((prev) => prev + 1);
            toast({
                title: "Preview Generated",
                description:
                    "Map preview generated successfully! Check the preview on the right.",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error?.data?.error || "Failed to generate preview",
                variant: "destructive",
            });
        }
    };

    const handleSaveMap = async () => {
        if (!finalMapId) {
            toast({
                title: "Error",
                description: "Please provide a Map ID",
                variant: "destructive",
            });
            return;
        }

        if (!previewMapId) {
            toast({
                title: "Error",
                description:
                    "No preview map to save. Generate a preview first.",
                variant: "destructive",
            });
            return;
        }

        try {
            if (enableCurvedWords) {
                await finalizeMap2({
                    new_map_id: finalMapId,
                    map_name: mapConfig.map_name,
                    map_description: mapConfig.map_description,
                    category: mapConfig.category,
                    no_help: mapConfig.no_help,
                }).unwrap();
            } else {
                await finalizeMap({
                    new_map_id: finalMapId,
                    map_name: mapConfig.map_name,
                    map_description: mapConfig.map_description,
                    category: mapConfig.category,
                    no_help: mapConfig.no_help,
                }).unwrap();
            }

            toast({
                title: "Success",
                description: "Map saved successfully!",
            });
            setPreviewMapId(null);
            onSuccess();
            onClose();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error?.data?.error || "Failed to save map",
                variant: "destructive",
            });
        }
    };

    const handleDiscard = async () => {
        if (previewMapId) {
            try {
                if (enableCurvedWords) {
                    await deletePreview2().unwrap();
                } else {
                    await deletePreview().unwrap();
                }
                setPreviewMapId(null);
                setIframeKey((prev) => prev + 1);
                toast({
                    title: "Preview Discarded",
                    description: "Preview map deleted successfully.",
                });
            } catch (error: any) {
                toast({
                    title: "Error",
                    description:
                        error?.data?.error || "Failed to delete preview",
                    variant: "destructive",
                });
            }
        }
    };

    const totalPercentage = (
        mapConfig.direction_percentages.across +
        mapConfig.direction_percentages.down +
        mapConfig.direction_percentages.diag1 +
        mapConfig.direction_percentages.diag2 +
        mapConfig.direction_percentages.diag3 +
        mapConfig.direction_percentages.diag4
    ).toFixed(1);

    return (
        <div className="flex gap-6 h-[85vh]">
            {/* Left Side - Configuration Form */}
            <div className="overflow-y-auto flex-1 pr-4">
                <div className="space-y-6">
                    {/* Basic Settings */}
                    <div>
                        <h3 className="mb-3 text-sm font-semibold text-slate-300">
                            Basic Settings
                        </h3>
                        <div className="flex items-center mb-4 space-x-2">
                            <input
                                type="checkbox"
                                id="enable_curved_words"
                                checked={enableCurvedWords}
                                onChange={(e) =>
                                    setEnableCurvedWords(e.target.checked)
                                }
                                className="rounded"
                            />
                            <Label
                                htmlFor="enable_curved_words"
                                className="text-slate-300"
                            >
                                Enable Curved Words
                            </Label>
                        </div>
                        {enableCurvedWords && (
                            <div className="mb-4">
                                <Label
                                    htmlFor="max_turns"
                                    className="text-slate-300"
                                >
                                    Max Turns
                                </Label>
                                <Input
                                    id="max_turns"
                                    type="number"
                                    min="0"
                                    value={mapConfig.max_turns}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            max_turns:
                                                parseInt(e.target.value) || 5,
                                        })
                                    }
                                    className="text-white bg-slate-700 border-slate-600"
                                    placeholder="5"
                                />
                                <p className="mt-1 text-xs tracking-tight text-slate-500">
                                    Maximum number of turns allowed in word
                                    paths (default: 5)
                                </p>
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label
                                    htmlFor="size"
                                    className="text-slate-300"
                                >
                                    Size (Grid Half-Dimension) *
                                </Label>
                                <Input
                                    id="size"
                                    type="number"
                                    value={mapConfig.size}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            size: parseInt(e.target.value) || 0,
                                        })
                                    }
                                    className="text-white bg-slate-700 border-slate-600"
                                    placeholder="200"
                                />
                                <p className="mt-1 text-xs text-slate-500">
                                    Creates a {mapConfig.size * 2}x
                                    {mapConfig.size * 2} grid
                                </p>
                            </div>
                            <div>
                                <Label
                                    htmlFor="words_to_place"
                                    className="text-slate-300"
                                >
                                    Words to Place
                                </Label>
                                <Input
                                    id="words_to_place"
                                    type="number"
                                    value={mapConfig.words_to_place}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            words_to_place:
                                                parseInt(e.target.value) || 0,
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
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="map_name"
                                    className="text-slate-300"
                                >
                                    Map Name
                                </Label>
                                <Input
                                    id="map_name"
                                    value={mapConfig.map_name}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            map_name: e.target.value,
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
                                    value={mapConfig.category}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            category: e.target.value,
                                        })
                                    }
                                    className="text-white bg-slate-700 border-slate-600"
                                    placeholder="e.g., Animals, Food, etc."
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="map_description"
                                    className="text-slate-300"
                                >
                                    Description
                                </Label>
                                <Input
                                    id="map_description"
                                    value={mapConfig.map_description}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            map_description: e.target.value,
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
                                    checked={mapConfig.no_help}
                                    onChange={(e) =>
                                        setMapConfig({
                                            ...mapConfig,
                                            no_help: e.target.checked,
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

                    {/* Direction Percentages */}
                    {!enableCurvedWords && (
                        <div>
                            <h3 className="mb-3 text-sm font-semibold text-slate-300">
                                Direction Percentages
                            </h3>
                            <p className="mb-3 text-xs tracking-tight text-slate-400">
                                Configure the percentage of words placed in each
                                direction. Values will be normalized to 100%.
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
                                            mapConfig.direction_percentages
                                                .across
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    across:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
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
                                            mapConfig.direction_percentages.down
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    down:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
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
                                            mapConfig.direction_percentages
                                                .diag1
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    diag1:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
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
                                            mapConfig.direction_percentages
                                                .diag2
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    diag2:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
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
                                            mapConfig.direction_percentages
                                                .diag3
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    diag3:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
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
                                            mapConfig.direction_percentages
                                                .diag4
                                        }
                                        onChange={(e) =>
                                            setMapConfig({
                                                ...mapConfig,
                                                direction_percentages: {
                                                    ...mapConfig.direction_percentages,
                                                    diag4:
                                                        parseFloat(
                                                            e.target.value
                                                        ) || 0,
                                                },
                                            })
                                        }
                                        className="text-white bg-slate-700 border-slate-600"
                                    />
                                </div>
                            </div>
                            <p className="mt-2 text-xs text-slate-500">
                                Total: {totalPercentage}%
                            </p>
                        </div>
                    )}

                    {/* Generate Preview Button */}
                    <Button
                        onClick={handleGeneratePreview}
                        disabled={
                            isGenerating || isGenerating2 || !mapConfig.size
                        }
                        className="w-full tracking-tight text-white bg-purple-600 hover:bg-purple-700"
                    >
                        {isGenerating || isGenerating2 ? (
                            <>
                                <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                Generating Preview...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 w-4 h-4" />
                                {previewMapId
                                    ? "Regenerate Preview"
                                    : "Generate Preview"}
                            </>
                        )}
                    </Button>

                    {/* Save Section - Only shown when preview exists */}
                    {previewMapId && (
                        <div className="p-4 rounded-lg border bg-slate-700/50 border-slate-600">
                            <h3 className="mb-3 text-sm font-semibold text-slate-300">
                                Save Map
                            </h3>
                            <p className="mb-3 text-xs tracking-tight text-slate-400">
                                Once you're satisfied with the preview, provide
                                a unique Map ID to save this map permanently.
                            </p>
                            <div className="mb-3">
                                <Label
                                    htmlFor="final_map_id"
                                    className="text-slate-300"
                                >
                                    Map ID *
                                </Label>
                                <Input
                                    id="final_map_id"
                                    value={finalMapId}
                                    onChange={(e) =>
                                        setFinalMapId(e.target.value)
                                    }
                                    className="text-white bg-slate-700 border-slate-600"
                                    placeholder="e.g., map_v1"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleSaveMap}
                                    disabled={
                                        isFinalizing ||
                                        isFinalizing2 ||
                                        !finalMapId
                                    }
                                    className="flex-1 tracking-tight text-white bg-green-600 hover:bg-green-700"
                                >
                                    {isFinalizing || isFinalizing2 ? (
                                        <>
                                            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="mr-2 w-4 h-4" />
                                            Save Map
                                        </>
                                    )}
                                </Button>
                                <Button
                                    onClick={handleDiscard}
                                    variant="outline"
                                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                                >
                                    <Trash2 className="mr-2 w-4 h-4" />
                                    Discard
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side - Preview */}
            <div className="flex-1 rounded-lg border bg-slate-900 border-slate-700">
                <div className="flex items-center p-4 border-b border-slate-700">
                    <Eye className="mr-2 w-5 h-5 text-purple-400" />
                    <h3 className="text-lg font-semibold text-white">
                        Map Preview
                    </h3>
                </div>
                <div className="h-[calc(100%-60px)]">
                    {previewMapId ? (
                        <iframe
                            key={iframeKey}
                            src={`/${
                                enableCurvedWords ? "game2" : "game"
                            }/${previewMapId}?showAnswers=true`}
                            className="w-full h-full rounded-b-lg"
                            title="Map Preview"
                        />
                    ) : (
                        <div className="flex flex-col justify-center items-center h-full text-center">
                            <Sparkles className="mb-4 w-16 h-16 text-slate-600" />
                            <p className="mb-2 text-lg font-semibold text-slate-400">
                                No Preview Yet
                            </p>
                            <p className="text-sm text-slate-500">
                                Configure your map settings and click "Generate
                                Preview"
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MapCreatorWithPreview;
