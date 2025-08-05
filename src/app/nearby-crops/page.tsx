
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCrops, getFarmers, type Crop, type Farmer } from '@/lib/data';
import { CropCard } from '@/components/crop-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin, LocateFixed, Loader2, ArrowLeft, AlertCircle, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { getDistanceFromLatLonInKm } from '@/lib/location';

function CropListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-52 w-full rounded-xl" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-12 w-full mt-2" />
             <div className="flex justify-between items-center pt-4">
                 <Skeleton className="h-4 w-1/3" />
                 <Skeleton className="h-4 w-1/3" />
             </div>
             <Skeleton className="h-2 w-full" />
             <Skeleton className="h-10 w-full mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SearchBarSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <div className="sm:col-span-2">
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-10" />
            </div>
        </div>
    )
}

export default function NearbyCropsPage() {
  const [allCrops, setAllCrops] = useState<Crop[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationFilteredCrops, setLocationFilteredCrops] = useState<Crop[] | null>(null);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const [cropsData, farmersData] = await Promise.all([
          getCrops(),
          getFarmers(),
        ]);
        setAllCrops(cropsData);
        setFarmers(farmersData);
      } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const farmersMap = new Map(farmers.map(f => [f.uid, f]));

  const handleUseLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const nearbyCrops = allCrops.filter(crop => {
                    const farmer = farmersMap.get(crop.farmerId);
                    if (farmer?.latitude && farmer?.longitude) {
                        const distance = getDistanceFromLatLonInKm(
                            latitude,
                            longitude,
                            farmer.latitude,
                            farmer.longitude
                        );
                        return distance <= 20; // 20km radius
                    }
                    return false;
                });

                setLocationFilteredCrops(nearbyCrops);
                toast({
                    title: "Location Applied!",
                    description: `Found ${nearbyCrops.length} crops within 20km of your location.`,
                });
                setIsLocating(false);
            },
            (error) => {
                let message = "Could not retrieve your location.";
                if (error.code === error.PERMISSION_DENIED) {
                    message = "Location access denied. Please enable it in your browser settings.";
                }
                toast({ title: "Error", description: message, variant: "destructive" });
                setIsLocating(false);
            }
        );
    } else {
        toast({ title: "Error", description: "Geolocation is not supported by your browser.", variant: "destructive" });
        setIsLocating(false);
    }
  };
  
  const clearLocationFilter = () => {
    setLocationFilteredCrops(null);
    toast({ description: "Location filter cleared." });
  };

  const textFilteredCrops = (locationFilteredCrops ?? allCrops).filter(crop => {
    if (searchTerm === '') return true;
    const farmer = farmersMap.get(crop.farmerId);
    const searchTermLower = searchTerm.toLowerCase();
    
    const nameMatch = crop.name.toLowerCase().includes(searchTermLower);
    const farmerMatch = farmer?.name.toLowerCase().includes(searchTermLower);
    const locationMatch = farmer?.location?.toLowerCase().includes(searchTermLower);
    const regionMatch = crop.region.toLowerCase().includes(searchTermLower);

    return nameMatch || farmerMatch || locationMatch || regionMatch;
  });

  const renderContent = () => {
    if (isLoading) {
        return <CropListSkeleton />;
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Connection Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        );
    }
    
    const cropsToDisplay = textFilteredCrops;

    return (
        <>
            {cropsToDisplay.length > 0 ? (
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {cropsToDisplay.map((crop) => {
                        const farmer = farmersMap.get(crop.farmerId);
                        return <CropCard key={crop.id} crop={crop} farmer={farmer} />;
                    })}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-lg text-muted-foreground">No crops found matching your search.</p>
                     {locationFilteredCrops !== null && <Button variant="link" onClick={clearLocationFilter}>Clear Location Filter</Button>}
                </div>
            )}
        </>
    );
  };


  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Nearby Crops</h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-xl/relaxed">
          Discover crops available for adoption in your area or anywhere in the world.
        </p>
      </div>

      <div className="mb-8 p-4 bg-card rounded-lg shadow-md border max-w-2xl mx-auto">
        {!isClient ? <SearchBarSkeleton /> : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
                <div className="relative sm:col-span-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search by city, state, or PIN code..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <Button className="w-full">
                        <MapPin className="mr-2"/>
                        Search
                    </Button>
                    <Button size="icon" variant="outline" onClick={handleUseLocation} disabled={isLocating} className="px-3">
                        {isLocating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                    </Button>
                </div>
            </div>
        )}
      </div>
      
       {locationFilteredCrops !== null && (
        <div className="text-center mb-8">
            <Alert className="max-w-xl mx-auto">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="flex justify-between items-center">
                    <span>Showing crops within 20km of your location.</span>
                     <Button variant="ghost" size="icon" onClick={clearLocationFilter} className="h-6 w-6">
                        <X className="h-4 w-4" />
                    </Button>
                </AlertTitle>
            </Alert>
        </div>
        )}

       {renderContent()}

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
