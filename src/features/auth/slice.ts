import { createAsyncThunk, createSlice, type Dispatch, type PayloadAction } from '@reduxjs/toolkit'
import {
  dropCurrentUserQuery,
  fetchCurrentUserQuery,
  loginBySmsOptions,
  logoutOptions,
  runMutation,
} from '@/features/auth/queries.ts'
import { getAccessToken, refreshAccessToken, runExclusive, setAccessToken } from '@/features/auth/token.ts'
import type { Session, UserProfile } from '@/features/auth/types.ts'
import { ErrorCode, isApiError } from '@/lib/http.ts'

export type AuthPhase = 'booting' | 'anonymous' | 'authenticated'

export interface AuthState {
  phase: AuthPhase
  accessToken: string | null
  profile: UserProfile | null
  loginOpen: boolean
}

const initialState: AuthState = {
  // 启动后先确认 Refresh Cookie，右上角先留空，避免刷新时闪出登录按钮。
  phase: 'booting',
  accessToken: null,
  profile: null,
  loginOpen: false,
}

function readState(getState: () => unknown) {
  return (getState() as { auth: AuthState }).auth
}

function adopt(state: AuthState, session: Session) {
  state.phase = 'authenticated'
  state.accessToken = session.accessToken
  state.profile = session.profile
  state.loginOpen = false
  setAccessToken(session.accessToken)
}

function clear(state: AuthState) {
  state.phase = 'anonymous'
  state.accessToken = null
  state.profile = null
  setAccessToken(null)
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    openLogin(state) {
      if (state.phase === 'authenticated') return
      state.loginOpen = true
    },
    closeLogin(state) {
      state.loginOpen = false
    },
    accessTokenUpdated(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
      setAccessToken(action.payload)
    },
    sessionEstablished(state, action: PayloadAction<Session>) {
      adopt(state, action.payload)
    },
    sessionCleared(state) {
      clear(state)
    },
  },
})

const { sessionEstablished, sessionCleared } = authSlice.actions
export const { openLogin, closeLogin, accessTokenUpdated } = authSlice.actions
export const authReducer = authSlice.reducer

export function clearAuthSession(dispatch: Dispatch) {
  dropCurrentUserQuery()
  dispatch(sessionCleared())
}

// 状态要在锁里面提交。等到 thunk 结束再改 store，下一段登录会把刚写上的票清掉。
function keepCurrentToken(getState: () => unknown, dispatch: Dispatch) {
  if (readState(getState).phase === 'authenticated') {
    setAccessToken(readState(getState).accessToken)
    return
  }
  clearAuthSession(dispatch)
}

export const restoreSession = createAsyncThunk('auth/restore', async (_, { getState, dispatch }) => {
  await runExclusive(async () => {
    try {
      const accessToken = await refreshAccessToken()
      const profile = await fetchCurrentUserQuery()
      dispatch(sessionEstablished({ accessToken: getAccessToken() ?? accessToken, profile }))
    } catch {
      const phase = readState(getState).phase
      if (phase === 'booting') clearAuthSession(dispatch)
      else setAccessToken(phase === 'authenticated' ? readState(getState).accessToken : null)
    }
  })
})

export const loginWithSms = createAsyncThunk(
  'auth/loginSms',
  async (input: { phone: string; code: string }, { getState, dispatch }) => {
    await runExclusive(async () => {
      const { accessToken } = await runMutation(loginBySmsOptions, input)
      setAccessToken(accessToken)
      try {
        const profile = await fetchCurrentUserQuery()
        dispatch(sessionEstablished({ accessToken: getAccessToken() ?? accessToken, profile }))
      } catch (error) {
        keepCurrentToken(getState, dispatch)
        throw error
      }
    })
  },
)

export const establishSession = createAsyncThunk(
  'auth/establish',
  async (accessToken: string, { getState, dispatch }) => {
    await runExclusive(async () => {
      setAccessToken(accessToken)
      try {
        const profile = await fetchCurrentUserQuery()
        dispatch(sessionEstablished({ accessToken: getAccessToken() ?? accessToken, profile }))
      } catch (error) {
        keepCurrentToken(getState, dispatch)
        throw error
      }
    })
  },
)

export const logoutSession = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  await runExclusive(async () => {
    try {
      await runMutation(logoutOptions, undefined)
    } catch (error) {
      // 服务端已经没有登录态时，本地这张 Access Token 也要丢掉。
      if (!(isApiError(error) && error.code === ErrorCode.NEED_LOGIN)) throw error
    }
    clearAuthSession(dispatch)
  })
})
