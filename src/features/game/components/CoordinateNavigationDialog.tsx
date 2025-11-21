import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLazyGetMapChunkQuery } from "@/redux/features/apis/mapApi";
import { useLazyGetMapChunk2Query } from "@/redux/features/apis/mapApi2";

type CoordinateNavigationDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mapId: string;
    currentCoordinates: { x: number; y: number };
    onNavigate: (x: number, y: number) => void;
    gameType?: "curved" | string;
};

/**
 * Calculates map coordinate limits based on map_size.
 * For map_size=20, the grid goes from -10 to +10.
 */
const calculateMapLimits = (mapSize: number) => {
    return {
        minX: -mapSize / 2,
        maxX: mapSize / 2,
        minY: -mapSize / 2,
        maxY: mapSize / 2,
    };
};

const CoordinateNavigationDialog = ({
    open,
    onOpenChange,
    mapId,
    currentCoordinates,
    onNavigate,
    gameType,
}: CoordinateNavigationDialogProps) => {
    const [x, setX] = useState<string>(currentCoordinates.x.toString());
    const [y, setY] = useState<string>(currentCoordinates.y.toString());
    const [mapSize, setMapSize] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isCurved = gameType === "curved";
    const [triggerGetMapChunk] = useLazyGetMapChunkQuery();
    const [triggerGetMapChunk2] = useLazyGetMapChunk2Query();

    // Fetch map_size when dialog opens
    useEffect(() => {
        if (open && !mapSize) {
            const fetchMapSize = async () => {
                try {
                    setIsLoading(true);
                    setError(null);
                    // Fetch chunk at (0, 0) to get map_size
                    const result = isCurved
                        ? await triggerGetMapChunk2({
                              x: 0,
                              y: 0,
                              map_id: mapId,
                          }).unwrap()
                        : await triggerGetMapChunk({
                              x: 0,
                              y: 0,
                              map_id: mapId,
                          }).unwrap();
                    setMapSize(result.map_size);
                } catch (err) {
                    console.error("Error fetching map size:", err);
                    setError("Failed to load map information");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchMapSize();
        }
    }, [open, mapId, mapSize, isCurved, triggerGetMapChunk, triggerGetMapChunk2]);

    // Update input values when current coordinates change
    useEffect(() => {
        if (open) {
            setX(currentCoordinates.x.toString());
            setY(currentCoordinates.y.toString());
        }
    }, [currentCoordinates, open]);

    const handleNavigate = () => {
        const xNum = parseInt(x, 10);
        const yNum = parseInt(y, 10);

        if (isNaN(xNum) || isNaN(yNum)) {
            setError("Please enter valid numbers for coordinates");
            return;
        }

        if (mapSize === null) {
            setError("Map information not loaded yet");
            return;
        }

        const limits = calculateMapLimits(mapSize);

        if (
            xNum < limits.minX ||
            xNum > limits.maxX ||
            yNum < limits.minY ||
            yNum > limits.maxY
        ) {
            setError(
                `Coordinates must be within bounds: X: ${limits.minX} to ${limits.maxX}, Y: ${limits.minY} to ${limits.maxY}`
            );
            return;
        }

        setError(null);
        onNavigate(xNum, yNum);
        onOpenChange(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleNavigate();
        }
    };

    const limits = mapSize ? calculateMapLimits(mapSize) : null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] backdrop-blur-xl bg-white/40 dark:bg-black/40 border-white/20 dark:border-white/10 shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="tracking-tight">
                        Navigate to Coordinate
                    </DialogTitle>
                    <DialogDescription className="tracking-tight">
                        Enter the coordinates you want to navigate to on the
                        map.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* Map Limits Display - Single Line */}
                    {limits && (
                        <div className="p-3 text-xs tracking-tight rounded-lg border backdrop-blur-sm border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/30">
                            <div className="font-semibold text-foreground">
                                Map Limits: X: {limits.minX} to {limits.maxX},
                                Y: {limits.minY} to {limits.maxY}
                            </div>
                        </div>
                    )}

                    {/* Coordinate Inputs */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label
                                htmlFor="x-coordinate"
                                className="tracking-tight"
                            >
                                X Coordinate
                            </Label>
                            <Input
                                id="x-coordinate"
                                type="number"
                                value={x}
                                onChange={(e) => {
                                    setX(e.target.value);
                                    setError(null);
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter X"
                                disabled={isLoading}
                                className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/20 dark:border-white/10"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="y-coordinate"
                                className="tracking-tight"
                            >
                                Y Coordinate
                            </Label>
                            <Input
                                id="y-coordinate"
                                type="number"
                                value={y}
                                onChange={(e) => {
                                    setY(e.target.value);
                                    setError(null);
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter Y"
                                disabled={isLoading}
                                className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/20 dark:border-white/10"
                            />
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-2 text-xs tracking-tight rounded-md border backdrop-blur-sm border-destructive/50 bg-destructive/10 text-destructive">
                            {error}
                        </div>
                    )}

                    {/* Loading State */}
                    {isLoading && (
                        <div className="text-sm tracking-tight text-center text-muted-foreground">
                            Loading map information...
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => {
                            setError(null);
                            onNavigate(0, 0);
                            onOpenChange(false);
                        }}
                        disabled={isLoading || mapSize === null}
                        className="backdrop-blur-sm"
                    >
                        Go to (0,0)
                    </Button>
                    <Button
                        onClick={handleNavigate}
                        disabled={isLoading || mapSize === null}
                        className="backdrop-blur-sm"
                    >
                        Navigate
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default CoordinateNavigationDialog;
