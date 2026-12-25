import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
  readStoredProfile,
  type UserProfile,
} from '@/features/auth/profile.ts'

export interface AuthState {
  profile: UserProfile | null
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { profile: readStoredProfile() } satisfies AuthState,
  reducers: {
    login(state, action: PayloadAction<UserProfile>) {
      state.profile = action.payload
    },
    updateProfile(state, action: PayloadAction<UserProfile>) {
      state.profile = action.payload
    },
    logout(state) {
      state.profile = null
    },
  },
})

export const { login, logout, updateProfile } = authSlice.actions
export const authReducer = authSlice.reducer
