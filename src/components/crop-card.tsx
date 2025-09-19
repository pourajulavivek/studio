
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

type CropCardProps = {
  crop: Crop;
  farmer?: Farmer; // Farmer can be optional initially
};

export function CropCard({ crop, farmer }: CropCardProps) {
  const { toast } = useToast();
  const progress = (crop.adoptionGoal > 0) ? (crop.adoptionRaised / crop.adoptionGoal) * 100 : 0;

  const handleAddToCart = () => {
    const cartItems: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!cartItems.includes(crop.id)) {
      cartItems.push(crop.id);
      localStorage.setItem('cart', JSON.stringify(cartItems));
      window.dispatchEvent(new Event('storage')); // Notify other components of cart change
      toast({
        title: "Added to Cart!",
        description: `${crop.name} has been added to your adoption cart.`,
      });
    } else {
      toast({
        title: "Already in Cart",
        description: `${crop.name} is already in your cart.`,
        variant: "default",
      });
    }
  };

  return (
    <Card className="overflow-hidden rounded-xl shadow-lg transition-transform hover:scale-105 flex flex-col">
      <CardHeader className="p-0 relative">
        <Link href={`/crops/${crop.id}`}>
          <Image
            src={crop.imageUrl}
            alt={`Photo of ${crop.name}`}
            width={600}
            height={400}
            className="h-52 w-full object-cover"
            data-ai-hint={`${crop.type} plant`}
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
        <Button onClick={handleAddToCart} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
            Add to Cart <ShoppingCart className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
