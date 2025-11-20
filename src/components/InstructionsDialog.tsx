import React, { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    HandIcon,
    Move,
    Mouse,
    ZoomIn,
    Hand,
    Info,
    Pointer,
} from "lucide-react";

interface InstructionsDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const InstructionsDialog: React.FC<InstructionsDialogProps> = ({
    isOpen,
    onClose,
}) => {
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    useEffect(() => {
        const checkTouchDevice = () => {
            setIsTouchDevice(
                typeof window !== "undefined" &&
                    ("ontouchstart" in window ||
                        navigator.maxTouchPoints > 0 ||
                        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                            navigator.userAgent
                        ))
            );
        };
        checkTouchDevice();
    }, []);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex gap-2 items-center">
                        <Info className="w-5 h-5 text-primary" />
                        How to Play
                    </DialogTitle>
                    <DialogDescription>
                        Learn the controls to navigate and find words
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-6">
                    {isTouchDevice ? (
                        // Touch Device Instructions (Mobile/iPad)
                        <>
                            {/* Panning */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <Hand className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Pan Around
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Slide one finger around to move the map
                                </p>
                            </div>

                            {/* Zooming */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <ZoomIn className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Zoom In/Out
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Pinch with two fingers to zoom
                                </p>
                            </div>

                            {/* Word Selection */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <HandIcon className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Select Words
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Tap the{" "}
                                    <HandIcon className="inline mx-1 w-4 h-4" />{" "}
                                    icon in the bottom left corner to enter word
                                    selection mode, then tap and drag to select
                                    words
                                </p>
                            </div>

                            {/* Panning in Selection Mode */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <Move className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Pan in Selection Mode
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    While selecting words, use two fingers to
                                    pan around
                                </p>
                            </div>
                        </>
                    ) : (
                        // Desktop Instructions
                        <>
                            {/* Panning */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <Mouse className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Pan Around
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Hold right mouse button and drag to move the
                                    map
                                </p>
                            </div>

                            {/* Zooming */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <ZoomIn className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Zoom In/Out
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Scroll the mouse wheel to zoom
                                </p>
                            </div>

                            {/* Word Selection */}
                            <div className="space-y-2">
                                <div className="flex gap-2 items-center">
                                    <Pointer className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Select Words
                                    </h3>
                                </div>
                                <p className="pl-7 text-sm tracking-tight text-muted-foreground">
                                    Left-click and drag to select words on the
                                    grid
                                </p>
                            </div>

                            {/* Keyboard Controls - Desktop only */}
                            <div className="pt-2 space-y-2 border-t">
                                <div className="flex gap-2 items-center">
                                    <Move className="w-5 h-5 text-primary" />
                                    <h3 className="font-semibold tracking-tight">
                                        Keyboard Controls
                                    </h3>
                                </div>
                                <div className="space-y-1.5 pl-7">
                                    <div className="flex gap-2 items-center tracking-tight">
                                        <span className="px-1.5 py-0.5 font-mono text-[10px] bg-muted rounded min-w-[60px] text-center">
                                            WASD
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            Move around
                                        </span>
                                    </div>
                                    <div className="flex gap-2 items-center tracking-tight">
                                        <span className="px-1.5 py-0.5 font-mono text-[10px] bg-muted rounded min-w-[60px] text-center">
                                            E/Q
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            Zoom in/out
                                        </span>
                                    </div>
                                    <div className="flex gap-2 items-center tracking-tight">
                                        <span className="px-1.5 py-0.5 font-mono text-[10px] bg-muted rounded min-w-[60px] text-center">
                                            R
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            Reset view
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button onClick={onClose} className="w-full sm:w-auto">
                        Got it!
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default InstructionsDialog;
