import { configureStore } from '@reduxjs/toolkit'
import { authReducer } from '@/features/auth/auth-slice.ts'
import { themeReducer } from '@/features/theme/theme-slice.ts'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
