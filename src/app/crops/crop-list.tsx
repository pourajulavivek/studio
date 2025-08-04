'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Crop, Farmer } from '@/lib/data';
import { getAllFarmers } from '@/lib/data'; // Fetch all farmers
import { CropCard } from '@/components/crop-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

type CropListProps = {
  allCrops: Crop[];
};

const cropTypes = ['All', 'Vegetable', 'Fruit', 'Grain'];
const regions = ['All', 'Asia', 'Africa', 'Americas', 'Europe'];

// Haversine formula to calculate distance between two lat/lon points
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// Mock user location (e.g., center of Delhi)
const USER_LOCATION = { lat: 28.6139, lon: 77.2090 };

function FiltersSkeleton() {
    return (
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
    );
}

export default function CropList({ allCrops }: CropListProps) {
  const [allFarmers, setAllFarmers] = useState<Farmer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [showOrganicOnly, setShowOrganicOnly] = useState(false);
  const [showNearbyOnly, setShowNearbyOnly] = useState(false);

  useEffect(() => {
    async function loadFarmers() {
      try {
        const farmers = await getAllFarmers();
        setAllFarmers(farmers);
      } catch (error) {
        console.error("Failed to load farmers", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadFarmers();
  }, []);

  const cropsWithFarmerData = useMemo(() => {
    if (isLoading || allFarmers.length === 0) return [];
    return allCrops.map(crop => {
      const farmer = allFarmers.find(f => f.id === crop.farmerId);
      const distance = farmer?.locationCoords 
        ? getDistance(USER_LOCATION.lat, USER_LOCATION.lon, farmer.locationCoords.lat, farmer.locationCoords.lon)
        : Infinity;
      return { ...crop, farmer, distance };
    });
  }, [allCrops, allFarmers, isLoading]);

  const filteredAndSortedCrops = useMemo(() => {
    let processedCrops = cropsWithFarmerData.filter((crop) => {
      const matchesSearch = crop.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = selectedType === 'All' || crop.type === selectedType;
      const matchesRegion = selectedRegion === 'All' || crop.region === selectedRegion;
      const matchesOrganic = !showOrganicOnly || crop.isOrganic;
      const matchesNearby = !showNearbyOnly || crop.distance <= 2000; // Increased radius
      return matchesSearch && matchesType && matchesRegion && matchesOrganic && matchesNearby;
    });

    switch (sortBy) {
        case 'nearest':
            processedCrops.sort((a, b) => a.distance - b.distance);
            break;
        case 'harvest_date':
            processedCrops.sort((a, b) => new Date(a.estimatedHarvestDate).getTime() - new Date(b.estimatedHarvestDate).getTime());
            break;
        case 'price_asc':
            processedCrops.sort((a, b) => a.adoptionGoal - b.adoptionGoal);
            break;
        case 'price_desc':
            processedCrops.sort((a, b) => b.adoptionGoal - a.adoptionGoal);
            break;
        default:
            // Default sort or no sort
            break;
    }

    return processedCrops;
  }, [cropsWithFarmerData, searchTerm, selectedType, selectedRegion, sortBy, showOrganicOnly, showNearbyOnly]);

  if (isLoading) {
      return (
          <div>
              <FiltersSkeleton />
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {[...Array(8)].map((_, i) => (
                      <CardSkeleton key={i} />
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Input
          type="text"
          placeholder="Search for crops..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            {cropTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedRegion} onValueChange={setSelectedRegion}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by region" />
          </SelectTrigger>
          <SelectContent>
            {regions.map((region) => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
         <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default</SelectItem>
            <SelectItem value="nearest">Nearest</SelectItem>
            <SelectItem value="harvest_date">Harvest Date</SelectItem>
            <SelectItem value="price_asc">Price: Low to High</SelectItem>
            <SelectItem value="price_desc">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

       <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex items-center space-x-2">
              <Checkbox id="organic" checked={showOrganicOnly} onCheckedChange={(checked) => setShowOrganicOnly(!!checked)} />
              <Label htmlFor="organic" className="font-medium cursor-pointer">Show Organic Only</Label>
          </div>
          <div className="flex items-center space-x-2">
              <Checkbox id="nearby" checked={showNearbyOnly} onCheckedChange={(checked) => setShowNearbyOnly(!!checked)} />
              <Label htmlFor="nearby" className="font-medium cursor-pointer">Show Nearby Only (2000km)</Label>
          </div>
        </div>


      {filteredAndSortedCrops.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAndSortedCrops.map((crop) => (
             <CropCard key={crop.id} crop={crop} farmer={crop.farmer} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No crops found matching your criteria.</p>
          <p>Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}


function CardSkeleton() {
    return (
        <div className="flex flex-col space-y-3">
            <Skeleton className="h-52 w-full rounded-xl" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full mt-4" />
            </div>
        </div>
    );
}
