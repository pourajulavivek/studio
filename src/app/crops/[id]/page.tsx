
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCropById, getFarmerById, getUpdatesByCrop, type Update, type Crop, type User } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CalendarDays, Leaf, MapPin, Target, MessageCircle, CheckCircle, Truck, ShoppingCart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { BackButton } from '@/components/back-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

type CropDetailsPageProps = {
  params: {
    id: string;
  };
};

export default function CropDetailsPage({ params }: CropDetailsPageProps) {
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [farmer, setFarmer] = useState<User | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData(id: string) {
        setIsLoading(true);
        const [cropData, updatesData] = await Promise.all([
            getCropById(id),
            getUpdatesByCrop(id, { limit: 1 })
        ]);
        
        if (!cropData) {
            notFound();
            return;
        }

        const farmerData = await getFarmerById(cropData.farmerId);

        setCrop(cropData);
        setFarmer(farmerData);
        setUpdates(updatesData);
        setIsLoading(false);
    }
    if (params.id) {
        fetchData(params.id);
    }
  }, [params.id]);


  const handleAddToCart = () => {
    if (!crop) return;
    const cartItems: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!cartItems.includes(crop.id)) {
      cartItems.push(crop.id);
      localStorage.setItem('cart', JSON.stringify(cartItems));
      window.dispatchEvent(new Event('storage')); // Notify header to update
      toast({
        title: "Added to Cart!",
        description: `${crop.name} has been added to your adoption cart.`,
      });
    } else {
      toast({
        title: "Already in Cart",
        description: `${crop.name} is already in your cart.`,
      });
    }
  };
  
  if (isLoading || !crop) {
      return (
        <div className="container mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
            <p>Loading...</p>
        </div>
      );
  }

  const latestUpdate: Update | null = updates[0] || null;
  const progress = (crop.adoptionRaised / crop.adoptionGoal) * 100;
  const mockPricingTiers = [
      { minQty: 1, maxQty: 49, pricePerKg: 20 },
      { minQty: 50, maxQty: 99, pricePerKg: 18 },
      { minQty: 100, pricePerKg: 16 },
  ];
  const pricingTiers = crop.pricingTiers || mockPricingTiers;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <div className="mb-8">
        <BackButton />
      </div>
      <div className="grid gap-8 md:grid-cols-5 lg:gap-12">
        {/* Main Content */}
        <div className="md:col-span-3">
          <div className="space-y-6">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{crop.type}</Badge>
                    {crop.isOrganic && (
                         <Badge variant="outline" className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3 text-primary"/>
                            Organic
                        </Badge>
                    )}
                </div>
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">{crop.name}</h1>
            </div>

            <div className="overflow-hidden rounded-xl shadow-lg">
                <Image
                    src={crop.imageUrl}
                    alt={`Photo of ${crop.name}`}
                    width={800}
                    height={500}
                    className="aspect-video w-full object-cover"
                    data-ai-hint={`${crop.type} plant field`}
                />
            </div>

            <Card className="rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle>About this Crop</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-foreground/80">{crop.description}</p>
                </CardContent>
            </Card>

            {/* Bulk Pricing Card */}
            {pricingTiers && pricingTiers.length > 0 && (
              <Card className="rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Truck className="text-primary"/>
                        Bulk Pricing
                    </CardTitle>
                    <CardDescription>Available for verified bulk buyers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Quantity (kg)</TableHead>
                                <TableHead className="text-right">Price per kg</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pricingTiers.map((tier, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">
                                        {tier.maxQty ? `${tier.minQty} - ${tier.maxQty}` : `${tier.minQty}+`}
                                    </TableCell>
                                    <TableCell className="text-right">₹{tier.pricePerKg.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
              </Card>
            )}


            <Card className="rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle>Latest Update from {farmer?.name}</CardTitle>
                    <CardDescription>See the most recent progress from the field.</CardDescription>
                </CardHeader>
                <CardContent>
                    {latestUpdate ? (
                        <div className="flex flex-col sm:flex-row gap-6">
                           {latestUpdate.imageUrl && (
                             <Image 
                                src={latestUpdate.imageUrl}
                                alt="Farmer's update photo" 
                                width={400} 
                                height={300} 
                                className="rounded-lg object-cover sm:w-1/2"
                                data-ai-hint="plant rows field"
                              />
                           )}
                           <div className="space-y-4 sm:w-1/2">
                               <div className="flex items-start gap-3">
                                   <MessageCircle className="w-5 h-5 text-primary mt-1 flex-shrink-0"/>
                                   <div>
                                       <p className="font-semibold">A message from the farmer:</p>
                                       <blockquote className="mt-1 text-sm text-muted-foreground italic border-l-2 pl-3">
                                        "{latestUpdate.text}"
                                       </blockquote>
                                   </div>
                               </div>
                                <p className="text-xs text-muted-foreground">Posted on: {new Date(latestUpdate.createdAt.seconds * 1000).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                           </div>
                        </div>
                    ) : (
                        <p className="text-muted-foreground">No updates have been posted for this crop yet.</p>
                    )}
                </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="md:col-span-2">
            <div className="sticky top-24 space-y-6">
                {farmer && (
                    <Card className="rounded-xl shadow-md">
                        <CardHeader className="flex flex-row items-center gap-4">
                            <Image src={farmer.imageUrl} alt={farmer.name} width={80} height={80} className="rounded-full object-cover h-20 w-20 border-2 border-primary" data-ai-hint="farmer portrait"/>
                            <div>
                                <CardTitle className="text-2xl">{farmer.name}</CardTitle>
                                <div className="flex items-center text-muted-foreground">
                                    <MapPin className="mr-1.5 h-4 w-4" />
                                    <span>{farmer.location}</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-foreground/80 line-clamp-3 mb-2">{farmer.story}</p>
                            <Button asChild variant="link" className="p-0 h-auto">
                                <Link href={`/farmers/${farmer.id}`}>View Full Profile &rarr;</Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
                 <Card className="rounded-xl shadow-md">
                    <CardHeader>
                        <CardTitle>Adoption Status</CardTitle>
                        <CardDescription>Partial adoptions are welcome!</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-semibold text-primary">₹{crop.adoptionRaised.toLocaleString()}</span>
                                <span className="text-muted-foreground">raised of ₹{crop.adoptionGoal.toLocaleString()} goal</span>
                            </div>
                            <Progress value={progress} className="h-3" />
                        </div>
                        <Separator />
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <CalendarDays className="h-5 w-5 text-muted-foreground"/>
                                <div>
                                    <p className="font-semibold">Est. Harvest</p>
                                    <p className="text-muted-foreground">{new Date(crop.estimatedHarvestDate).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Target className="h-5 w-5 text-muted-foreground"/>
                                <div>
                                    <p className="font-semibold">Budget Goal</p>
                                    <p className="text-muted-foreground">₹{crop.adoptionGoal.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                        <Button onClick={handleAddToCart} size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                           <ShoppingCart className="mr-2 h-5 w-5"/>Add to Cart
                        </Button>
                    </CardContent>
                 </Card>
            </div>
        </aside>
      </div>
    </div>
  );
}
