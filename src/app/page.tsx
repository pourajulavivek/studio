

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, useEffect, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { LanguageContext, translations } from '@/context/language-context';

function LoginFormSkeleton() {
  return (
    <Card className="rounded-xl shadow-lg">
      <CardHeader>
        <CardTitle>Welcome Back!</CardTitle>
        <CardDescription>
          Enter your credentials to access your dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div>
          <Skeleton className="h-11 w-full" />
        </div>
      </CardContent>
    </Card>
  )
}

function PageSkeleton() {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center items-center h-full">
          <Loader2 className="animate-spin h-12 w-12 text-primary" />
        </div>
      </div>
    );
}

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useContext(LanguageContext);
  const t = translations[language];


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in, redirect to their dashboard
        try {
          const userProfile = await getUserById(user.uid);
          if (userProfile?.role) {
            const dashboardRoutes: { [key: string]: string } = {
              farmer: '/farmer-dashboard',
              admin: '/admin',
              bulkBuyer: '/bulk-buyer-dashboard',
              deliveryPerson: '/delivery-dashboard',
              adopter: '/dashboard',
            };
            router.push(dashboardRoutes[userProfile.role] || '/dashboard');
          } else {
             // Fallback to general dashboard if role is not set
             router.push('/dashboard');
          }
        } catch (error) {
           console.error("Redirect failed:", error);
           // If fetching profile fails, just go to the basic dashboard
           router.push('/dashboard');
        }
      } else {
        // User is signed out, show the login page
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);


  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoggingIn(true);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user profile from Firestore to get their role
      const userProfile = await getUserById(user.uid);

      toast({
        title: 'Login Successful!',
        description: "Welcome back! Redirecting to your dashboard...",
      });
      
      // The useEffect will handle redirection, but we can push here for faster navigation post-login
      if (userProfile?.role === 'farmer') {
        router.push('/farmer-dashboard');
      } else if (userProfile?.role === 'admin') {
        router.push('/admin');
      } else if (userProfile?.role === 'bulkBuyer') {
        router.push('/bulk-buyer-dashboard');
      } else if (userProfile?.role === 'deliveryPerson') {
        router.push('/delivery-dashboard');
      } else {
        router.push('/dashboard');
      }

    } catch (error: any) {
      console.error('Login error:', error);
      let description = 'An unexpected error occurred. Please try again.';
      // Specific check for invalid credentials
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
          description = 'The email or password you entered is incorrect. Please check your credentials and try again.';
      } else if (error.message.includes('Firestore')) {
          description = 'Could not retrieve user role. Please check your connection or contact support.';
      }
      toast({
        title: 'Login Failed',
        description: description,
        variant: 'destructive',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isLoading) {
    return <PageSkeleton />;
  }


  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                {t.loginTitle}
            </h2>
        </div>

        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>{t.cardTitle}</CardTitle>
                <CardDescription>
                  {t.cardDescription}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-2">
                        <Label htmlFor="email">{t.emailLabel}</Label>
                        <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoggingIn}
                        />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                            <Label htmlFor="password">{t.passwordLabel}</Label>
                            <div className="text-sm">
                                <a href="#" className="font-medium text-accent hover:text-accent/90">
                                    {t.forgotPassword}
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
                        disabled={isLoggingIn}
                        />
                    </div>
                    <div>
                        <Button type="submit" className="w-full" disabled={isLoggingIn}>
                          {isLoggingIn && <Loader2 className="animate-spin mr-2"/>}
                          {t.signInButton}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
         <p className="mt-2 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/register" className="font-medium text-accent hover:text-accent/90">
                  Create account
              </Link>
          </p>
      </div>
    </div>
  );
}
