import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, LogIn } from "lucide-react";

interface WordFoundPopupProps {
    isOpen: boolean;
    onClose: () => void;
    foundWord: string;
    onLoginClick: () => void;
}

const WordFoundPopup: React.FC<WordFoundPopupProps> = ({
    isOpen,
    onClose,
    foundWord,
    onLoginClick,
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CheckCircle className="h-6 w-6 text-green-500" />
                        Word Found!
                    </DialogTitle>
                    <DialogDescription>
                        Great job! You found the word "{foundWord}".
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4">
                    <p className="text-center text-lg font-semibold text-green-600 mb-4">
                        "{foundWord.toUpperCase()}"
                    </p>
                    <p className="text-sm text-muted-foreground text-center">
                        To save this find and track your progress, you need to
                        be logged in.
                    </p>
                </div>

                <DialogFooter className="flex-col gap-2 sm:flex-row">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="w-full sm:w-auto"
                    >
                        Continue Playing
                    </Button>
                    <Button
                        onClick={onLoginClick}
                        className="w-full sm:w-auto flex items-center gap-2"
                    >
                        <LogIn className="h-4 w-4" />
                        Login to Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default WordFoundPopup;

