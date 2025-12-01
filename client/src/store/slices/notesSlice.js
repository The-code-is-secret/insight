/**
 * Notes Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notesService from '@services/notesService';

const initialState = {
  notes: [],
  currentNote: null,
  popularNotes: [],
  myUploads: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    totalPages: 1,
    total: 0
  }
};

// Async thunks
export const fetchNotes = createAsyncThunk(
  'notes/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notesService.getNotes(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchNoteById = createAsyncThunk(
  'notes/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await notesService.getNoteById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchPopularNotes = createAsyncThunk(
  'notes/fetchPopular',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notesService.getPopularNotes(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchMyUploads = createAsyncThunk(
  'notes/fetchMyUploads',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notesService.getMyUploads(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const voteOnNote = createAsyncThunk(
  'notes/vote',
  async ({ id, voteType }, { rejectWithValue }) => {
    try {
      const response = await notesService.voteNote(id, voteType);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentNote: (state) => {
      state.currentNote = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all notes
      .addCase(fetchNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.loading = false;
        state.notes = action.payload.notes || action.payload;
        state.pagination = action.payload.pagination || state.pagination;
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch notes';
      })
      
      // Fetch note by ID
      .addCase(fetchNoteById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNoteById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentNote = action.payload;
      })
      .addCase(fetchNoteById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch note';
      })
      
      // Fetch popular notes
      .addCase(fetchPopularNotes.fulfilled, (state, action) => {
        state.popularNotes = action.payload.notes || action.payload;
      })
      
      // Fetch my uploads
      .addCase(fetchMyUploads.fulfilled, (state, action) => {
        state.myUploads = action.payload.notes || action.payload;
      })
      
      // Vote on note
      .addCase(voteOnNote.fulfilled, (state, action) => {
        const index = state.notes.findIndex(note => note.id === action.payload.id);
        if (index !== -1) {
          state.notes[index] = { ...state.notes[index], ...action.payload };
        }
        if (state.currentNote?.id === action.payload.id) {
          state.currentNote = { ...state.currentNote, ...action.payload };
        }
      });
  }
});

export const { clearError, clearCurrentNote } = notesSlice.actions;
export default notesSlice.reducer;
