import { createSlice } from "@reduxjs/toolkit";
import { INITIAL_AI_INSIGHTS } from "../../data/initialData";

const initialState = {
  insights: INITIAL_AI_INSIGHTS,
  isGenerating: false,
  chatMessages: [
    {
      id: "msg-1",
      sender: "ai",
      text: "Hello Alex. I've aggregated telemetry for Sprint 24. Currently running 12% ahead of nominal burndown velocity, though CORE-445 has stalled for 18h on IAM permissions.",
      timestamp: "10:14 AM",
    },
  ],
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
