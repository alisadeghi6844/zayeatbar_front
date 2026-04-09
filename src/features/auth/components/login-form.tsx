'use client';

import { FormField } from '@/components';
import { ROUTES } from '@/constants';
import { useLogin } from '@/hooks/queries';
import { type LoginFormData, loginSchema } from '@/schemas';
import { Button } from '@/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

export const LoginForm = () => {
  const router = useRouter();
  const loginMutation = useLogin();

  const methods = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation.mutateAsync(data);
      router.push(ROUTES.DASHBOARD);
    } catch (_error) {
      // Error handling is done in the mutation
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center">Sign in</CardTitle>
        <CardDescription className="text-center">
          Enter your email and password to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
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
              placeholder="Enter your password"
              required
            />

            <Button
              type="submit"
              fullWidth
              loading={loginMutation.isPending}
              loadingText="Signing in..."
            >
              Sign in
            </Button>
          </form>
        </FormProvider>

        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">Don't have an account? </span>
          <Link href={ROUTES.REGISTER} className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
