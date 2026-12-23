'use client'

import { z } from 'zod';
import { usePathname } from 'next/navigation';
import { type FormProps, Form } from '@/shared/components/form'


export const FormTemplate = <T extends z.ZodObject>(props: FormProps<T>) => {
  const pathname = usePathname();

  return (
    <Form {...props} key={pathname} />
  );
}
