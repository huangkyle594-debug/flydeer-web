export type LoginChannel = 'PHONE' | 'GITHUB' | 'GITEE'

export interface UserProfile {
  userId: number
  channel: LoginChannel
  name: string
  verified: boolean
  phone: string | null
  avatarUrl: string | null
  bio: string | null
}

export interface UserProfileResponse {
  userId: number
  channel: LoginChannel
  name: string
  avatarUrl?: string
  bio?: string
  verified: boolean
  phone?: string
}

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

export function normalizeProfile(profile: UserProfileResponse): UserProfile {
  return {
    userId: profile.userId,
    channel: profile.channel,
    name: profile.name,
    verified: profile.verified,
    phone: profile.phone ?? null,
    avatarUrl: profile.avatarUrl ?? null,
    bio: profile.bio ?? null,
  }
}
