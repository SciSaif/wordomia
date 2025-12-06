import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogTrigger,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    LogIn,
    Sparkles,
    Mail,
    Lock,
    User,
    Eye,
    EyeOff,
    X,
} from "lucide-react";
import { Button } from "./ui/button";
import { useGoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import {
    useLoginMutation,
    useSignUpMutation,
} from "@/redux/features/apis/userApi";
import { setUser } from "@/redux/features/slices/userSlice";
import { getRandomAvatar } from "@/utils/avatarConstants";
import {
    isReactNativeWebView,
    sendMessageToRN,
    setupRNMessageListener,
} from "@/webview-comm";
import { cn } from "@/lib/utils";

// Glass input component for the auth form
const GlassInput = ({
    type = "text",
    label,
    icon: Icon,
    error,
    value,
    onChange,
    showPasswordToggle,
}: {
    type?: string;
    label: string;
    icon: React.ElementType;
    error?: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    showPasswordToggle?: boolean;
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputType = showPasswordToggle
        ? showPassword
            ? "text"
            : "password"
        : type;

    return (
        <div className="space-y-1">
            <div
                className={cn(
                    "flex relative gap-3 items-center px-4 py-3 rounded-xl border transition-all duration-300",
                    "backdrop-blur-sm bg-white/5",
                    error
                        ? "border-red-500/50 focus-within:border-red-400"
                        : "border-white/10 focus-within:border-fuchsia-400/50 focus-within:bg-white/10"
                )}
            >
                <Icon
                    size={18}
                    className={cn(
                        "transition-colors shrink-0",
                        error ? "text-red-400" : "text-slate-400"
                    )}
                />
                <input
                    type={inputType}
                    placeholder={label}
                    value={value}
                    onChange={onChange}
                    className="flex-1 text-sm text-white bg-transparent placeholder:text-slate-500 focus:outline-none"
                />
                {showPasswordToggle && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="transition-colors text-slate-400 hover:text-white"
                    >
                        {showPassword ? (
                            <EyeOff size={18} />
                        ) : (
                            <Eye size={18} />
                        )}
                    </button>
                )}
            </div>
            {error && (
                <p className="pl-1 text-xs text-red-400 animate-fade-in">
                    {error}
                </p>
            )}
        </div>
    );
};

// Add interface for props
interface AuthButtonProps {
    trigger?: React.ReactNode;
}

const AuthButton = ({ trigger }: AuthButtonProps) => {
    const dispatch = useDispatch();
    const [isLogin, setIsLogin] = useState(true);
    const [open, setOpen] = useState(false);
    const [apiError, setApiError] = useState("");

    // Form fields
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Form errors
    const [errors, setErrors] = useState({
        email: "",
        username: "",
        password: "",
        confirmPassword: "",
    });

    const [signUp, { isLoading: isSignUpLoading }] = useSignUpMutation();
    const [login, { isLoading: isLoginLoading }] = useLoginMutation();

    const resetForm = () => {
        setEmail("");
        setUsername("");
        setPassword("");
        setConfirmPassword("");
        setErrors({
            email: "",
            username: "",
            password: "",
            confirmPassword: "",
        });
    };

    const validateEmail = (email: string): string => {
        if (!email) return "Email is required";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) return "Invalid email address";
        return "";
    };

    const validateForm = () => {
        const newErrors = {
            email: "",
            username: "",
            password: "",
            confirmPassword: "",
        };

        newErrors.email = validateEmail(email);

        if (!isLogin) {
            if (!username) {
                newErrors.username = "Username is required";
            }
        }

        if (!password) {
            newErrors.password = "Password is required";
        } else if (!isLogin && password.length < 6) {
            newErrors.password = "Password must be at least 6 characters long";
        }

        if (!isLogin) {
            if (!confirmPassword) {
                newErrors.confirmPassword = "Confirm Password is required";
            } else if (confirmPassword.length < 6) {
                newErrors.confirmPassword =
                    "Confirm Password must be at least 6 characters long";
            } else if (password !== confirmPassword) {
                newErrors.confirmPassword = "Passwords do not match";
            }
        }

        setErrors(newErrors);
        return !Object.values(newErrors).some((error) => error !== "");
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setApiError("");

        if (!validateForm()) {
            return;
        }

        if (isLogin) {
            try {
                const res = await login({ email, password }).unwrap();
                dispatch(setUser(res.user));
                localStorage.setItem("wordomia_user", JSON.stringify(res.user));
                setOpen(false);
                resetForm();
            } catch (error) {
                console.error("Failed to login:", error);
                setApiError(
                    (error as { data: { message: string } }).data.message ||
                        "Failed to login"
                );
            }
        } else {
            try {
                const { user } = await signUp({
                    email,
                    username,
                    password,
                    avatar: getRandomAvatar(),
                    signup_mode: "local",
                }).unwrap();
                dispatch(setUser(user));
                localStorage.setItem("wordomia_user", JSON.stringify(user));
                setOpen(false);
                resetForm();
            } catch (error) {
                console.error("Failed to sign up:", error);
                setApiError(
                    (error as { data: { message: string } }).data.message ||
                        "Failed to sign up"
                );
            }
        }
    };

    // Setup listener for auth messages from React Native
    useEffect(() => {
        if (!isReactNativeWebView()) {
            return;
        }

        const cleanup = setupRNMessageListener(undefined, (authData) => {
            if (authData.type === "success") {
                handleGoogleAuthSuccess(authData);
            } else if (authData.type === "error") {
                setApiError(authData.error || "Failed to sign up with Google");
            }
        });

        return cleanup;
    }, []);

    const handleGoogleAuthSuccess = async (authData: any) => {
        const { email, name, picture, idToken } = authData;

        if (!email || !name) {
            setApiError("Failed to get user information from Google");
            return;
        }

        const avatar = picture || getRandomAvatar();
        const username = name.replace(/\s+/g, "_");

        try {
            const googleToken = idToken || authData.accessToken;

            const { user } = await signUp({
                email,
                username,
                avatar,
                name,
                signup_mode: "google",
                google_token: googleToken,
            }).unwrap();
            dispatch(setUser(user));
            localStorage.setItem("wordomia_user", JSON.stringify(user));
            setOpen(false);
            resetForm();
        } catch (err) {
            console.error("Failed to sign up with Google:", err);
            setApiError("Failed to sign up with Google");
        }
    };

    const handleGoogleLoginClick = () => {
        if (isReactNativeWebView()) {
            sendMessageToRN({
                type: "auth",
                payload: {
                    action: "initiate-google-login",
                    data: {
                        timestamp: new Date().toISOString(),
                    },
                },
            });
        }
    };

    // Google Login hook for web (non-webview)
    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                // Fetch user info from Google
                const userInfoResponse = await fetch(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    {
                        headers: {
                            Authorization: `Bearer ${tokenResponse.access_token}`,
                        },
                    }
                );
                const userInfo = await userInfoResponse.json();

                const email = userInfo.email;
                const name = userInfo.name;
                const avatar = userInfo.picture;
                const username = name.replace(/\s+/g, "_");

                const { user } = await signUp({
                    email,
                    username,
                    avatar,
                    name,
                    signup_mode: "google",
                    google_token: tokenResponse.access_token,
                }).unwrap();
                dispatch(setUser(user));
                localStorage.setItem("wordomia_user", JSON.stringify(user));
                setOpen(false);
                resetForm();
            } catch (err) {
                console.error("Failed to sign up with Google:", err);
                setApiError("Failed to sign up with Google");
            }
        },
        onError: () => {
            console.log("Failed to login with Google");
            setApiError("Failed to login with Google");
        },
    });

    const isLoading = isSignUpLoading || isLoginLoading;

    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                setOpen(open);
                if (!open) {
                    resetForm();
                    setApiError("");
                }
            }}
        >
            <DialogTrigger asChild>
                {trigger ? (
                    trigger
                ) : (
                    <Button variant="outline" onClick={() => setOpen(true)}>
                        <LogIn className="mr-2 w-4 h-4" /> Sign Up / Login
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent
                className={cn(
                    "sm:max-w-[420px] p-0 overflow-hidden",
                    "bg-gradient-to-b from-slate-900/95 to-slate-950/95",
                    "backdrop-blur-2xl border-fuchsia-500/20",
                    "shadow-[0_0_60px_-10px_rgba(168,85,247,0.3)]",
                    "rounded-2xl"
                )}
                hideClose={true}
            >
                {/* Decorative Background Elements */}
                <div className="overflow-hidden absolute inset-0 pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl bg-fuchsia-500/20" />
                    <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full blur-3xl bg-violet-500/20" />
                    <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 bg-pink-500/10" />
                </div>

                {/* Accessibility: Hidden title and description for screen readers */}
                <DialogTitle className="sr-only">
                    {isLogin ? "Sign In" : "Sign Up"}
                </DialogTitle>
                <DialogDescription className="sr-only">
                    {isLogin
                        ? "Sign in to your account"
                        : "Create a new account"}
                </DialogDescription>

                {/* Close Button */}
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className={cn(
                        "absolute top-4 right-4 z-20",
                        "flex justify-center items-center w-8 h-8 rounded-full",
                        "text-fuchsia-300 bg-fuchsia-500/10 hover:bg-fuchsia-500/20",
                        "transition-colors cursor-pointer"
                    )}
                >
                    <X size={16} />
                </button>

                <div className="relative z-10 p-6">
                    {/* Header */}
                    <div className="mb-6 text-center">
                        {/* Animated Icon */}
                        <div className="inline-flex justify-center items-center mb-4 w-16 h-16 bg-gradient-to-br rounded-2xl border from-fuchsia-500/20 to-violet-500/20 border-fuchsia-500/20">
                            <Sparkles className="w-8 h-8 text-fuchsia-400 animate-pulse" />
                        </div>

                        <h2 className="mb-2 text-2xl font-bold text-white">
                            {isLogin ? "Welcome Back!" : "Join Wordomia"}
                        </h2>
                        <p className="text-sm text-slate-400">
                            {isLogin
                                ? "Sign in to continue your word adventure"
                                : "Create an account and start collecting words"}
                        </p>
                    </div>

                    {/* Google Login */}
                    <div className="mb-6">
                        {isReactNativeWebView() ? (
                            <button
                                onClick={handleGoogleLoginClick}
                                className={cn(
                                    "flex items-center justify-center gap-3 w-full px-4 py-3.5",
                                    "bg-white/5 hover:bg-white/10 active:bg-white/15",
                                    "border border-white/10 rounded-xl",
                                    "transition-all duration-200"
                                )}
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                                <span className="text-sm font-medium text-white">
                                    Continue with Google
                                </span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => googleLogin()}
                                className={cn(
                                    "flex items-center justify-center gap-3 w-full px-4 py-3.5",
                                    "bg-white/5 hover:bg-white/10 active:bg-white/15",
                                    "border border-white/10 rounded-xl",
                                    "transition-all duration-200 cursor-pointer"
                                )}
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                                <span className="text-sm font-medium text-white">
                                    Continue with Google
                                </span>
                            </button>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="flex gap-4 items-center mb-6">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent to-transparent via-white/20" />
                        <span className="text-xs tracking-wider uppercase text-slate-500">
                            or
                        </span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent to-transparent via-white/20" />
                    </div>

                    {/* Form */}
                    <form onSubmit={onSubmit} className="space-y-4">
                        <GlassInput
                            type="email"
                            label="Email address"
                            icon={Mail}
                            error={errors.email}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        {!isLogin && (
                            <GlassInput
                                label="Username"
                                icon={User}
                                error={errors.username}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        )}

                        <GlassInput
                            type="password"
                            label="Password"
                            icon={Lock}
                            error={errors.password}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            showPasswordToggle
                        />

                        {!isLogin && (
                            <GlassInput
                                type="password"
                                label="Confirm Password"
                                icon={Lock}
                                error={errors.confirmPassword}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                showPasswordToggle
                            />
                        )}

                        {apiError && (
                            <div className="px-4 py-3 rounded-xl border bg-red-500/10 border-red-500/20">
                                <p className="text-sm text-red-400">
                                    {apiError}
                                </p>
                            </div>
                        )}

                        <DialogFooter className="pt-2">
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className={cn(
                                    "w-full h-12 rounded-xl font-semibold text-white",
                                    "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-pink-500",
                                    "hover:from-fuchsia-400 hover:via-violet-400 hover:to-pink-400",
                                    "shadow-[0_0_30px_-5px_rgba(168,85,247,0.5)]",
                                    "transition-all duration-300",
                                    "disabled:opacity-50 disabled:cursor-not-allowed"
                                )}
                            >
                                {isLoading ? (
                                    <div className="flex gap-2 items-center">
                                        <div className="w-4 h-4 rounded-full border-2 animate-spin border-white/30 border-t-white" />
                                        <span>Please wait...</span>
                                    </div>
                                ) : (
                                    <span>
                                        {isLogin ? "Sign In" : "Create Account"}
                                    </span>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>

                    {/* Toggle Login/Signup */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-400">
                            {isLogin
                                ? "Don't have an account?"
                                : "Already have an account?"}{" "}
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setApiError("");
                                    resetForm();
                                }}
                                className="font-semibold text-fuchsia-400 transition-colors hover:text-fuchsia-300"
                            >
                                {isLogin ? "Sign Up" : "Sign In"}
                            </button>
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AuthButton;
