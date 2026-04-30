import { createSlice } from "@reduxjs/toolkit";

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    messages: [
      {
        role: "assistant",
        content:
          "Hello! I'm your AI CRM assistant powered by Groq. I can help you log interactions, get HCP profiles, schedule follow-ups, and more. Try saying: \"Log a visit with Dr. Priya about Cardify today\"",
        tool_calls: [],
        timestamp: new Date().toISOString(),
      },
    ],
    loading: false,
    error: null,
  },
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({
        role: "user",
        content: action.payload,
        timestamp: new Date().toISOString(),
      });
    },
    addAssistantMessage: (state, action) => {
      state.messages.push({
        role: "assistant",
        content: action.payload.content,
        tool_calls: action.payload.tool_calls || [],
        timestamp: new Date().toISOString(),
      });
    },
    setChatLoading: (state, action) => {
      state.loading = action.payload;
    },
    setChatError: (state, action) => {
      state.error = action.payload;
    },
    clearChat: (state) => {
      state.messages = [];
      state.error = null;
    },
  },
});

export const {
  addUserMessage,
  addAssistantMessage,
  setChatLoading,
  setChatError,
  clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;
