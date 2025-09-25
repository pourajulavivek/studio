
'use client';

import { useEffect, useState, useContext } from 'react';
import { getRecommendedCrops } from './actions';
import { type Crop, type Farmer, getAllPlaceholderImages } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CropCard } from '@/components/crop-card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Lightbulb } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LanguageContext, translations } from '@/context/language-context';

interface RecommendationsProps {
  adoptedCrops: Crop[];
}

function RecommendationsSkeleton() {
  return (
    <Card className="rounded-xl shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary"/> Recommended For You
        </CardTitle>
        <Skeleton className="h-4 w-3/4 mt-1" />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
             <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-52 w-full rounded-xl" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full mt-4" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function Recommendations({ adoptedCrops }: RecommendationsProps) {
  const [recommendedCrops, setRecommendedCrops] = useState<Crop[]>([]);
  const [reasoning, setReasoning] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<any>(null);
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  useEffect(() => {
    async function fetchRecommendations() {
      if (adoptedCrops.length === 0) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const [result, imagesData] = await Promise.all([
          getRecommendedCrops(adoptedCrops),
          getAllPlaceholderImages(),
        ]);

        setImages(imagesData);

        if (result.error) {
          throw new Error(result.error);
        }
        setRecommendedCrops(result.recommendedCrops);
        setReasoning(result.reasoning);
      } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred while fetching recommendations.");
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecommendations();
  }, [adoptedCrops]);

  // Don't show the component if the user hasn't adopted any crops yet
  if (adoptedCrops.length === 0) {
    return null;
  }
  
  if (isLoading) {
    return <RecommendationsSkeleton />;
  }

  return (
    <Card className="rounded-xl shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary"/> {t.recommendationsTitle}
        </CardTitle>
        <CardDescription>
            {error ? "Could not load recommendations." : reasoning}
        </CardDescription>
      </CardHeader>
      <CardContent>
         {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
         )}
         {!error && recommendedCrops.length > 0 && images &&(
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {recommendedCrops.map((crop) => (
                    <CropCard key={crop.id} crop={crop} images={images} />
                ))}
            </div>
         )}
          {!error && recommendedCrops.length === 0 && !isLoading && (
              <p className="text-muted-foreground text-center py-8">No new recommendations for you at the moment. Check back later!</p>
          )}
      </CardContent>
    </Card>
  );
}
