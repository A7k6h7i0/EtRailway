import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    sidebarMobileOpen: false,
    taskModal: { open: false, task: null, projectId: null },
    projectModal: { open: false, project: null },
    confirmModal: { open: false, title: '', message: '', onConfirm: null },
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    toggleMobileSidebar: (state) => { state.sidebarMobileOpen = !state.sidebarMobileOpen; },
    closeMobileSidebar: (state) => { state.sidebarMobileOpen = false; },
    openTaskModal: (state, action) => {
      state.taskModal = { open: true, task: action.payload?.task || null, projectId: action.payload?.projectId || null };
    },
    closeTaskModal: (state) => {
      state.taskModal = { open: false, task: null, projectId: null };
    },
    openProjectModal: (state, action) => {
      state.projectModal = { open: true, project: action.payload || null };
    },
    closeProjectModal: (state) => {
      state.projectModal = { open: false, project: null };
    },
  },
});

export const {
  toggleSidebar, toggleMobileSidebar, closeMobileSidebar,
  openTaskModal, closeTaskModal, openProjectModal, closeProjectModal,
} = uiSlice.actions;
export default uiSlice.reducer;
