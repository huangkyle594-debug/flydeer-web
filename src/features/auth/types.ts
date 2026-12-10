export type LoginChannel = 'PHONE' | 'GITEE' | 'GITHUB'

export type OauthProvider = 'github' | 'gitee'

export interface JwtToken {
  accessToken: string
}

export interface OauthUrl {
  authorizeUrl: string
}

export interface UserProfile {
  userId: number
  channel: LoginChannel
  name: string
  verified: boolean
  phone?: string
}

export interface Session {
  accessToken: string
  profile: UserProfile
}
