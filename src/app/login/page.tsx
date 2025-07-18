import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf } from 'lucide-react';

export default function LoginPage() {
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
                <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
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
