
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, Sprout, ArrowLeft, LocateFixed, Loader2, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getFarmers, type Farmer } from '@/lib/data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function NearbyFarmsSkeleton() {
    return (
        <>
            <Card className="rounded-xl shadow-lg p-6 mb-12">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-end">
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <Skeleton className="h-11 w-full md:w-auto" />
                </div>
            </Card>

            <div className="space-y-8">
                <Skeleton className="h-8 w-64 mx-auto" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <Card key={i} className="rounded-xl shadow-md overflow-hidden">
                             <CardHeader>
                                <Skeleton className="h-7 w-32" />
                                <Skeleton className="h-4 w-48 mt-1.5" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Skeleton className="h-5 w-24" />
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-28" />
                                    <div className="flex flex-wrap gap-2">
                                        <Skeleton className="h-6 w-24" />
                                        <Skeleton className="h-6 w-20" />
                                    </div>
                                </div>
                                <Skeleton className="h-10 w-full mt-2" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}

export default function NearbyFarmsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        async function loadFarms() {
            setIsLoading(true);
            setError(null);
            try {
                const farmersData = await getFarmers();
                setFarmers(farmersData);
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("An unknown error occurred while fetching farmers.");
                }
            } finally {
                setIsLoading(false);
            }
        }
        loadFarms();
    }, []);

    const handleUseLocation = () => {
        setIsLocating(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    toast({
                        title: "Location Found!",
                        description: `Searching for farms near your coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
                    });
                    // Here you would typically trigger a search with these coordinates
                    setIsLocating(false);
                },
                (error) => {
                    let message = "Could not retrieve your location.";
                    if (error.code === error.PERMISSION_DENIED) {
                        message = "Location access denied. Please enable it in your browser settings.";
                    }
                    toast({
                        title: "Error",
                        description: message,
                        variant: "destructive",
                    });
                    setIsLocating(false);
                }
            );
        } else {
            toast({
                title: "Error",
                description: "Geolocation is not supported by your browser.",
                variant: "destructive",
            });
            setIsLocating(false);
        }
    };
    
    const renderContent = () => {
        if (isLoading) {
            return <NearbyFarmsSkeleton />;
        }
        
        if (error) {
            return (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error Loading Farmers</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            );
        }
        
        return (
            <>
                {/* Filter Section */}
                <Card className="rounded-xl shadow-lg p-6 mb-12">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-4 items-end">
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="pincode">Enter Your PIN Code or City</Label>
                            <Input id="pincode" placeholder="e.g., 500081 or Hyderabad" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="state">Select Your State</Label>
                            <Select name="state">
                                <SelectTrigger id="state">
                                    <SelectValue placeholder="Select a state" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="andhra">Andhra Pradesh</SelectItem>
                                    <SelectItem value="telangana">Telangana</SelectItem>
                                    <SelectItem value="karnataka">Karnataka</SelectItem>
                                    <SelectItem value="tamilnadu">Tamil Nadu</SelectItem>
                                    <SelectItem value="maharashtra">Maharashtra</SelectItem>
                                    <SelectItem value="westbengal">West Bengal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex gap-2">
                            <Button size="lg" className="w-full">
                                <Search className="mr-2"/>
                                Search
                            </Button>
                            <Button size="lg" variant="outline" onClick={handleUseLocation} disabled={isLocating} className="px-3">
                                {isLocating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                            </Button>
                        </div>
                    </div>
                </Card>
                
                
                {/* Results Display Section */}
                <div className="space-y-8">
                     {farmers.length > 0 ? (
                        <>
                            <h2 className="text-2xl font-semibold text-center">Showing Farms Near You</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {farmers.map(farm => (
                                    <Card key={farm.id} className="rounded-xl shadow-md overflow-hidden transition-all hover:shadow-xl">
                                        <CardHeader>
                                            <CardTitle>{farm.name}</CardTitle>
                                            <div className="flex items-center text-sm text-muted-foreground gap-1.5">
                                                <MapPin className="w-4 h-4"/>
                                                {farm.location}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <h4 className="font-medium mb-2 flex items-center gap-2"><Sprout className="w-4 h-4 text-accent"/>Crops Grown</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {(farm.crops && farm.crops.length > 0) ? farm.crops.map(crop => (
                                                        <Badge key={crop} variant="secondary">{crop}</Badge>
                                                    )) : <p className="text-xs text-muted-foreground">No crops listed yet.</p>}
                                                </div>
                                            </div>
                                            <Button asChild className="w-full mt-2">
                                                <Link href={`/farmers/${farm.id}`}>View Farm</Link>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-16">
                            <p className="text-lg text-muted-foreground">No farmers found. Be the first to register!</p>
                        </div>
                    )}
                </div>
            </>
        );
    }


    return (
        <div className="container mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Find Nearby Farmers</h1>
                <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
                    Search for local farms to support in your area.
                </p>
            </div>
            
            {renderContent()}

            {/* Navigation */}
            <div className="mt-16 text-center">
                <Button variant="link" asChild>
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2"/>
                        Back to Dashboard
                    </Link>
                </Button>
            </div>
        </div>
    );
}
