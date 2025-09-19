
'use client';

import { useEffect, useState } from 'react';
import { getCrops, getFarmers, type Crop, type Farmer, getAllPlaceholderImages } from '@/lib/data';
import { CropCard } from '@/components/crop-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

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


export default function CropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [images, setImages] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cropTypeFilter, setCropTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const [cropsData, farmersData, imagesData] = await Promise.all([
          getCrops(),
          getFarmers(),
          getAllPlaceholderImages(),
        ]);
        setCrops(cropsData);
        setFarmers(farmersData);
        setImages(imagesData);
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
  
  const farmersMap = new Map(farmers.map(f => [f.id, f]));

  const filteredAndSortedCrops = crops
    .filter(crop => {
      const farmer = farmersMap.get(crop.farmerId);
      const searchTermLower = searchTerm.toLowerCase();
      
      const nameMatch = crop.name.toLowerCase().includes(searchTermLower);
      const farmerMatch = farmer?.name.toLowerCase().includes(searchTermLower);
      const typeMatch = cropTypeFilter === 'all' || crop.type === cropTypeFilter;

      return (nameMatch || farmerMatch) && typeMatch;
    })
    .sort((a, b) => {
        switch (sortBy) {
            case 'goal-asc':
                return a.adoptionGoal - b.adoptionGoal;
            case 'goal-desc':
                return b.adoptionGoal - a.adoptionGoal;
            case 'newest':
            default:
                // Assuming createdAt or similar field exists; using ID as a proxy for now
                return b.id.localeCompare(a.id);
        }
    });

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Crop Catalog</h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-xl/relaxed">
          Browse all available crops ready for adoption. Your support makes a difference.
        </p>
      </div>

      {/* Filtering and Sorting Controls */}
      <div className="mb-8 p-4 bg-card rounded-lg shadow-md border">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 items-end">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                    placeholder="Search by crop or farmer..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div>
                <Select value={cropTypeFilter} onValueChange={setCropTypeFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Crop Types</SelectItem>
                        <SelectItem value="Vegetable">Vegetable</SelectItem>
                        <SelectItem value="Fruit">Fruit</SelectItem>
                        <SelectItem value="Grain">Grain</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div>
                 <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="goal-asc">Funding Goal (Low to High)</SelectItem>
                        <SelectItem value="goal-desc">Funding Goal (High to Low)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
             <Button className="w-full" onClick={() => { /* Potentially re-trigger search if needed */ }}>Apply Filters</Button>
        </div>
      </div>

       {isLoading && <CropListSkeleton />}
       
        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Connection Error</AlertTitle>
                <AlertDescription>
                    Could not load crop data. This might be because:
                    <ul className="list-disc pl-5 mt-2">
                         {error.includes("permission-denied") && (
                             <li>
                              Your Firestore security rules are blocking access. Please update them in the{' '}
                              <a
                                href={`https://console.firebase.google.com/project/agriadopt-c711f/firestore/rules`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold underline"
                              >
                                Firebase Console
                              </a>.
                            </li>
                        )}
                        {error.includes("offline") && (
                            <li>
                            Your device is offline or has an unstable connection.
                            </li>
                        )}
                        {error.includes("database not found") && (
                            <li>
                            The Firestore API may not be enabled or a database hasn't been created. Please create one{' '}
                           <a 
                            href="https://console.firebase.google.com/project/agriadopt-c711f/firestore"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                          >
                            here
                          </a>.
                            </li>
                        )}
                    </ul>
                    <p className="mt-2 text-xs">Full error: {error}</p>
                </AlertDescription>
            </Alert>
        )}

      {!isLoading && !error && images &&(
        <>
            {filteredAndSortedCrops.length > 0 ? (
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAndSortedCrops.map((crop) => {
                    const farmer = farmersMap.get(crop.farmerId);
                    return <CropCard key={crop.id} crop={crop} farmer={farmer} images={images} />;
                })}
                </div>
            ) : (
                 <div className="text-center py-16">
                    <p className="text-lg text-muted-foreground">No crops match your current filters.</p>
                </div>
            )}
        </>
      )}

    </div>
  );
}
