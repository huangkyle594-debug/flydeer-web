import { CheckIcon } from 'lucide-react'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar.tsx'
import { profileInitial, type UserProfile } from '@/features/auth/profile.ts'
import { cn } from 'cn'

interface UserAvatarProps {
  profile: UserProfile
  className?: string
}

export function UserAvatar({ profile, className }: UserAvatarProps) {
  return (
    <Avatar
      className={cn(
        'size-8 after:border-black after:mix-blend-normal',
        className,
      )}
    >
      {profile.avatarUrl ? (
        <AvatarImage src={profile.avatarUrl} alt="" />
      ) : null}
      <AvatarFallback className="bg-primary text-sm font-medium text-black">
        {profileInitial(profile.name)}
      </AvatarFallback>
      {profile.verified ? (
        <AvatarBadge className="size-3.5 bg-[#16a34a] text-white">
          <CheckIcon />
        </AvatarBadge>
      ) : null}
    </Avatar>
  )
}
