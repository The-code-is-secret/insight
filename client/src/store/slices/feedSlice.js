/**
 * Feed Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import feedService from '@services/feedService';

const initialState = {
  posts: [],
  currentPost: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    totalPages: 1,
    total: 0
  }
};

// Async thunks
export const fetchFeed = createAsyncThunk(
  'feed/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await feedService.getFeed(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchPostById = createAsyncThunk(
  'feed/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await feedService.getPostById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const toggleLikePost = createAsyncThunk(
  'feed/toggleLike',
  async (id, { rejectWithValue }) => {
    try {
      const response = await feedService.toggleLike(id);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const voteOnPoll = createAsyncThunk(
  'feed/votePoll',
  async ({ id, optionIndex }, { rejectWithValue }) => {
    try {
      const response = await feedService.voteOnPoll(id, optionIndex);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
    addPost: (state, action) => {
      state.posts.unshift(action.payload);
    },
    updatePost: (state, action) => {
      const index = state.posts.findIndex(post => post.id === action.payload.id);
      if (index !== -1) {
        state.posts[index] = { ...state.posts[index], ...action.payload };
      }
    },
    removePost: (state, action) => {
      state.posts = state.posts.filter(post => post.id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch feed
      .addCase(fetchFeed.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload.posts || action.payload;
        state.pagination = action.payload.pagination || state.pagination;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch feed';
      })
      
      // Fetch post by ID
      .addCase(fetchPostById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPost = action.payload;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch post';
      })
      
      // Toggle like
      .addCase(toggleLikePost.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = { ...state.posts[index], ...action.payload };
        }
        if (state.currentPost?.id === action.payload.id) {
          state.currentPost = { ...state.currentPost, ...action.payload };
        }
      })
      
      // Vote on poll
      .addCase(voteOnPoll.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = { ...state.posts[index], ...action.payload };
        }
        if (state.currentPost?.id === action.payload.id) {
          state.currentPost = { ...state.currentPost, ...action.payload };
        }
      });
  }
});

export const { clearError, clearCurrentPost, addPost, updatePost, removePost } = feedSlice.actions;
export default feedSlice.reducer;
