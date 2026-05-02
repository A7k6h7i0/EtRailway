import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/tasks', { params });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch tasks');
  }
});

export const createTask = createAsyncThunk('tasks/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/tasks', data);
    toast.success('Task created!');
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to create task';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

export const updateTask = createAsyncThunk('tasks/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/tasks/${id}`, data);
    toast.success('Task updated!');
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to update task';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${id}`);
    toast.success('Task deleted');
    return id;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to delete task';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

export const addComment = createAsyncThunk('tasks/addComment', async ({ id, text }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/tasks/${id}/comments`, { text });
    toast.success('Comment added!');
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to add comment';
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    loading: false,
    error: null,
    total: 0,
    filters: { status: '', priority: '', project: '', search: '' },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { status: '', priority: '', project: '', search: '' };
    },
    updateTaskLocal: (state, action) => {
      const idx = state.tasks.findIndex(t => t._id === action.payload._id);
      if (idx !== -1) state.tasks[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload.tasks;
        state.total = action.payload.total;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload.task);
        state.total++;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex(t => t._id === action.payload.task._id);
        if (idx !== -1) state.tasks[idx] = action.payload.task;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
        state.total--;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex(t => t._id === action.payload.task._id);
        if (idx !== -1) state.tasks[idx] = action.payload.task;
      });
  },
});

export const { setFilters, clearFilters, updateTaskLocal } = taskSlice.actions;
export default taskSlice.reducer;
