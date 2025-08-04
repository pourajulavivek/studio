'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import type { FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function AdopterRegistrationPage() {
  const { toast } = useToast();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast({
      title: 'Registration Successful!',
      description: 'Your adopter account has been created.',
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-8 left-8">
             <BackButton />
        </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Create your Adopter Account
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
                Get ready to make a difference.
            </p>
        </div>
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>Sign Up</CardTitle>
                <CardDescription>Fill in your details to get started.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" name="fullName" type="text" required placeholder="Jane Doe" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
                    </div>
                    <div className="space-y-2">
                       <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required placeholder="••••••••" />
                    </div>
                     <div className="space-y-2">
                       <Label htmlFor="confirm-password">Confirm Password</Label>
                        <Input id="confirm-password" name="confirm-password" type="password" required placeholder="••••••••" />
                    </div>
                    <div>
                        <Button type="submit" className="w-full">
                        Create Account
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
        <div className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-accent hover:text-accent/90">
                Sign in
            </Link>
        </div>
      </div>
    </div>
  );
}
