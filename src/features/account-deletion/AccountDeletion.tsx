import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useDeleteAccountMutation } from "@/redux/features/apis/userApi";
import { logout } from "@/redux/features/slices/userSlice";
import {
    AlertTriangle,
    CheckCircle2,
    Trash2,
    User,
    Database,
    Shield,
    ArrowLeft,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AuthButton from "@/components/AuthButton";

const AccountDeletion = () => {
    const { user } = useAppSelector((state) => state.user);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [deleteAccount, { isLoading }] = useDeleteAccountMutation();

    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [deleteSuccess, setDeleteSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleDeleteAccount = async () => {
        try {
            await deleteAccount().unwrap();
            setDeleteSuccess(true);
            setShowConfirmDialog(false);
            localStorage.removeItem("wordomia_user");
            dispatch(logout());
        } catch (err) {
            setError(
                (err as { data?: { message?: string } })?.data?.message ||
                    "Failed to delete account. Please try again."
            );
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

            <div className="relative z-10 px-4 py-12 mx-auto max-w-3xl">
                {/* Back button */}
                <Link
                    to="/"
                    className="inline-flex gap-2 items-center mb-8 transition-colors text-white/70 hover:text-white"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Wordomia
                </Link>

                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="mb-2 text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400">
                        Wordomia
                    </h1>
                    <h2 className="text-2xl font-semibold text-white">
                        Account Deletion
                    </h2>
                </div>

                {/* Success message */}
                {deleteSuccess && (
                    <div className="p-6 mb-8 rounded-2xl border bg-green-500/20 border-green-500/30">
                        <div className="flex gap-3 items-center mb-3">
                            <CheckCircle2 className="w-6 h-6 text-green-400" />
                            <h3 className="text-lg font-semibold text-green-300">
                                Account Deleted Successfully
                            </h3>
                        </div>
                        <p className="text-green-200/80">
                            Your account and personal data have been permanently
                            deleted. Thank you for using Wordomia.
                        </p>
                        <Button
                            onClick={() => navigate("/")}
                            className="mt-4 bg-green-600 hover:bg-green-700"
                        >
                            Return to Home
                        </Button>
                    </div>
                )}

                {!deleteSuccess && (
                    <>
                        {/* Steps to delete */}
                        <div className="p-6 mb-8 rounded-2xl border backdrop-blur-sm bg-white/5 border-white/10">
                            <h3 className="flex gap-2 items-center mb-6 text-xl font-semibold text-white">
                                <User className="w-5 h-5 text-violet-400" />
                                How to Delete Your Account
                            </h3>

                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="flex justify-center items-center w-8 h-8 rounded-full bg-violet-500/20 shrink-0">
                                        <span className="text-sm font-bold text-violet-300">
                                            1
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-white">
                                            Sign in to your account
                                        </h4>
                                        <p className="text-sm text-white/60">
                                            Log in using your email/password or
                                            Google account that you used to
                                            create your Wordomia account.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex justify-center items-center w-8 h-8 rounded-full bg-violet-500/20 shrink-0">
                                        <span className="text-sm font-bold text-violet-300">
                                            2
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-white">
                                            Confirm your deletion request
                                        </h4>
                                        <p className="text-sm text-white/60">
                                            Click the "Delete My Account" button
                                            below and confirm your decision in
                                            the popup dialog.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex justify-center items-center w-8 h-8 rounded-full bg-violet-500/20 shrink-0">
                                        <span className="text-sm font-bold text-violet-300">
                                            3
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-white">
                                            Account deletion complete
                                        </h4>
                                        <p className="text-sm text-white/60">
                                            Your account and personal data will
                                            be permanently deleted immediately.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Data deletion info */}
                        <div className="p-6 mb-8 rounded-2xl border backdrop-blur-sm bg-white/5 border-white/10">
                            <h3 className="flex gap-2 items-center mb-6 text-xl font-semibold text-white">
                                <Database className="w-5 h-5 text-violet-400" />
                                What Data is Deleted
                            </h3>

                            <div className="space-y-6">
                                {/* Deleted immediately */}
                                <div>
                                    <h4 className="flex gap-2 items-center mb-3 font-medium text-red-300">
                                        <Trash2 className="w-4 h-4" />
                                        Deleted Immediately
                                    </h4>
                                    <ul className="space-y-2 text-sm text-white/70">
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                                            Email address
                                        </li>
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                                            Username and display name
                                        </li>
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                                            Profile avatar
                                        </li>
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                                            Password (if applicable)
                                        </li>
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                                            Analytics user association
                                        </li>
                                    </ul>
                                </div>

                                {/* Anonymized */}
                                <div>
                                    <h4 className="flex gap-2 items-center mb-3 font-medium text-amber-300">
                                        <Shield className="w-4 h-4" />
                                        Anonymized (for game integrity)
                                    </h4>
                                    <ul className="space-y-2 text-sm text-white/70">
                                        <li className="flex gap-2 items-center">
                                            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                                            Word discovery records - Your
                                            discoveries remain in the game but
                                            are no longer linked to your
                                            identity
                                        </li>
                                    </ul>
                                    <p className="mt-2 text-xs text-white/50">
                                        This ensures game leaderboards and
                                        history remain accurate while protecting
                                        your privacy.
                                    </p>
                                </div>

                                {/* Retention period */}
                                <div className="p-4 rounded-xl border bg-violet-500/10 border-violet-500/20">
                                    <p className="text-sm text-violet-200">
                                        <strong>Retention Period:</strong> All
                                        personal data is deleted immediately
                                        upon request. There is no retention
                                        period.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Action section */}
                        <div className="p-6 rounded-2xl border backdrop-blur-sm bg-white/5 border-white/10">
                            {user ? (
                                <div>
                                    <div className="flex gap-3 items-center mb-4">
                                        <img
                                            src={user.avatar}
                                            alt={user.username}
                                            className="w-12 h-12 rounded-full border-2 border-violet-500/50"
                                        />
                                        <div>
                                            <p className="font-medium text-white">
                                                {user.username}
                                            </p>
                                            <p className="text-sm text-white/60">
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="p-3 mb-4 text-sm text-red-300 rounded-lg border bg-red-500/20 border-red-500/30">
                                            {error}
                                        </div>
                                    )}

                                    <Button
                                        onClick={() =>
                                            setShowConfirmDialog(true)
                                        }
                                        variant="destructive"
                                        className="w-full bg-red-600 hover:bg-red-700"
                                    >
                                        <Trash2 className="mr-2 w-4 h-4" />
                                        Delete My Account
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <AlertTriangle className="mx-auto mb-4 w-12 h-12 text-amber-400" />
                                    <h4 className="mb-2 text-lg font-medium text-white">
                                        Sign In Required
                                    </h4>
                                    <p className="mb-4 text-sm text-white/60">
                                        Please sign in to your Wordomia account
                                        to delete it.
                                    </p>
                                    <AuthButton
                                        trigger={
                                            <Button className="bg-violet-600 hover:bg-violet-700">
                                                Sign In to Continue
                                            </Button>
                                        }
                                    />
                                </div>
                            )}
                        </div>

                        {/* Contact info */}
                        <p className="mt-8 text-sm text-center text-white/40">
                            If you have any questions about account deletion,
                            please contact us at{" "}
                            <a
                                href="mailto:support@wordomia.com"
                                className="text-violet-400 hover:underline"
                            >
                                support@wordomia.com
                            </a>
                        </p>
                    </>
                )}
            </div>

            {/* Confirmation Dialog */}
            <Dialog
                open={showConfirmDialog}
                onOpenChange={setShowConfirmDialog}
            >
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex gap-2 items-center text-red-500">
                            <AlertTriangle className="w-5 h-5" />
                            Confirm Account Deletion
                        </DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. Your account and all
                            associated personal data will be permanently
                            deleted.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4">
                        <p className="text-sm text-muted-foreground">
                            Are you sure you want to delete your Wordomia
                            account? You will lose access to:
                        </p>
                        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                            <li>• Your profile and username</li>
                            <li>• Word discovery credits</li>
                            <li>• All account settings</li>
                        </ul>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            variant="outline"
                            onClick={() => setShowConfirmDialog(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteAccount}
                            disabled={isLoading}
                        >
                            {isLoading
                                ? "Deleting..."
                                : "Yes, Delete My Account"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AccountDeletion;
