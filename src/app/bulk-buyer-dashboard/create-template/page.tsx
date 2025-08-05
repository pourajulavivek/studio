
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getCrops, getUserById, addRecurringOrderTemplate, type Crop, type User } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, ArrowLeft, Loader2, Save } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type SelectedProduct = {
    id: string;
    name: string;
    quantity: number;
};

function CreateTemplateSkeleton() {
    return (
        <div className="space-y-8">
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-4 w-96" />
            <Card>
                <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-10 w-1/2" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader><Skeleton className="h-6 w-56" /></CardHeader>
                <CardContent><Skeleton className="h-40 w-full" /></CardContent>
            </Card>
            <div className="flex justify-end"><Skeleton className="h-11 w-32" /></div>
        </div>
    )
}

export default function CreateTemplatePage() {
    const [authUser, setAuthUser] = useState<AuthUser | null>(null);
    const [userProfile, setUserProfile] = useState<User | null>(null);
    const [allCrops, setAllCrops] = useState<Crop[]>([]);
    const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
    const [templateName, setTemplateName] = useState('');
    const [deliveryDay, setDeliveryDay] = useState('');
    const [deliveryTime, setDeliveryTime] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setAuthUser(user);
                try {
                    const [profileData, cropsData] = await Promise.all([
                        getUserById(user.uid),
                        getCrops()
                    ]);
                    if (profileData && profileData.role === 'bulkBuyer' && profileData.isVerified) {
                        setUserProfile(profileData);
                        setAllCrops(cropsData);
                    } else {
                        toast({ title: "Access Denied", description: "You must be a verified bulk buyer to access this page.", variant: "destructive" });
                        router.push('/bulk-buyer-dashboard');
                    }
                } catch (err) {
                    setError(err instanceof Error ? err.message : "An unknown error occurred.");
                }
            } else {
                router.push('/login');
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [router, toast]);
    
    const handleProductSelectionChange = (cropId: string, cropName: string, checked: boolean) => {
        if (checked) {
            setSelectedProducts(prev => [...prev, { id: cropId, name: cropName, quantity: 1 }]);
        } else {
            setSelectedProducts(prev => prev.filter(p => p.id !== cropId));
        }
    };
    
    const handleQuantityChange = (cropId: string, quantity: number) => {
        setSelectedProducts(prev => prev.map(p => p.id === cropId ? { ...p, quantity: Math.max(1, quantity) } : p));
    };

    const handleSaveTemplate = async () => {
        if (!authUser || !templateName || selectedProducts.length === 0 || !deliveryDay || !deliveryTime) {
            toast({ title: "Incomplete Form", description: "Please fill all fields and select at least one product.", variant: "destructive" });
            return;
        }

        setIsSubmitting(true);
        try {
            await addRecurringOrderTemplate({
                bulkBuyerId: authUser.uid,
                templateName,
                products: selectedProducts.map(({ id, quantity }) => ({ cropId: id, quantity })),
                schedule: { dayOfWeek: deliveryDay, time: deliveryTime },
                createdAt: new Date(),
            });
            toast({ title: "Template Saved!", description: `The "${templateName}" template has been successfully saved.` });
            router.push('/bulk-buyer-dashboard');
        } catch (err) {
             toast({ title: "Save Failed", description: err instanceof Error ? err.message : "An unknown error occurred.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <CreateTemplateSkeleton />;
    }

    return (
        <div className="container mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-12">
            <div className="mb-8">
                <Button variant="outline" asChild>
                    <Link href="/bulk-buyer-dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4"/>
                        Back to Dashboard
                    </Link>
                </Button>
            </div>
            
            <div className="space-y-2 mb-12">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">Create Recurring Order Template</h1>
                <p className="text-muted-foreground md:text-xl/relaxed">
                    Set up a template for your regular orders to save time.
                </p>
            </div>
            
             {error && (
                <Alert variant="destructive" className="mb-8">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error loading data</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="space-y-8">
                 {/* Step 1: Template Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>1. Template Details</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="templateName">Template Name</Label>
                            <Input id="templateName" value={templateName} onChange={e => setTemplateName(e.target.value)} placeholder="e.g., Weekly Vegetable Stock-up" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="deliveryDay">Recurring Delivery Day</Label>
                            <Select onValueChange={setDeliveryDay} value={deliveryDay}>
                                <SelectTrigger><SelectValue placeholder="Select a day" /></SelectTrigger>
                                <SelectContent>
                                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                        <SelectItem key={day} value={day}>{day}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="deliveryTime">Recurring Delivery Time</Label>
                             <Select onValueChange={setDeliveryTime} value={deliveryTime}>
                                <SelectTrigger><SelectValue placeholder="Select a time" /></SelectTrigger>
                                <SelectContent>
                                    {['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '05:00 PM'].map(time => (
                                        <SelectItem key={time} value={time}>{time}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Step 2: Select Products */}
                <Card>
                    <CardHeader>
                        <CardTitle>2. Select Products</CardTitle>
                        <CardDescription>Choose from the list of available crops.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {allCrops.map(crop => (
                                <div key={crop.id} className="flex items-center space-x-3 rounded-md border p-3">
                                    <Checkbox 
                                        id={`crop-${crop.id}`} 
                                        onCheckedChange={(checked) => handleProductSelectionChange(crop.id, crop.name, !!checked)}
                                    />
                                    <Label htmlFor={`crop-${crop.id}`} className="font-medium">{crop.name}</Label>
                                </div>
                            ))}
                            {allCrops.length === 0 && <p className="text-muted-foreground text-center">No crops available to add.</p>}
                        </div>
                    </CardContent>
                </Card>

                {/* Step 3: Set Quantities */}
                {selectedProducts.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>3. Set Quantities</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="w-48">Quantity (kg)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {selectedProducts.map(product => (
                                        <TableRow key={product.id}>
                                            <TableCell className="font-medium">{product.name}</TableCell>
                                            <TableCell>
                                                <Input 
                                                    type="number" 
                                                    value={product.quantity} 
                                                    onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value, 10))}
                                                    min={1}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
                
                <div className="flex justify-end">
                    <Button onClick={handleSaveTemplate} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                        Save Template
                    </Button>
                </div>
            </div>
        </div>
    );
}

