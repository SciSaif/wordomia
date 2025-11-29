import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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

interface AuthDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const AuthDialog: React.FC<AuthDialogProps> = ({ isOpen, onClose }) => {
    const { theme } = useTheme();
    const dispatch = useDispatch();
    const [isLogin, setIsLogin] = useState(true); // State to toggle between login and signup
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

        // Email validation
        newErrors.email = validateEmail(email);

        // Username validation (only for signup)
        if (!isLogin) {
            if (!username) {
                newErrors.username = "Username is required";
            }
        }

        // Password validation
        if (!password) {
            newErrors.password = "Password is required";
        } else if (!isLogin && password.length < 6) {
            newErrors.password = "Password must be at least 6 characters long";
        }

        // Confirm password validation (only for signup)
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

        // Return true if no errors
        return !Object.values(newErrors).some((error) => error !== "");
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setApiError("");

        if (!validateForm()) {
            return;
        }

        if (isLogin) {
            // Handle login
            try {
                const res = await login({
                    email,
                    password,
                }).unwrap();
                dispatch(setUser(res.user));
                localStorage.setItem("wordomia_user", JSON.stringify(res.user));
                onClose();
                resetForm();
            } catch (error) {
                console.error("Failed to login:", error);
                setApiError(
                    (error as { data: { message: string } }).data.message ||
                        "Failed to login"
                );
            }
        } else {
            // Handle sign up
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
                onClose();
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
            onClose();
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
            const username = name.replace(/\s+/g, "_"); // Replace spaces with underscores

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
                onClose();
                resetForm();
            } catch (err) {
                console.error("Failed to sign up with Google:", err);
                setApiError("Failed to sign up with Google");
            }
        }
    };

    const handleDialogOpenChange = (open: boolean) => {
        if (!open) {
            onClose();
            resetForm();
            setApiError("");
        }
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={handleDialogOpenChange}
            aria-label="Sign In/Sign Up"
        >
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
                    {isReactNativeWebView() ? (
                        <Button
                            onClick={handleGoogleLoginClick}
                            className="w-full"
                            variant="outline"
                        >
                            Continue with Google
                        </Button>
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

export default AuthDialog;
