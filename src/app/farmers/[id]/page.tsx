

import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getUserById, getCropsByFarmer, type User, type Crop, getAllPlaceholderImages } from '@/lib/data';
import { CropCard } from '@/components/crop-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Leaf, Target, AlertCircle } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { use } from 'react';

type FarmerPageProps = {
  params: {
    id: string;
  };
};

export default async function FarmerPage({ params: paramsProp }: FarmerPageProps) {
  const params = use(paramsProp as any);
  let farmer: User | null = null;
  let crops: Crop[] = [];
  let error: string | null = null;
  let images: any = null;

  try {
    [farmer, images] = await Promise.all([
      getUserById(params.id),
      getAllPlaceholderImages(),
    ]);
    
    if (farmer && farmer.role === 'farmer') {
      crops = await getCropsByFarmer(farmer.uid);
    } else {
      // If user is not found or is not a farmer, trigger a 404
      notFound();
    }
  } catch (e) {
    if (e instanceof Error) {
      error = e.message;
    } else {
      error = "An unknown error occurred while loading the farmer's profile.";
    }
    // Set farmer to null to ensure we show an error state
    farmer = null;
  }

  const farmerImage = farmer?.imageUrl ? {
    src: farmer.imageUrl,
    alt: `Photo of ${farmer.name}`,
    width: 400,
    height: 400,
    aiHint: "farmer portrait"
  } : images?.farmerPlaceholder;
  
  if (error || !farmer) {
    return (
       <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <div className="mb-8">
          <BackButton />
        </div>
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Loading Profile</AlertTitle>
            <AlertDescription>
                Could not load this farmer's profile. This might be due to a connection issue or a configuration problem.
                <p className="mt-2 text-xs">
                  <strong>Details:</strong> {error || "The farmer could not be found."}
                </p>
            </AlertDescription>
        </Alert>
      </div>
    )
  }
  
  const plainFarmer = {
    ...farmer,
    createdAt: farmer.createdAt.toDate().toISOString(),
  };

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="mb-8">
        <BackButton />
      </div>
      <div className="grid gap-12 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card className="overflow-hidden rounded-xl shadow-lg">
            <CardHeader className="p-0">
              {farmerImage && 
                <Image
                  src={farmerImage.src}
                  alt={farmerImage.alt}
                  width={farmerImage.width}
                  height={farmerImage.height}
                  className="h-80 w-full object-cover"
                  data-ai-hint={farmerImage.aiHint}
                />
              }
            </CardHeader>
            <CardContent className="p-6">
              <h1 className="text-3xl font-bold text-primary">{farmer.name}</h1>
              <div className="mt-2 flex items-center text-muted-foreground">
                <MapPin className="mr-2 h-5 w-5" />
                <span>{farmer.location}</span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
          <div className="space-y-8">
            <Card className="rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-semibold">Farmer's Story</h2>
              <p className="mt-4 leading-relaxed text-foreground/80">{farmer.story}</p>
            </Card>

            <div className="grid gap-8 sm:grid-cols-2">
                <Card className="rounded-xl p-6 shadow-md">
                    <CardHeader className="p-0 mb-4 flex flex-row items-center gap-2">
                        <Leaf className="w-6 h-6 text-primary"/>
                        <CardTitle className="text-xl">Farming Practices</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <p className="text-foreground/80">{farmer.farmingPractices || 'Information not provided.'}</p>
                    </CardContent>
                </Card>
                <Card className="rounded-xl p-6 shadow-md">
                    <CardHeader className="p-0 mb-4 flex flex-row items-center gap-2">
                        <Target className="w-6 h-6 text-accent"/>
                        <CardTitle className="text-xl">Current Needs</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                       {farmer.needs && farmer.needs.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                            {farmer.needs.map(need => (
                                <Badge key={need} variant="secondary">{need}</Badge>
                            ))}
                            </div>
                        ) : (
                             <p className="text-foreground/80">Information not provided.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <h2 className="text-3xl font-bold text-center text-primary">Crops Available for Adoption</h2>
        {crops.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {crops.map((crop) => (
              <CropCard key={crop.id} crop={crop} farmer={plainFarmer} images={images} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-center text-muted-foreground">This farmer has no crops currently available for adoption.</p>
        )}
      </div>
    </div>
  );
}

    