
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { getCropById, type Crop } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { BackButton } from '@/components/back-button';

export default function CartPage() {
  const [cartCrops, setCartCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function fetchCartItems() {
      setIsLoading(true);
      const cartIds: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
      if (cartIds.length > 0) {
        const cropPromises = cartIds.map(id => getCropById(id));
        const results = await Promise.all(cropPromises);
        const validCrops = results.filter((crop): crop is Crop => crop !== null);
        setCartCrops(validCrops);
      }
      setIsLoading(false);
    }
    fetchCartItems();
  }, []);

  const handleRemoveItem = (cropId: string) => {
    // Remove from state
    const updatedCrops = cartCrops.filter(crop => crop.id !== cropId);
    setCartCrops(updatedCrops);

    // Remove from localStorage
    const cartIds: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
    const updatedIds = cartIds.filter(id => id !== cropId);
    localStorage.setItem('cart', JSON.stringify(updatedIds));
    window.dispatchEvent(new Event('storage')); // Notify header to update count

    toast({
      description: "Item removed from cart.",
    });
  };

  const handleProceedToAdoption = () => {
    if (cartCrops.length > 0) {
      // For this prototype, we'll proceed with the first item in the cart.
      // A real-world scenario might have a multi-item checkout flow.
      router.push(`/adopt/${cartCrops[0].id}`);
    }
  };

  const totalAmount = cartCrops.reduce((sum, crop) => sum + crop.adoptionGoal, 0);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin h-8 w-8 text-primary" />
        </div>
      );
    }

    if (cartCrops.length === 0) {
      return (
        <div className="text-center py-16">
          <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
          <h2 className="mt-4 text-2xl font-semibold">Your Cart is Empty</h2>
          <p className="mt-2 text-muted-foreground">Looks like you haven't added any crops for adoption yet.</p>
          <Button asChild className="mt-6">
            <Link href="/crops">Explore Crops</Link>
          </Button>
        </div>
      );
    }

    return (
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
            <Card className="rounded-xl shadow-lg">
                <CardHeader>
                    <CardTitle>Your Adoption Cart ({cartCrops.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Crop</TableHead>
                            <TableHead>Adoption Goal</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {cartCrops.map(crop => (
                            <TableRow key={crop.id}>
                                <TableCell>
                                    <div className="flex items-center gap-4">
                                        <Image 
                                            src={crop.imageUrl}
                                            alt={crop.name}
                                            width={80}
                                            height={80}
                                            className="rounded-md object-cover h-20 w-20"
                                            data-ai-hint={`${crop.type} plant`}
                                        />
                                        <div>
                                            <p className="font-medium">{crop.name}</p>
                                            <p className="text-sm text-muted-foreground">{crop.type}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>₹{crop.adoptionGoal.toLocaleString()}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(crop.id)}>
                                        <Trash2 className="h-4 w-4" />
                                        <span className="sr-only">Remove</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        
        {/* Summary */}
        <div className="lg:col-span-1">
            <Card className="rounded-xl shadow-lg sticky top-24">
                <CardHeader>
                    <CardTitle>Adoption Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>₹{totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Platform Fee</span>
                        <span>Free</span>
                    </div>
                    <div className="border-t pt-4 flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>₹{totalAmount.toLocaleString()}</span>
                    </div>
                    <Button size="lg" className="w-full" onClick={handleProceedToAdoption}>
                        Proceed to Adopt
                    </Button>
                </CardContent>
            </Card>
        </div>
       </div>
    );
  }


  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
        <div className="mb-8">
            <BackButton />
        </div>
        <div className="text-center mb-12">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Your Cart</h1>
            <p className="max-w-2xl mx-auto text-muted-foreground md:text-xl/relaxed">
                Review the crops you've selected for adoption.
            </p>
        </div>
        
        {renderContent()}

    </div>
  );
}

