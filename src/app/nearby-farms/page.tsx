
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, Sprout, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

const MapComponent = dynamic(() => import('@/components/map-component'), {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full rounded-xl" />,
});

const mockFarms = [
    {
        name: 'Ramesh Naik',
        address: 'Kothapalli, Nizamabad, Telangana',
        distance: '5.4 km away',
        crops: ['Organic Turmeric', 'Paddy'],
        id: '1',
        coords: [18.77, 78.1] as [number, number],
    },
    {
        name: 'Sita Devi',
        address: 'Chikkamagaluru, Karnataka',
        distance: '12.1 km away',
        crops: ['Arabica Coffee', 'Black Pepper'],
        id: '2',
        coords: [13.31, 75.77] as [number, number],
    },
    {
        name: 'Arjun Reddy',
        address: 'Anantapur, Andhra Pradesh',
        distance: '18.9 km away',
        crops: ['Groundnut', 'Sweet Orange'],
        id: '3',
        coords: [14.68, 77.6] as [number, number],
    }
];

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

            <div className="mt-16">
                 <Skeleton className="mx-auto h-[500px] max-w-4xl rounded-xl" />
            </div>
        </>
    );
}

export default function NearbyFarmsPage() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <div className="container mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Find Nearby Farmers</h1>
                <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
                    Search for local farms to support in your area.
                </p>
            </div>
            
            {!isClient ? <NearbyFarmsSkeleton /> : (
                <>
                    {/* Filter Section */}
                    <Card className="rounded-xl shadow-lg p-6 mb-12">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-end">
                            <div className="space-y-2">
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
                            <Button size="lg" className="w-full md:w-auto">
                                <Search className="mr-2"/>
                                Search Nearby Farms
                            </Button>
                        </div>
                    </Card>
                    
                    
                    {/* Results Display Section */}
                    <div className="space-y-8">
                        <h2 className="text-2xl font-semibold text-center">Showing Farms Near You</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {mockFarms.map(farm => (
                                <Card key={farm.id} className="rounded-xl shadow-md overflow-hidden transition-all hover:shadow-xl">
                                    <CardHeader>
                                        <CardTitle>{farm.name}</CardTitle>
                                        <div className="flex items-center text-sm text-muted-foreground gap-1.5">
                                            <MapPin className="w-4 h-4"/>
                                            {farm.address}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="font-semibold text-primary">{farm.distance}</div>
                                        <div>
                                            <h4 className="font-medium mb-2 flex items-center gap-2"><Sprout className="w-4 h-4 text-accent"/>Crops Grown</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {farm.crops.map(crop => (
                                                    <Badge key={crop} variant="secondary">{crop}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <Button asChild className="w-full mt-2">
                                            <Link href={`/farmers/${farm.id}`}>View Farm</Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Map Placeholder */}
                    <div className="mt-16">
                        <div className="mx-auto h-[500px] max-w-4xl rounded-xl border-2 border-dashed p-4">
                            <MapComponent farmers={mockFarms} />
                        </div>
                    </div>
                </>
            )}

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
