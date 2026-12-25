import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export const AUTH_STORAGE_KEY = 'username'

export interface AuthState {
  username: string | null
}

export function readStoredUsername(): string | null {
  return localStorage.getItem(AUTH_STORAGE_KEY)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { username: readStoredUsername() } satisfies AuthState,
  reducers: {
    login(state, action: PayloadAction<string>) {
      state.username = action.payload
    },
    logout(state) {
      state.username = null
    },
  },
})

export const { login, logout } = authSlice.actions
export const authReducer = authSlice.reducer
