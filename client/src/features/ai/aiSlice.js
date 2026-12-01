import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { aiApi } from "../../services/api";

export const fetchAiSummaryThunk = createAsyncThunk(
  "ai/fetchSummary",
  async ({ workspaceId } = {}, { rejectWithValue }) => {
    try {
      const data = await aiApi.getSummary({ workspaceId });
      return data.summary;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to load AI summary");
    }
  },
);

export const askAiCopilotThunk = createAsyncThunk(
  "ai/askCopilot",
  async ({ workspaceId, question }, { getState, rejectWithValue }) => {
    try {
      // pending() already pushed the current question to chatMessages, so exclude it from prior history
      const allMessages = getState().ai.chatMessages;
      const history = allMessages.slice(0, -1).slice(-10);
      const data = await aiApi.getSummary({ workspaceId, question, history });
      return data.summary;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to generate AI response");
    }
  },
);

const initialSummary = {
  workspaceName: "Workspace",
  lastUpdated: "—",
  confidence: "Ready",
  metrics: {
    totalActive: 0,
    totalCompleted: 0,
    totalAll: 0,
    completionRate: 0,
    activePoints: 0,
    completedPoints: 0,
    totalPoints: 0,
    criticalCount: 0,
    highCount: 0,
    memberCount: 0,
  },
  synthesis: "Open AI Summary or click Regenerate Analysis to inspect live workspace telemetry.",
  blockers: [],
  capacityMetrics: [],
  columnBreakdown: [],
};

const initialState = {
  insights: initialSummary,
  isLoadingSummary: false,
  isGenerating: false,
  error: null,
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
    clearAiChat: (state) => {
      state.chatMessages = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAiSummaryThunk.pending, (state) => {
        state.isLoadingSummary = true;
        state.error = null;
      })
      .addCase(fetchAiSummaryThunk.fulfilled, (state, action) => {
        state.isLoadingSummary = false;
        state.insights = action.payload;
      })
      .addCase(fetchAiSummaryThunk.rejected, (state, action) => {
        state.isLoadingSummary = false;
        state.error = action.payload;
      })
      .addCase(askAiCopilotThunk.pending, (state, action) => {
        const question = action.meta.arg?.question;
        if (question) {
          state.chatMessages.push({
            id: `msg-${Date.now()}`,
            sender: "user",
            text: question,
            timestamp: "Just now",
          });
        }
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(askAiCopilotThunk.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.insights = action.payload;
        state.chatMessages.push({
          id: `msg-${Date.now() + 1}`,
          sender: "ai",
          text: action.payload.answer || action.payload.synthesis,
          timestamp: "Just now",
        });
      })
      .addCase(askAiCopilotThunk.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload;
        state.chatMessages.push({
          id: `msg-${Date.now() + 1}`,
          sender: "ai",
          text: action.payload || "Unable to reach AI summary service.",
          timestamp: "Just now",
        });
      });
  },
});

export const { sendUserQuery, receiveAiResponse, clearAiChat } = aiSlice.actions;

export default aiSlice.reducer;
