'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { repos } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, Input, Label } from '@/components/ui/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { Logo } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email.'),
  password: z.string().min(1, 'Enter your password.'),
});
const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(60),
  email: z.string().trim().email('Enter a valid email.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
});

// Only same-site paths, so a crafted link can't send people elsewhere after sign-in.
function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/workspaces';
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-danger">{message}</p> : null;
}

export function SignIn() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [error, setError] = useState<string>();
  const signIn = useForm<z.infer<typeof signInSchema>>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } });
  const signUp = useForm<z.infer<typeof signUpSchema>>({ resolver: zodResolver(signUpSchema), defaultValues: { name: '', email: '', password: '' } });

  const run = async (fn: () => Promise<unknown>) => {
    setError(undefined);
    try {
      await fn();
      router.replace(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-4 py-5 md:px-8">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-16">
        <h1 className="text-3xl font-bold tracking-tight">Content OS</h1>
        <p className="mt-2 font-serif text-xl italic text-muted-foreground">One operating system per brand.</p>

        <Card className="mt-8 p-5">
          <Tabs defaultValue="signin" onValueChange={() => setError(undefined)}>
            <TabsList className="mb-5 w-full">
              <TabsTrigger value="signin" className="flex-1">Sign in</TabsTrigger>
              <TabsTrigger value="signup" className="flex-1">Create account</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form className="space-y-3" onSubmit={signIn.handleSubmit((v) => run(() => repos.auth.signIn(v.email, v.password)))}>
                <div className="space-y-1">
                  <Label htmlFor="si-email">Email</Label>
                  <Input id="si-email" type="email" autoComplete="email" {...signIn.register('email')} />
                  <FieldError message={signIn.formState.errors.email?.message} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="si-password">Password</Label>
                  <Input id="si-password" type="password" autoComplete="current-password" {...signIn.register('password')} />
                  <FieldError message={signIn.formState.errors.password?.message} />
                </div>
                <Button type="submit" className="w-full" disabled={signIn.formState.isSubmitting}>Sign in</Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form className="space-y-3" onSubmit={signUp.handleSubmit((v) => run(() => repos.auth.signUp(v)))}>
                <div className="space-y-1">
                  <Label htmlFor="su-name">Name</Label>
                  <Input id="su-name" autoComplete="name" {...signUp.register('name')} />
                  <FieldError message={signUp.formState.errors.name?.message} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="su-email">Email</Label>
                  <Input id="su-email" type="email" autoComplete="email" {...signUp.register('email')} />
                  <FieldError message={signUp.formState.errors.email?.message} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="su-password">Password</Label>
                  <Input id="su-password" type="password" autoComplete="new-password" {...signUp.register('password')} />
                  <FieldError message={signUp.formState.errors.password?.message} />
                </div>
                <Button type="submit" className="w-full" disabled={signUp.formState.isSubmitting}>Create account</Button>
              </form>
            </TabsContent>
          </Tabs>

          {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

          <div className="mt-5 border-t pt-4">
            <Button variant="outline" className="w-full" onClick={() => run(() => repos.auth.signIn('aditya@adriot.demo', 'adriot-demo'))}>
              Continue with the demo account
            </Button>
          </div>
        </Card>

        <p className="mt-4 text-xs text-muted-foreground">
          Demo sign-in: accounts are saved only in this browser. Real accounts arrive with the backend.
        </p>
      </main>
    </div>
  );
}
