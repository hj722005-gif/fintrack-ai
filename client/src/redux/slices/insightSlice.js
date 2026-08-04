import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as aiService from '../../services/aiService';

const getError = (error) => error.response?.data?.message || error.message || 'Something went wrong';

export const fetchInsights = createAsyncThunk('insights/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await aiService.generateInsights();
    return response.data;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

export const fetchPrediction = createAsyncThunk('insights/predict', async (_, { rejectWithValue }) => {
  try {
    const response = await aiService.predictSpending();
    return response.data;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

const insightSlice = createSlice({
  name: 'insights',
  initialState: { insights: [], predictions: {}, provider: '', loading: false, error: '' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInsights.pending, (state) => { state.loading = true; state.error = ''; })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.loading = false;
        const payloadData = action.payload?.data || action.payload || {};
        state.insights = action.payload?.insights || payloadData.insights || [];
        state.provider = payloadData.provider || 'heuristic';
      })
      .addCase(fetchInsights.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchPrediction.fulfilled, (state, action) => {
        const payloadData = action.payload?.data || action.payload || {};
        state.predictions = action.payload?.prediction || payloadData || {};
      })
      .addCase(fetchPrediction.rejected, (state, action) => { state.error = action.payload; });
  }
});

export default insightSlice.reducer;
