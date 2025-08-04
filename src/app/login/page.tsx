'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // In a real app, you would authenticate the user here.
    // For this prototype, we'll simulate login based on email.
    if (email.toLowerCase().includes('farmer')) {
      toast({
        title: 'Login Successful!',
        description: "Welcome back, farmer! Redirecting to your dashboard...",
      });
      router.push('/farmer-dashboard');
    } else if (email.toLowerCase().includes('adopter')) {
       toast({
        title: 'Login Successful!',
        description: "Welcome back! Redirecting to your dashboard...",
      });
      router.push('/dashboard');
    } else {
      toast({
        title: 'Login Failed',
        description: 'Invalid credentials. Please try again.',
        variant: 'destructive',
      });
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
                Or{' '}
                <Link href="/register" className="font-medium text-accent hover:text-accent/90">
                    start your journey with us
                </Link>
            </p>
        </div>
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>Welcome Back!</CardTitle>
                <CardDescription>
                  Enter your credentials to access your dashboard. <br/>
                  (Try 'farmer@test.com' or 'adopter@test.com')
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                       <div className="flex items-center justify-between">
                             <Label htmlFor="password">Password</Label>
                             <div className="text-sm">
                                 <a href="#" className="font-medium text-accent hover:text-accent/90">
                                     Forgot your password?
                                 </a>
                             </div>
                         </div>
                        <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <div>
                        <Button type="submit" className="w-full">
                        Sign in
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
