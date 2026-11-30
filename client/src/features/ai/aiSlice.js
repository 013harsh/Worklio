import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  insights: {
    lastUpdated: "—",
    confidence: "—",
    velocityDelta: "0%",
    bottlenecks: [],
    recommendations: [],
  },
  isGenerating: false,
  chatMessages: [],
};

export const aiSlice = createSlice({
  name: "ai",
  initialState,
  reducers: {
    sendUserQuery: (state, action) => {
      state.chatMessages.push({
        id: `msg-${Date.now()}`,
        sender: "user",
        text: action.payload,
        timestamp: "Just now",
      });
      state.isGenerating = true;
    },
    receiveAiResponse: (state, action) => {
      state.chatMessages.push({
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: action.payload,
        timestamp: "Just now",
      });
      state.isGenerating = false;
    },
    regenerateTelemetry: (state) => {
      state.insights.lastUpdated = "Just now";
      state.insights.confidence = "97.4%";
    },
  },
});

export const { sendUserQuery, receiveAiResponse, regenerateTelemetry } = aiSlice.actions;

export default aiSlice.reducer;
