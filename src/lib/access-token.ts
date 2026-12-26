export const ACCESS_TOKEN_KEY = 'flydeer.accessToken'
export const LEGACY_PROFILE_KEY = 'flydeer.profile'
export const LEGACY_USERNAME_KEY = 'username'
export const LEGACY_DELEGATES_KEY = 'flydeer.delegates'

function readStoredToken() {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY)
  return token && token.trim() ? token : null
}

let accessToken = readStoredToken()

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token: string) {
  accessToken = token
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export function clearAccessToken() {
  accessToken = null
  localStorage.removeItem(ACCESS_TOKEN_KEY)
}

export function clearLegacyAuthStorage() {
  localStorage.removeItem(LEGACY_PROFILE_KEY)
  localStorage.removeItem(LEGACY_USERNAME_KEY)
  localStorage.removeItem(LEGACY_DELEGATES_KEY)
}
