// redux/userSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface User {
  fullName: string;
  isAdmin: boolean;
  email: string;
  id: number;
  phone: string;
  profilePicture?: string;
  favorites: number[];
}

interface UserState {
  currentUser: User | null;
}

const savedUser = localStorage.getItem('user');
const initialUser = savedUser ? JSON.parse(savedUser) : null;

const initialState: UserState = {
  currentUser: initialUser,
};

// ✅ פעולה אסינכרונית לעדכון מועדפים
export const toggleFavoriteAsync = createAsyncThunk<
  number[],
  number,
  { state: { user: UserState } }
>('user/toggleFavoriteAsync', async (tripId, thunkAPI) => {
  const state = thunkAPI.getState().user;
  const currentUser = state.currentUser;
  if (!currentUser) throw new Error('משתמש לא מחובר');

  const currentFavorites = currentUser.favorites || [];
  const updatedFavorites = currentFavorites.includes(tripId)
    ? currentFavorites.filter(id => id !== tripId)
    : [...currentFavorites, tripId];

  await axios.patch(`http://localhost:3001/users/${currentUser.id}`, {
    favorites: updatedFavorites,
  });

  return updatedFavorites;
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login(state, action: PayloadAction<User>) {
      state.currentUser = action.payload;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    logout(state) {
      state.currentUser = null;
      localStorage.removeItem('user');
    },
  },
  extraReducers: (builder) => {
    builder.addCase(toggleFavoriteAsync.fulfilled, (state, action) => {
      if (state.currentUser) {
        state.currentUser.favorites = action.payload;
        localStorage.setItem('user', JSON.stringify(state.currentUser));
      }
    });
  },
});

export const { login, logout } = userSlice.actions;
export default userSlice.reducer;
