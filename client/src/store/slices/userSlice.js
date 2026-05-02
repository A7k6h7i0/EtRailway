import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const fetchUsers = createAsyncThunk('users/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/users');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
  }
});

export const updateProfile = createAsyncThunk('users/updateProfile', async (formData, { rejectWithValue }) => {
  try {
    const res = await api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    toast.success('Profile updated!');
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to update profile';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

export const updateUserRole = createAsyncThunk('users/updateRole', async ({ id, role }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/users/${id}/role`, { role });
    toast.success('User role updated!');
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to update role';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

const userSlice = createSlice({
  name: 'users',
  initialState: {
    users: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.loading = true; })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.users.findIndex(u => u._id === action.payload.user._id);
        if (idx !== -1) state.users[idx] = action.payload.user;
      });
  },
});

export default userSlice.reducer;
