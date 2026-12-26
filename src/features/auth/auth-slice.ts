import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { UserProfile } from '@/features/auth/profile.ts'

export type AuthStatus = 'restoring' | 'authenticated' | 'anonymous'

export interface AuthState {
  status: AuthStatus
  profile: UserProfile | null
}

const initialState: AuthState = {
  status: 'restoring',
  profile: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<UserProfile>) {
      state.status = 'authenticated'
      state.profile = action.payload
    },
    setAnonymous(state) {
      state.status = 'anonymous'
      state.profile = null
    },
    updateProfile(state, action: PayloadAction<UserProfile>) {
      if (state.status !== 'authenticated') return
      state.profile = action.payload
    },
  },
})

export const { setAuthenticated, setAnonymous, updateProfile } =
  authSlice.actions
export const authReducer = authSlice.reducer
