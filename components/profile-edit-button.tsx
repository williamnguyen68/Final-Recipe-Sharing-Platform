'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Edit } from 'lucide-react'
import { EditProfileForm } from './edit-profile-form'
import { useI18n } from '@/lib/i18n/context'

interface ProfileEditButtonProps {
  profile: {
    id: string
    username: string | null
    full_name: string | null
    bio: string | null
    avatar_url: string | null
  }
}

export function ProfileEditButton({ profile }: ProfileEditButtonProps) {
  const { t } = useI18n()
  const [isEditing, setIsEditing] = useState(false)

  return (
    <>
      {isEditing ? (
        <EditProfileForm profile={profile} onClose={() => setIsEditing(false)} />
      ) : (
        <Button
          variant="outline"
          onClick={() => setIsEditing(true)}
          className="mb-4"
        >
          <Edit className="h-4 w-4 mr-2" />
          {t('profile.edit')}
        </Button>
      )}
    </>
  )
}

