
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Loader2 } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import type { FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';


export default function AdminRegistrationPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    if (password !== confirmPassword) {
        toast({
            title: 'Error',
            description: 'Passwords do not match.',
            variant: 'destructive',
        });
        setIsLoading(false);
        return;
    }

    const formData = new FormData(event.currentTarget);
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update the user's profile in Firebase Auth as well
        await updateProfile(user, { displayName: fullName });

        // Store admin details and role in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: fullName,
            role: 'admin',
            createdAt: new Date(),
        });
        
        await sendEmailVerification(user);
        
        toast({
          title: 'Admin Account Created!',
          description: 'Your admin account has been created. Please verify your email before logging in.',
        });
        router.push('/login');

    } catch (error: any) {
        toast({
            title: 'Registration Failed',
            description: error.message || 'Could not create account.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-8 left-8">
             <BackButton />
        </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
            <Shield className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Create an Administrator Account
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
                This account will have full access to the admin panel.
            </p>
        </div>
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>Admin Sign Up</CardTitle>
                <CardDescription>Fill in your details to create the admin account.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" name="fullName" type="text" required placeholder="Admin User" disabled={isLoading} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" disabled={isLoading}/>
                    </div>
                    <div className="space-y-2">
                       <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading}/>
                    </div>
                     <div className="space-y-2">
                       <Label htmlFor="confirm-password">Confirm Password</Label>
                        <Input id="confirm-password" name="confirm-password" type="password" required placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} disabled={isLoading}/>
                    </div>
                    <div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="animate-spin mr-2"/>}
                            Create Admin Account
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
        <div className="text-center text-sm text-muted-foreground">
            Return to{' '}
            <Link href="/login" className="font-medium text-accent hover:text-accent/90">
                Sign in
            </Link>
        </div>
      </div>
    </div>
  );
}
