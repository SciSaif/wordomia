import { apiSlice } from "../apiSlice";

interface SubmitFeedbackRequest {
    message: string;
    email?: string;
    user_id?: string;
}

interface SubmitFeedbackResponse {
    message: string;
    feedback: {
        _id: string;
        message: string;
        email?: string;
        user_id?: string;
        createdAt: string;
        updatedAt: string;
    };
}

export const feedbackApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        submitFeedback: build.mutation<
            SubmitFeedbackResponse,
            SubmitFeedbackRequest
        >({
            query: (data) => ({
                url: "feedback/submit",
                method: "POST",
                body: data,
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useSubmitFeedbackMutation } = feedbackApi;
