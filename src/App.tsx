import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Home from "./features/home/Home";
import HallOfFame from "./features/home/HallOfFame";
import Game from "./features/game/Game";
import Game2 from "./features/game2/Game2";
import AdminRoute from "./features/admin/AdminRoute";
import AnalyticsRoute from "./features/admin/AnalyticsRoute";
import AccountDeletion from "./features/account-deletion/AccountDeletion";
import PrivacyPolicy from "./features/privacy-policy/PrivacyPolicy";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { updateThemeColor } from "./redux/features/slices/mainSlice";
import { CredentialResponse, useGoogleOneTapLogin } from "@react-oauth/google";
import { decodeJwt } from "jose";
import { useSignUpMutation } from "./redux/features/apis/userApi";
import { setUser } from "./redux/features/slices/userSlice";
import { useTrackVisitMutation } from "./redux/features/apis/analyticsApi";

const GameRoute = () => {
    return <Game />;
};

const Game2Route = () => {
    return <Game2 />;
};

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

// Helper function to generate or retrieve guest_id
const getOrCreateGuestId = (): string => {
    let guestId = localStorage.getItem("wordomia_guest_id");
    if (!guestId) {
        guestId = `guest_${Date.now()}_${Math.random()
            .toString(36)
            .substring(2, 15)}`;
        localStorage.setItem("wordomia_guest_id", guestId);
    }
    return guestId;
};

const App: React.FC = () => {
    const dispatch = useAppDispatch();

    const [signUp] = useSignUpMutation();
    const [trackVisit] = useTrackVisitMutation();
    const { user } = useAppSelector((state) => state.user);

    useEffect(() => {
        const randomColor =
            THEME_COLORS[Math.floor(Math.random() * THEME_COLORS.length)];
        document.documentElement.style.setProperty("--accent", randomColor.hsl);
        dispatch(updateThemeColor(randomColor));
    }, []);

    // Track user visit after 5 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            const guestId = getOrCreateGuestId();
            const analyticsData: { guest_id: string; user_id?: string } = {
                guest_id: guestId,
            };

            // Include user_id if user is logged in
            if (user?._id) {
                analyticsData.user_id = user._id;
            }

            trackVisit(analyticsData).catch((error) => {
                console.error("Failed to track visit:", error);
            });
        }, 5000); // Wait 5 seconds before tracking

        return () => clearTimeout(timer);
    }, [user, trackVisit]);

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
                localStorage.setItem("wordomia_user", JSON.stringify(user));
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
            <div
                onContextMenu={handleContextMenu}
                className="w-full min-h-screen"
            >
                <Routes>
                    <Route path="/game/:map_id" element={<GameRoute />} />
                    <Route path="/game2/:map_id" element={<Game2Route />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/hall-of-fame" element={<HallOfFame />} />
                    <Route path="/admin" element={<AdminRoute />} />
                    <Route
                        path="/admin/analytics"
                        element={<AnalyticsRoute />}
                    />
                    <Route
                        path="/account-deletion"
                        element={<AccountDeletion />}
                    />
                    <Route
                        path="/privacy-policy"
                        element={<PrivacyPolicy />}
                    />
                </Routes>
            </div>
        </Router>
    );
};

export default App;
