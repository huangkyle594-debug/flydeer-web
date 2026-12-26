import { createSlice } from '@reduxjs/toolkit'

export type AuthStatus = 'restoring' | 'authenticated' | 'anonymous'

export interface AuthState {
  status: AuthStatus
}

const initialState: AuthState = {
  status: 'restoring',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(state) {
      state.status = 'authenticated'
    },
    setAnonymous(state) {
      state.status = 'anonymous'
    },
  },
})

export const { setAuthenticated, setAnonymous } = authSlice.actions
export const authReducer = authSlice.reducer
