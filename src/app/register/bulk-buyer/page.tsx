
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Leaf, Loader2 } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import type { FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

function RegistrationFormSkeleton() {
    return (
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>Business Details</CardTitle>
                <CardDescription>Your application will be reviewed for verification.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                    <div className="space-y-2">
                         <Skeleton className="h-5 w-24" />
                         <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                         <Skeleton className="h-5 w-24" />
                         <Skeleton className="h-10 w-full" />
                    </div>
                </div>
                 <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                    <div className="space-y-2">
                         <Skeleton className="h-5 w-24" />
                         <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                         <Skeleton className="h-5 w-32" />
                         <Skeleton className="h-10 w-full" />
                    </div>
                </div>
                <div>
                     <Skeleton className="h-11 w-full" />
                </div>
            </CardContent>
        </Card>
    );
}


export default function BulkBuyerRegistrationPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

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
    const businessName = formData.get('businessName') as string;
    const email = formData.get('email') as string;
    const contactPerson = formData.get('contactPerson') as string;
    const phoneNumber = formData.get('phoneNumber') as string;
    const gstNumber = formData.get('gstNumber') as string;
    const companyType = formData.get('companyType') as string;


    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Store bulk buyer details and role in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: contactPerson, // Use contact person as the main name
            businessName,
            contactPerson,
            phoneNumber,
            gstNumber,
            companyType,
            role: 'bulkBuyer',
            isVerified: false, // Bulk buyers start as unverified
            createdAt: new Date(),
        });
        
        // Send verification email
        await sendEmailVerification(user);

        toast({
          title: 'Registration Submitted!',
          description: 'Your bulk buyer account is created and pending verification. A verification email has been sent to your inbox. Please verify your email before logging in.',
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
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Register as a Bulk Buyer
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
                Join our network to source produce directly from farms.
            </p>
        </div>
        
        {!isClient ? <RegistrationFormSkeleton /> : (
            <Card className="rounded-xl shadow-lg">
                <CardHeader>
                    <CardTitle>Business Details</CardTitle>
                    <CardDescription>Your application will be reviewed for verification.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <Label htmlFor="businessName">Business Name</Label>
                            <Input id="businessName" name="businessName" type="text" required placeholder="Example Fresh Produce Inc." disabled={isLoading} />
                        </div>
                         <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="contactPerson">Contact Person Name</Label>
                                <Input id="contactPerson" name="contactPerson" type="text" required placeholder="John Doe" disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Business Phone Number</Label>
                                <Input id="phoneNumber" name="phoneNumber" type="tel" required placeholder="+91 98765 43210" disabled={isLoading} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Official Email Address</Label>
                            <Input id="email" name="email" type="email" required placeholder="procurement@example.com" disabled={isLoading} />
                        </div>
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="gstNumber">GST Number</Label>
                                <Input id="gstNumber" name="gstNumber" type="text" required placeholder="Your business GSTIN" disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="companyType">Company Type</Label>
                                <Select name="companyType" required disabled={isLoading}>
                                    <SelectTrigger id="companyType">
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Exporter">Exporter</SelectItem>
                                        <SelectItem value="Wholesaler">Wholesaler</SelectItem>
                                        <SelectItem value="Retailer">Retailer</SelectItem>
                                        <SelectItem value="Food Processor">Food Processor</SelectItem>
                                        <SelectItem value="Hotel">Hotel</SelectItem>
                                        <SelectItem value="Restaurant">Restaurant</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                            <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                                <Input id="password" name="password" type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm Password</Label>
                                <Input id="confirm-password" name="confirm-password" type="password" required placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={isLoading} />
                            </div>
                        </div>
                        <div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading && <Loader2 className="animate-spin mr-2"/>}
                                Submit for Verification
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        )}
      </div>
    </div>
  );
}
