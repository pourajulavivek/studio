
'use client';

import Image from "next/image";
import Link from "next/link";
import type { Crop, Farmer } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ShoppingCart, CalendarDays, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/hooks/use-cart";

type CropCardProps = {
  crop: Crop;
  farmer?: Farmer; // Farmer can be optional initially
  images: any;
};

export function CropCard({ crop, farmer, images }: CropCardProps) {
  const { toast } = useToast();
  const { addCropToCart, cartIds } = useCart();
  const progress = (crop.adoptionGoal > 0) ? (crop.adoptionRaised / crop.adoptionGoal) * 100 : 0;
  const isInCart = cartIds.includes(crop.id);

  const handleAddToCart = () => {
    if (isInCart) {
       toast({
        title: "Already in Cart",
        description: `${crop.name} is already in your cart.`,
      });
    } else {
      addCropToCart(crop.id);
      toast({
        title: "Added to Cart!",
        description: `${crop.name} has been added to your adoption cart.`,
      });
    }
  };

  const cropImage = crop.imageUrl ? {
    src: crop.imageUrl,
    alt: `Photo of ${crop.name}`,
    width: 600,
    height: 400,
    aiHint: `${crop.type} plant`
  } : {
    src: "https://picsum.photos/seed/crop-placeholder/600/400",
    alt: "Placeholder image for a crop",
    width: 600,
    height: 400,
    aiHint: "plant field"
  };

  return (
    <Card className="overflow-hidden rounded-xl shadow-lg transition-all hover:scale-105 hover:shadow-xl flex flex-col">
      <CardHeader className="p-0 relative">
        <Link href={`/crops/${crop.id}`}>
          <Image
            src={cropImage.src}
            alt={cropImage.alt}
            width={cropImage.width}
            height={cropImage.height}
            className="h-52 w-full object-cover"
            data-ai-hint={cropImage.aiHint}
          />
        </Link>
        {crop.isOrganic && (
            <Badge variant="secondary" className="absolute top-2 right-2 flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-primary"/>
                Organic
            </Badge>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="mb-2 text-xl">{crop.name}</CardTitle>
        {farmer ? (
          <p className="text-sm text-muted-foreground">
            Farmed by <Link href={`/farmers/${farmer.id}`} className="text-primary hover:underline">{farmer.name}</Link>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground h-5 animate-pulse bg-muted rounded-md w-1/2"></p>
        )}
        <p className="mt-3 text-sm text-foreground/80 line-clamp-2">
          {crop.description}
        </p>
        <div className="mt-3 flex items-center text-sm text-muted-foreground">
          <CalendarDays className="mr-1.5 h-4 w-4" />
          <span>Est. Harvest: {new Date(crop.estimatedHarvestDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm text-muted-foreground mb-1">
            <span>₹{crop.adoptionRaised.toLocaleString()}</span>
            <span>Goal: ₹{crop.adoptionGoal.toLocaleString()}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button onClick={handleAddToCart} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isInCart}>
            {isInCart ? 'Already in Cart' : 'Add to Cart'} <ShoppingCart className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
