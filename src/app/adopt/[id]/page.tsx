
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import { getCropById, getFarmerById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, HandCoins, Truck, Gift, QrCode, Loader2 } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { Crop, User } from '@/lib/data';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"


type AdoptPageProps = {
  params: {
    id: string;
  };
};

export default function AdoptPage({ params }: AdoptPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [farmer, setFarmer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false);

  useEffect(() => {
    async function fetchData(id: string) {
      setIsLoading(true);
      const cropData = await getCropById(id);
      if (!cropData) {
        notFound();
        return;
      }
      const farmerData = await getFarmerById(cropData.farmerId);
      setCrop(cropData);
      setFarmer(farmerData);
      setIsLoading(false);
    }
    if (params.id) {
        fetchData(params.id);
    }
  }, [params.id]);

  const handleSimulatePaymentConfirmation = () => {
    setIsSimulatingPayment(true);
    setTimeout(() => {
      setIsPaymentConfirmed(true);
      setIsSimulatingPayment(false);
      toast({
        title: "Payment Confirmed!",
        description: "You can now complete your adoption.",
      });
      // In a real app, you would close the dialog here, but we'll leave it open for demonstration.
    }, 2000); // Simulate a 2-second delay
  }

  const handleCompleteAdoption = () => {
    if (!crop) return;
    
    // Use localStorage to simulate adding a crop to the user's sponsored list
    const existingIds = JSON.parse(localStorage.getItem('sponsoredCropIds') || '["102", "301"]');
    if (!existingIds.includes(crop.id)) {
      existingIds.push(crop.id);
    }
    localStorage.setItem('sponsoredCropIds', JSON.stringify(existingIds));

    // Remove from cart
    const cartItems: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
    const newCartItems = cartItems.filter(id => id !== crop.id);
    localStorage.setItem('cart', JSON.stringify(newCartItems));
    window.dispatchEvent(new Event('storage')); // Notify header


    toast({
      title: 'Adoption Complete!',
      description: `Thank you for adopting ${crop.name}. You are making a real difference.`,
    });
    
    router.push('/dashboard');
  };

  if (isLoading || !crop) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12 flex justify-center items-center h-96">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <div className="mb-8">
        <BackButton />
      </div>
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Complete Your Adoption</h1>
        <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
          You're just a few steps away from making a real difference.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        
        {/* Left Column: Info */}
        <div className="lg:col-span-2 space-y-8">
            <Card className="rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle>You are Adopting:</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <Image
                            src={crop.imageUrl}
                            alt={crop.name}
                            width={100}
                            height={100}
                            className="rounded-lg object-cover w-24 h-24"
                            data-ai-hint={`${crop.type} plant`}
                        />
                        <div>
                            <h3 className="text-xl font-semibold">{crop.name}</h3>
                            <p className="text-muted-foreground">
                                from {farmer?.name}'s farm in {farmer?.location}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle>How It Works</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-start gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">1</div>
                        <div>
                            <h4 className="font-semibold">Choose Your Crop</h4>
                            <p className="text-sm text-muted-foreground">You've selected {crop.name}. Great choice!</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">2</div>
                        <div>
                            <h4 className="font-semibold">Support the Farmer</h4>
                            <p className="text-sm text-muted-foreground">Select your sponsorship amount and complete the secure payment.</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">3</div>
                        <div>
                            <h4 className="font-semibold">Track Growth</h4>
                            <p className="text-sm text-muted-foreground">Receive updates directly from the farmer on your dashboard.</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">4</div>
                        <div>
                            <h4 className="font-semibold">Receive or Donate Harvest</h4>
                            <p className="text-sm text-muted-foreground">Decide what happens after the harvest is complete.</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {/* Right Column: Action Form */}
        <div className="lg:col-span-3">
            <Card className="rounded-xl shadow-lg p-4 sm:p-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HandCoins className="text-accent"/> Your Support</CardTitle>
                    <CardDescription>
                        Your support of ₹{crop.adoptionGoal.toLocaleString()} will fully fund this crop.
                        Remaining goal: ₹{(crop.adoptionGoal - crop.adoptionRaised).toLocaleString()}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <Label htmlFor="amount" className="font-semibold">Sponsorship Amount</Label>
                        <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                             <Button variant="outline">₹1000</Button>
                             <Button variant="outline">₹2500</Button>
                             <Button variant="outline">₹5000</Button>
                             <Button variant="outline">Full Goal</Button>
                        </div>
                        <div className="mt-4 relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                            <Input id="amount" type="number" placeholder="Enter custom amount" className="pl-6" />
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <Label className="font-semibold">Harvest Preference</Label>
                        <RadioGroup defaultValue="donate" className="mt-2">
                            <div className="flex items-center space-x-2 rounded-md border p-3">
                                <RadioGroupItem value="donate" id="donate" />
                                <Label htmlFor="donate" className="flex items-center gap-2 font-normal">
                                    <Gift className="w-5 h-5 text-primary" />
                                    <span>Donate my share of the harvest to the local community.</span>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2 rounded-md border p-3">
                                <RadioGroupItem value="receive" id="receive" disabled />
                                <Label htmlFor="receive" className="flex items-center gap-2 font-normal text-muted-foreground">
                                    <Truck className="w-5 h-5" />
                                    <span>Receive a sample of the harvest (coming soon).</span>
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <Separator />
                     <div>
                        <Label className="font-semibold">Payment Method</Label>
                         <p className="text-sm text-muted-foreground mt-2">Secure UPI payment processing is simulated for this prototype.</p>
                         <Dialog>
                          <DialogTrigger asChild>
                             <Button variant="outline" className="w-full mt-4">
                                <QrCode className="mr-2"/> Pay with UPI
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md text-center">
                            <DialogHeader>
                              <DialogTitle>Scan to Pay</DialogTitle>
                              <DialogDescription>
                                Scan the QR code with your UPI app to complete the payment.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="p-4">
                               <Image 
                                src="https://placehold.co/250x250.png" 
                                alt="Mock UPI QR Code" 
                                width={250} 
                                height={250} 
                                className="mx-auto" 
                                data-ai-hint="qr code"
                               />
                            </div>
                            <div>
                                {isPaymentConfirmed ? (
                                    <div className="flex items-center justify-center gap-2 text-green-600 font-semibold">
                                        <CheckCircle />
                                        <p>Payment Confirmed!</p>
                                    </div>
                                ) : isSimulatingPayment ? (
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        <Loader2 className="animate-spin" />
                                        <p>Waiting for payment confirmation...</p>
                                    </div>
                                ) : (
                                    <Button onClick={handleSimulatePaymentConfirmation}>
                                        Simulate Payment Confirmation
                                    </Button>
                                )}
                            </div>
                          </DialogContent>
                        </Dialog>
                     </div>
                </CardContent>
                <div className="p-6 pt-0">
                    <Button size="lg" className="w-full" onClick={handleCompleteAdoption} disabled={!isPaymentConfirmed}>
                        <CheckCircle className="mr-2"/> Complete Adoption
                    </Button>
                     {!isPaymentConfirmed && (
                      <p className="text-xs text-center text-muted-foreground mt-2">Please confirm payment to complete adoption.</p>
                    )}
                </div>
            </Card>
        </div>

      </div>
    </div>
  );
}
