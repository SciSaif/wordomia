import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { LogIn } from "lucide-react";
import { Button } from "./ui/button";
import { CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { useTheme } from "./theme-provider";
import { decodeJwt } from "jose";
import { useDispatch } from "react-redux";
import {
    useLoginMutation,
    useSignUpMutation,
} from "@/redux/features/apis/userApi";
import { setUser } from "@/redux/features/slices/userSlice";
import CustomInput from "./CustomInput";
import { getRandomAvatar } from "@/utils/avatarConstants";
import {
    isReactNativeWebView,
    sendMessageToRN,
    setupRNMessageListener,
} from "@/webview-comm";

// Add interface for props
interface AuthButtonProps {
    trigger?: React.ReactNode;
}

const AuthButton = ({ trigger }: AuthButtonProps) => {
    const { theme } = useTheme();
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
            // Use idToken as google_token if available, otherwise use accessToken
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
        // Check if running in webview
        if (isReactNativeWebView()) {
            // Send message to React Native to initiate Google login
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
        // If not in webview, the GoogleLogin component will handle it
    };

    const handleGoogleLoginSuccess = async (
        credentialResponse: CredentialResponse
    ) => {
        // Only handle this if NOT in webview
        if (isReactNativeWebView()) {
            return;
        }

        const { credential } = credentialResponse;
        const payload = credential
            ? (decodeJwt(credential) as {
                  email: string;
                  name: string;
                  picture: string;
              })
            : undefined;
        if (payload) {
            const email = payload.email;
            const name = payload.name;
            const avatar = payload.picture;
            const username = name.replace(/\s+/g, "_");

            try {
                const { user } = await signUp({
                    email,
                    username,
                    avatar,
                    name,
                    signup_mode: "google",
                    google_token: credential,
                }).unwrap();
                dispatch(setUser(user));
                localStorage.setItem("wordomia_user", JSON.stringify(user));
                setOpen(false);
                resetForm();
            } catch (err) {
                console.error("Failed to sign up with Google:", err);
                setApiError("Failed to sign up with Google");
            }
        }
    };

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
                    // Fallback default button if no trigger passed
                    <Button variant="outline" onClick={() => setOpen(true)}>
                        <LogIn className="mr-2 w-4 h-4" /> Sign Up / Login
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isLogin ? "Login" : "Sign Up"}</DialogTitle>
                    <DialogDescription>
                        {isLogin
                            ? "Login to save the words you found"
                            : "Create an account to save the words you found"}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex justify-center mb-4 w-full">
                    {!isReactNativeWebView() ? (
                        <button
                            onClick={handleGoogleLoginClick}
                            className="flex items-center justify-center gap-3 w-full px-4 py-2.5 bg-white hover:bg-gray-50 active:bg-gray-100 border border-gray-300 rounded-md shadow-sm transition-all duration-150 ease-in-out"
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
                            <span className="text-sm font-medium text-gray-700">
                                Continue with Google
                            </span>
                        </button>
                    ) : (
                        <GoogleLogin
                            onSuccess={handleGoogleLoginSuccess}
                            onError={() =>
                                console.log("Failed to login with Google")
                            }
                            theme={
                                theme === "dark" ? "filled_black" : undefined
                            }
                        />
                    )}
                </div>

                <form onSubmit={onSubmit} className="flex flex-col gap-2">
                    <CustomInput
                        type="email"
                        label="Email"
                        error={errors.email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    {!isLogin && (
                        <CustomInput
                            label="Username"
                            error={errors.username}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    )}

                    <CustomInput
                        type="password"
                        label="Password"
                        error={errors.password}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {!isLogin && (
                        <CustomInput
                            type="password"
                            label="Confirm Password"
                            error={errors.confirmPassword}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    )}

                    {apiError && <div className="text-red-500">{apiError}</div>}
                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={isSignUpLoading || isLoginLoading}
                            className="w-full"
                        >
                            {isLogin ? "Login" : "Sign Up"}
                        </Button>
                    </DialogFooter>
                </form>

                <div className="mt-4 text-sm text-center">
                    {isLogin ? (
                        <p>
                            Don't have an account?{" "}
                            <Button
                                variant={"link"}
                                className="text-blue-500 hover:underline"
                                onClick={() => {
                                    setIsLogin(false);
                                    setApiError("");
                                    resetForm();
                                }}
                            >
                                Sign Up
                            </Button>
                        </p>
                    ) : (
                        <p>
                            Already have an account?{" "}
                            <Button
                                variant={"link"}
                                className="text-blue-500 hover:underline"
                                onClick={() => {
                                    setIsLogin(true);
                                    setApiError("");
                                    resetForm();
                                }}
                            >
                                Login
                            </Button>
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AuthButton;
