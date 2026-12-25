import { configureStore } from '@reduxjs/toolkit'
import {
  AUTH_STORAGE_KEY,
  authReducer,
} from '@/features/auth/auth-slice.ts'
import { themeReducer } from '@/features/theme/theme-slice.ts'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
  },
})

let persistedUsername = store.getState().auth.username

store.subscribe(() => {
  const username = store.getState().auth.username
  if (username === persistedUsername) return
  persistedUsername = username
  if (username) {
    localStorage.setItem(AUTH_STORAGE_KEY, username)
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
