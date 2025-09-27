import { useState } from "react";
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

// Import React Hook Form and Zod
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import CustomInput from "./CustomInput";

const loginSchema = z.object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z.string().min(1, { message: "Password is required" }),
});

const signUpSchema = z
    .object({
        email: z.string().email({ message: "Invalid email address" }),
        username: z.string().min(1, { message: "Username is required" }),
        password: z
            .string()
            .min(6, { message: "Password must be at least 6 characters long" }),
        confirmPassword: z.string().min(6, {
            message: "Confirm Password must be at least 6 characters long",
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

type LoginFormInputs = z.infer<typeof loginSchema>;
type SignUpFormInputs = z.infer<typeof signUpSchema>;

const AuthButton = () => {
    const { theme } = useTheme();
    const dispatch = useDispatch();
    const [isLogin, setIsLogin] = useState(true); // State to toggle between login and signup
    const [open, setOpen] = useState(false);
    const [apiError, setApiError] = useState("");

    const [signUp, { isLoading: isSignUpLoading }] = useSignUpMutation();
    const [login, { isLoading: isLoginLoading }] = useLoginMutation();

    const schema = isLogin ? loginSchema : signUpSchema;
    type FormType = typeof schema extends typeof loginSchema
        ? LoginFormInputs
        : SignUpFormInputs;
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<FormType>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: FormType) => {
        setApiError("");
        if (isLogin) {
            // Handle login
            try {
                const res = await login({
                    email: data.email,
                    password: data.password,
                }).unwrap();
                dispatch(setUser(res.user));
                localStorage.setItem("user", JSON.stringify(res.user));
                setOpen(false);
                reset();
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
                    email: data.email,
                    username: data.username,
                    password: data.password,
                    avatar: "/avatar/1",
                    signup_mode: "local",
                }).unwrap();
                dispatch(setUser(user));
                localStorage.setItem("user", JSON.stringify(user));
                setOpen(false);
                reset();
            } catch (error) {
                console.error("Failed to sign up:", error);
                setApiError(
                    (error as { data: { message: string } }).data.message ||
                        "Failed to sign up"
                );
            }
        }
    };

    const handleGoogleLoginSuccess = async (
        credentialResponse: CredentialResponse
    ) => {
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
                localStorage.setItem("user", JSON.stringify(user));
                setOpen(false);
                reset();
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
                    reset();
                    setApiError("");
                }
            }}
            aria-label="Sign In/Sign Up"
        >
            <DialogTrigger asChild>
                <Button variant="outline" onClick={() => setOpen(true)}>
                    <LogIn /> Sign Up / Login
                </Button>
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

                <div className="flex justify-center w-full mb-4">
                    <GoogleLogin
                        onSuccess={handleGoogleLoginSuccess}
                        onError={() =>
                            console.log("Failed to login with Google")
                        }
                        theme={theme === "dark" ? "filled_black" : undefined}
                    />
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-2"
                >
                    <CustomInput
                        type="email"
                        label="Email"
                        error={errors.email}
                        {...register("email")}
                    />
                    {!isLogin && (
                        <CustomInput
                            label="Username"
                            error={errors.username}
                            {...register("username")}
                        />
                    )}

                    <CustomInput
                        type="password"
                        label="Password"
                        error={errors.password}
                        {...register("password")}
                    />
                    {!isLogin && (
                        <CustomInput
                            type="password"
                            label="Confirm Password"
                            error={errors.confirmPassword}
                            {...register("confirmPassword")}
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
                                    reset();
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
                                    reset();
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
