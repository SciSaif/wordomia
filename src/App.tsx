import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Header from "./features/game/components/Header";
import Footer from "./features/game/components/Footer";
import Home from "./features/home/Home";
import Game from "./features/game/Game";
import HomeHeader from "./features/home/components/HomeHeader";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { updateThemeColor } from "./redux/features/slices/mainSlice";
import { CredentialResponse, useGoogleOneTapLogin } from "@react-oauth/google";
import { decodeJwt } from "jose";
import { useSignUpMutation } from "./redux/features/apis/userApi";
import { setUser } from "./redux/features/slices/userSlice";

const THEME_COLORS = [
    { hsl: "0 100% 50%", hex: "#FF0000" },
    { hsl: "120 100% 50%", hex: "#00FF00" },
    { hsl: "182 100% 50%", hex: "#00F7FF" },
    { hsl: "310 100% 50%", hex: "#800080" },
    { hsl: "13 100% 68%", hex: "#FF7E5A" },
    { hsl: "51 100% 55%", hex: "#ffdc19" },
    { hsl: "180 100% 67%", hex: "#66eeee" },
    { hsl: "318 100% 38%", hex: "#82426f" },
    { hsl: "343 100% 54%", hex: "#ec255e" },
    { hsl: "300 100% 67%", hex: "#ff57ff" },
    { hsl: "133 100% 67%", hex: "#56ff7a" },
];

const App: React.FC = () => {
    const dispatch = useAppDispatch();

    const [signUp] = useSignUpMutation();
    const { user } = useAppSelector((state) => state.user);
    useEffect(() => {
        const randomColor =
            THEME_COLORS[Math.floor(Math.random() * THEME_COLORS.length)];
        document.documentElement.style.setProperty("--accent", randomColor.hsl);
        dispatch(updateThemeColor(randomColor));
    }, []);

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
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
            } catch (err) {
                console.error("Failed to sign up with Google:", err);
            }
        }
    };

    useGoogleOneTapLogin({
        onSuccess: handleGoogleLoginSuccess,
        onError: () => console.log("Failed to login with Google"),
        disabled: !!user,
    });

    return (
        <Router>
            <div onContextMenu={handleContextMenu}>
                <div onContextMenu={handleContextMenu}>
                    <Routes>
                        <Route
                            path="/game/:map_id"
                            element={
                                <>
                                    <Header />
                                    <Game />
                                    <Footer />
                                </>
                            }
                        />
                        <Route
                            path="/"
                            element={
                                <>
                                    <HomeHeader />
                                    <Home />
                                </>
                            }
                        />
                        <Route
                            path="/game/:map_id"
                            element={
                                <>
                                    <Header />
                                    <Game />
                                    <Footer />
                                </>
                            }
                        />
                        <Route
                            path="/"
                            element={
                                <>
                                    <HomeHeader />
                                    <Home />
                                </>
                            }
                        />
                    </Routes>
                </div>
            </div>
        </Router>
    );
};

export default App;
