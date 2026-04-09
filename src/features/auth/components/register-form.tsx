'use client';

import { FormField } from '@/components';
import { ROUTES } from '@/constants';
import { useRegister } from '@/hooks/queries';
import { type RegisterFormData, registerSchema } from '@/schemas';
import { Button } from '@/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

export const RegisterForm = () => {
  const router = useRouter();
  const registerMutation = useRegister();

  const methods = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync(data);
      router.push(ROUTES.DASHBOARD);
    } catch (_error) {
      // Error handling is done in the mutation
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center">Create account</CardTitle>
        <CardDescription className="text-center">
          Enter your information to create your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
            <FormField name="name" label="Full Name" placeholder="Enter your full name" required />

            <FormField
              name="email"
              label="Email"
              type="email"
              placeholder="Enter your email"
              required
            />

            <FormField
              name="password"
              label="Password"
              type="password"
              placeholder="Create a password"
              required
            />

            <FormField
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              required
            />

            <Button
              type="submit"
              fullWidth
              loading={registerMutation.isPending}
              loadingText="Creating account..."
            >
              Create account
            </Button>
          </form>
        </FormProvider>

        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Link href={ROUTES.LOGIN} className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
