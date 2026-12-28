'use client'

import { FormTemplate } from '../../_components/'
import { signUp } from '../../_actions'
import { scheme } from '../../_types/sign-up-form.config'

export const SignUpWidget = () => {
  return <FormTemplate schema={scheme} action={signUp} />
}
