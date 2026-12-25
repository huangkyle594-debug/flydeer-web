import { configureStore } from '@reduxjs/toolkit'
import { authReducer } from '@/features/auth/auth-slice.ts'
import { writeStoredProfile } from '@/features/auth/profile.ts'
import { themeReducer } from '@/features/theme/theme-slice.ts'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
  },
})

let persistedProfile = store.getState().auth.profile

store.subscribe(() => {
  const profile = store.getState().auth.profile
  if (profile === persistedProfile) return
  persistedProfile = profile
  writeStoredProfile(profile)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
