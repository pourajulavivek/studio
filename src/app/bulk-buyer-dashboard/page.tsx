
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById, type User, type Crop } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Hourglass, ShieldCheck, PlusCircle, Repeat, Truck, Star, FileText, BarChart3, Building } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from './data-table';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

function DashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <Skeleton className="h-10 w-80 mb-2" />
        <Skeleton className="h-6 w-96 mb-12" />

        <div className="space-y-4">
            <Skeleton className="h-10 w-96" />
            <Skeleton className="h-[500px] w-full" />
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
                        // Mock data for the new features
                        const mockProfile = {
                            ...profileData,
                            monthlyOrderStats: [
                                { month: "Jan", totalOrders: 12, totalVolume: 5000 },
                                { month: "Feb", totalOrders: 18, totalVolume: 7500 },
                                { month: "Mar", totalOrders: 15, totalVolume: 6200 },
                                { month: "Apr", totalOrders: 22, totalVolume: 9800 },
                                { month: "May", totalOrders: 20, totalVolume: 8800 },
                                { month: "Jun", totalOrders: 25, totalVolume: 11000 },
                            ],
                            preferredSuppliers: [
                                { id: '1', name: 'Sunrise Farms', location: 'Rift Valley, Kenya'},
                                { id: '2', name: 'Green Valley Organics', location: 'Pune, India'},
                            ]
                        };
                        setUserProfile(mockProfile);
                    } else {
                        router.push('/dashboard');
                    }
                } catch (error) {
                    console.error("Failed to load user data:", error);
                    router.push('/login');
                }
            } else {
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
        return null;
    }

    if (!userProfile.isVerified) {
         return (
            <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
                 <Alert>
                    <Hourglass className="h-4 w-4" />
                    <AlertTitle>Verification Pending</AlertTitle>
                    <AlertDescription>
                        Your account is currently under review. Our team will verify your business details shortly. You will receive an email notification once the process is complete. You can browse crops, but purchasing is disabled until verification.
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <div className="hidden flex-col md:flex">
             <div className="flex-1 space-y-4 p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Bulk Buyer Dashboard</h1>
                    <p className="text-lg text-muted-foreground">Welcome, {userProfile.businessName}!</p>
                </div>
                
                 <Tabs defaultValue="dashboard" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                        <TabsTrigger value="browse">Browse Produce</TabsTrigger>
                        <TabsTrigger value="orders">Recurring Orders</TabsTrigger>
                        <TabsTrigger value="invoices" disabled>Invoices</TabsTrigger>
                    </TabsList>

                    {/* Main Dashboard Content */}
                    <TabsContent value="dashboard" className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Spend (YTD)</CardTitle>
                                    <Truck className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">₹1,250,000</div>
                                    <p className="text-xs text-muted-foreground">+15% from last year</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active Recurring Orders</CardTitle>
                                    <Repeat className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">+5</div>
                                     <p className="text-xs text-muted-foreground">2 weekly, 3 monthly</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Preferred Suppliers</CardTitle>
                                    <Star className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{userProfile.preferredSuppliers?.length || 0}</div>
                                    <p className="text-xs text-muted-foreground">Manage your trusted farmers</p>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">3</div>
                                     <p className="text-xs text-muted-foreground">Totaling ₹75,000</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <Card className="col-span-4">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><BarChart3/> Monthly Order Volume</CardTitle>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <ResponsiveContainer width="100%" height={350}>
                                        <BarChart data={userProfile.monthlyOrderStats}>
                                            <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}kg`} />
                                            <Bar dataKey="totalVolume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                            <Card className="col-span-3">
                                <CardHeader>
                                     <CardTitle className="flex items-center gap-2"><Building/> Preferred Suppliers</CardTitle>
                                    <CardDescription>Your go-to list of trusted farm partners.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {userProfile.preferredSuppliers?.map(supplier => (
                                            <div key={supplier.id} className="flex items-center">
                                                <Star className="h-5 w-5 text-yellow-400 mr-4"/>
                                                <div className="ml-4 space-y-1">
                                                    <p className="text-sm font-medium leading-none">{supplier.name}</p>
                                                    <p className="text-sm text-muted-foreground">{supplier.location}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                    
                    {/* Browse Produce Content */}
                    <TabsContent value="browse">
                        <DataTable />
                    </TabsContent>
                    
                    {/* Recurring Orders Content */}
                    <TabsContent value="orders" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Recurring Order Templates</h2>
                                <p className="text-muted-foreground">
                                Manage your saved order templates for quick and easy procurement.
                                </p>
                            </div>
                            <Button asChild>
                                <Link href="/bulk-buyer-dashboard/create-template">
                                    <PlusCircle className="mr-2 h-4 w-4"/> Create New Template
                                </Link>
                            </Button>
                        </div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Saved Templates</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {/* Placeholder for template list */}
                                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                    <p className="text-muted-foreground">Your saved recurring order templates will appear here.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
