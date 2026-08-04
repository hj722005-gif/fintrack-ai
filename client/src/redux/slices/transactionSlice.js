import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as transactionService from '../../services/transactionService';

const getError = (error) => error.response?.data?.message || error.message || 'Something went wrong';

export const fetchTransactions = createAsyncThunk('transactions/fetch', async (params, { rejectWithValue }) => {
  try {
    const response = await transactionService.getTransactions(params);
    return response.data;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

export const saveTransaction = createAsyncThunk('transactions/save', async ({ id, data }, { rejectWithValue }) => {
  try {
    let response;
    if (id) { response = await transactionService.updateTransaction(id, data); }
    else { response = await transactionService.createTransaction(data); }
    return response.data.data;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

export const removeTransactionById = createAsyncThunk('transactions/delete', async (id, { rejectWithValue }) => {
  try {
    await transactionService.deleteTransaction(id);
    return id;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    transactions: [],
    pagination: { page: 1, limit: 10, total: 0, pages: 1 },
    loading: false, error: '', filters: {}, selectedTransaction: null
  },
  reducers: {
    setFilters: (state, action) => { state.filters = action.payload; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => { state.loading = true; state.error = ''; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload?.data || [];
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(fetchTransactions.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(saveTransaction.pending, (state) => { state.loading = true; state.error = ''; })
      .addCase(saveTransaction.fulfilled, (state) => { state.loading = false; })
      .addCase(saveTransaction.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(removeTransactionById.pending, (state) => { state.loading = true; })
      .addCase(removeTransactionById.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = state.transactions.filter(t => t._id !== action.payload);
      })
      .addCase(removeTransactionById.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { setFilters } = transactionSlice.actions;
export default transactionSlice.reducer;
