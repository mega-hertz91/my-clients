'use client'

import { usePathname } from 'next/navigation';
import { type FormProps, Form } from '@/components/form'

export const FormTemplate = (props: FormProps) => {
  const pathname = usePathname();

  return (
    <Form {...props} key={pathname} />
  );
}
