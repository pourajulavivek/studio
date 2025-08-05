
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById, type User } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Hourglass, ShieldCheck, PlusCircle, Repeat } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function DashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <Skeleton className="h-10 w-80 mb-2" />
        <Skeleton className="h-6 w-96 mb-12" />

        <div className="grid gap-6 md:grid-cols-2">
            <Card className="rounded-xl shadow-lg">
                <CardHeader>
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>
             <Card className="rounded-xl shadow-lg">
                <CardHeader>
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-24 w-full" />
                </CardContent>
                <CardFooter>
                     <Skeleton className="h-10 w-48" />
                </CardFooter>
            </Card>
        </div>
    </div>
  );
}

export default function BulkBuyerDashboardPage() {
    const [authUser, setAuthUser] = useState<AuthUser | null>(null);
    const [userProfile, setUserProfile] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setAuthUser(user);
                try {
                    const profileData = await getUserById(user.uid);
                    if (profileData && profileData.role === 'bulkBuyer') {
                        setUserProfile(profileData);
                    } else {
                        // Not a bulk buyer, redirect
                        router.push('/dashboard');
                    }
                } catch (error) {
                    console.error("Failed to load user data:", error);
                    router.push('/login');
                }
            } else {
                // No user signed in
                router.push('/login');
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    if (!userProfile) {
        return null; // Or a more specific error/loading state
    }

    return (
        <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">
                Bulk Buyer Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">Welcome, {userProfile.businessName}!</p>
            
            <div className="mt-8">
                {userProfile.isVerified ? (
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="rounded-xl shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-primary"/> Account Verified</CardTitle>
                                <CardDescription>You can now access all bulk purchasing features.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p>You can browse available produce, negotiate prices, and manage your orders. Use the sections below to get started.</p>
                                <div className="mt-4">
                                    <Button asChild>
                                        <Link href="/crops">Browse All Produce</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                         <Card className="rounded-xl shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Repeat className="text-accent"/> Recurring Orders</CardTitle>
                                <CardDescription>Create and manage templates for your regular produce needs.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p>Save time by setting up recurring orders for the products you buy frequently. Create a template once and reuse it.</p>
                            </CardContent>
                            <CardFooter>
                                 <Button asChild>
                                    <Link href="/bulk-buyer-dashboard/create-template">
                                        <PlusCircle className="mr-2 h-4 w-4"/>
                                        Create New Template
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                ) : (
                    <Alert>
                        <Hourglass className="h-4 w-4" />
                        <AlertTitle>Verification Pending</AlertTitle>
                        <AlertDescription>
                            Your account is currently under review. Our team will verify your business details shortly. You will receive an email notification once the process is complete. You can browse crops, but purchasing is disabled until verification.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
    );
}
