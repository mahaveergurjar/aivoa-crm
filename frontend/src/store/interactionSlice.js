import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getInteractions,
  createInteraction,
  updateInteraction,
  deleteInteraction,
  getHCPs,
  createHCP,
} from "../api/client";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchInteractions = createAsyncThunk(
  "interactions/fetchAll",
  async () => {
    const res = await getInteractions();
    return res.data;
  }
);

export const fetchHCPs = createAsyncThunk("interactions/fetchHCPs", async () => {
  const res = await getHCPs();
  return res.data;
});

export const logInteraction = createAsyncThunk(
  "interactions/log",
  async (data, { dispatch }) => {
    // Ensure HCP exists
    let hcpId = data.hcp_id;
    if (!hcpId) {
      const hcpRes = await createHCP({
        name: data.hcp_name,
        specialty: data.specialty,
        hospital: data.hospital,
        region: data.region,
      });
      hcpId = hcpRes.data.id;
    }
    const res = await createInteraction({ ...data, hcp_id: hcpId });
    dispatch(fetchInteractions());
    dispatch(fetchHCPs());
    return res.data;
  }
);

export const editInteraction = createAsyncThunk(
  "interactions/edit",
  async ({ id, data }, { dispatch }) => {
    const res = await updateInteraction(id, data);
    dispatch(fetchInteractions());
    return res.data;
  }
);

export const removeInteraction = createAsyncThunk(
  "interactions/remove",
  async (id, { dispatch }) => {
    await deleteInteraction(id);
    dispatch(fetchInteractions());
    return id;
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const interactionSlice = createSlice({
  name: "interactions",
  initialState: {
    list: [],
    hcps: [],
    selectedHCP: null,
    loading: false,
    error: null,
    lastLogged: null,
  },
  reducers: {
    setSelectedHCP: (state, action) => {
      state.selectedHCP = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchInteractions
    builder
      .addCase(fetchInteractions.pending, (state) => { state.loading = true; })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });

    // fetchHCPs
    builder
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.hcps = action.payload;
      });

    // logInteraction
    builder
      .addCase(logInteraction.pending, (state) => { state.loading = true; })
      .addCase(logInteraction.fulfilled, (state, action) => {
        state.loading = false;
        state.lastLogged = action.payload;
      })
      .addCase(logInteraction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { setSelectedHCP, clearError } = interactionSlice.actions;
export default interactionSlice.reducer;
