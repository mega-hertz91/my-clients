'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Form } from '@/shared/components/form';
import { ThemeSelector } from '@/shared/components/theme-toggle';
import type { ActionFormState } from '@/shared/types';
import { updateProfileAction } from '../_actions';
import { ProfileSummary } from '../_components';
import {
  profileFormSchema,
  type Profile,
  type UpdateProfileInput,
} from '../_types';

interface ProfileFormWidgetProps {
  initialProfile: Profile;
}

export function ProfileFormWidget({ initialProfile }: ProfileFormWidgetProps) {
  const [profile, setProfile] = useState<Profile>(initialProfile);

  const handleAction = async (
    prevState: ActionFormState<UpdateProfileInput>,
    formData: FormData
  ): Promise<ActionFormState<UpdateProfileInput>> => {
    const result = await updateProfileAction(prevState, formData);

    if (result.success === true) {
      if (result.data) {
        setProfile((prev) => ({ ...prev, ...result.data }));
      }
      toast.success(result.message ?? 'Профиль обновлён');
    } else if (result.success === false && result.message) {
      toast.error(result.message);
    }

    return result;
  };

  return (
    <section className="flex flex-1 flex-col gap-5">
      <ProfileSummary profile={profile} />
      <ThemeSelector />
      <div className="flex flex-1 flex-col rounded-xl border border-border bg-card p-4">
        <Form
          schema={profileFormSchema}
          defaultValues={profile}
          action={handleAction}
          stickySubmit
          hideSubmitUntilDirty
        />
      </div>
    </section>
  );
}
