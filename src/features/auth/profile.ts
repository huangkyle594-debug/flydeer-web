export const PROFILE_STORAGE_KEY = 'flydeer.profile'
export const LEGACY_USERNAME_KEY = 'username'

export type LoginChannel = 'PHONE' | 'GITHUB' | 'GITEE'

export interface UserProfile {
  userId: number
  channel: LoginChannel
  name: string
  verified: boolean
  phone: string | null
  bio?: string
}

export const DEFAULT_PROFILE_BIO = '在飞天小鹭记录学思做。'

const CHANNEL_LABEL: Record<LoginChannel, string> = {
  PHONE: '手机号',
  GITHUB: 'GitHub',
  GITEE: 'Gitee',
}

export function channelLabel(channel: LoginChannel) {
  return CHANNEL_LABEL[channel]
}

export function profileInitial(name: string) {
  const trimmed = name.trim()
  return trimmed ? trimmed.slice(0, 1) : '用'
}

function isChannel(value: unknown): value is LoginChannel {
  return value === 'PHONE' || value === 'GITHUB' || value === 'GITEE'
}

function isProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false
  const profile = value as Partial<UserProfile>
  return (
    typeof profile.userId === 'number' &&
    isChannel(profile.channel) &&
    typeof profile.name === 'string' &&
    typeof profile.verified === 'boolean' &&
    (profile.phone === null || typeof profile.phone === 'string')
  )
}

function migrateLegacyUsername(username: string): UserProfile {
  if (username === 'GitHub' || username === 'Gitee') {
    return {
      userId: username === 'GitHub' ? 10086002 : 10086003,
      channel: username === 'GitHub' ? 'GITHUB' : 'GITEE',
      name: username,
      verified: false,
      phone: null,
      bio: DEFAULT_PROFILE_BIO,
    }
  }

  return {
    userId: 10086001,
    channel: 'PHONE',
    name: username,
    verified: true,
    phone: username,
    bio: DEFAULT_PROFILE_BIO,
  }
}

export function readStoredProfile(): UserProfile | null {
  const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (isProfile(parsed)) return parsed
    } catch {
      localStorage.removeItem(PROFILE_STORAGE_KEY)
    }
  }

  const legacy = localStorage.getItem(LEGACY_USERNAME_KEY)
  if (!legacy) return null
  const profile = migrateLegacyUsername(legacy)
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  localStorage.removeItem(LEGACY_USERNAME_KEY)
  return profile
}

export function writeStoredProfile(profile: UserProfile | null) {
  if (profile) {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } else {
    localStorage.removeItem(PROFILE_STORAGE_KEY)
  }
  localStorage.removeItem(LEGACY_USERNAME_KEY)
}

export function createPhoneProfile(maskedPhone: string): UserProfile {
  return {
    userId: 10086001,
    channel: 'PHONE',
    name: maskedPhone,
    verified: true,
    phone: maskedPhone,
    bio: DEFAULT_PROFILE_BIO,
  }
}

export function createOauthProfile(provider: 'GitHub' | 'Gitee'): UserProfile {
  return {
    userId: provider === 'GitHub' ? 10086002 : 10086003,
    channel: provider === 'GitHub' ? 'GITHUB' : 'GITEE',
    name: provider,
    verified: false,
    phone: null,
    bio: DEFAULT_PROFILE_BIO,
  }
}
