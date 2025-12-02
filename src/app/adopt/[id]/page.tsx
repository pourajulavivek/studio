
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import { getCropById, getFarmerById, addAdoption, getUserById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, HandCoins, Truck, Gift, Loader2, Lock } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { useEffect, useState, use } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { Crop, User } from '@/lib/data';
import { useCart } from '@/hooks/use-cart';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';


type AdoptPageProps = {
  params: {
    id: string;
  };
};

export default function AdoptPage({ params: paramsProp }: AdoptPageProps) {
  const params = use(paramsProp as any);
  const router = useRouter();
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [farmer, setFarmer] = useState<User | null>(null);
  const [adopter, setAdopter] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const { removeCropFromCart } = useCart();
  const [adoptionAmount, setAdoptionAmount] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthUser(user);
        const adopterData = await getUserById(user.uid);
        setAdopter(adopterData);
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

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

  const handlePayment = async () => {
    if (!adoptionAmount || adoptionAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please select or enter a valid sponsorship amount.",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessingPayment(true);
    
    // --- Step 1: Simulate creating an order on the backend ---
    toast({
      title: "Creating Secure Order...",
      description: "Communicating with the payment gateway.",
    });

    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // --- Step 2: Simulate redirecting to the payment gateway UI ---
    toast({
      title: "Redirecting to Payment...",
      description: "Please complete your transaction in the pop-up.",
    });

    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // --- Step 3: Simulate successful payment confirmation ---
    setIsPaymentConfirmed(true);
    setIsProcessingPayment(false);
    toast({
      title: "Payment Confirmed!",
      description: "You can now complete your adoption.",
    });
  };

  const handleCompleteAdoption = async () => {
    if (!crop || !adopter || !authUser || !adoptionAmount) return;
    
    try {
      await addAdoption({
        adopterId: authUser.uid,
        adopterName: adopter.name,
        cropId: crop.id,
        cropName: crop.name,
        farmerId: crop.farmerId,
        amount: adoptionAmount,
        status: 'pending',
        createdAt: new Date(),
      });

      // Remove from cart using the hook
      removeCropFromCart(crop.id);

      toast({
        title: 'Adoption Submitted!',
        description: `Thank you for adopting ${crop.name}. Your request is pending admin approval.`,
      });
      
      router.push('/dashboard');
    } catch (error) {
      console.error('Adoption failed:', error);
      toast({
        title: 'Adoption Failed',
        description: 'There was an error submitting your adoption request. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleAmountSelection = (amount: number | 'full') => {
      if (!crop) return;
      if (amount === 'full') {
          const remaining = crop.adoptionGoal - crop.adoptionRaised;
          setAdoptionAmount(remaining > 0 ? remaining : 0);
      } else {
          setAdoptionAmount(amount);
      }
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
                            <h4 className="font-semibold">Fund the Farmer</h4>
                            <p className="text-sm text-muted-foreground">Select your adoption amount and complete the secure payment.</p>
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
                    <CardTitle className="flex items-center gap-2"><HandCoins className="text-primary"/> Your Adoption</CardTitle>
                    <CardDescription>
                        An adoption amount of ₹{crop.adoptionGoal.toLocaleString()} will fully fund this crop.
                        Remaining goal: ₹{(crop.adoptionGoal - crop.adoptionRaised).toLocaleString()}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <Label htmlFor="amount" className="font-semibold">Sponsorship Amount</Label>
                        <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                             <Button variant={adoptionAmount === 1000 ? "default" : "outline"} onClick={() => handleAmountSelection(1000)}>₹1000</Button>
                             <Button variant={adoptionAmount === 2500 ? "default" : "outline"} onClick={() => handleAmountSelection(2500)}>₹2500</Button>
                             <Button variant={adoptionAmount === 5000 ? "default" : "outline"} onClick={() => handleAmountSelection(5000)}>₹5000</Button>
                             <Button variant={adoptionAmount === (crop.adoptionGoal - crop.adoptionRaised) ? "default" : "outline"} onClick={() => handleAmountSelection('full')}>Full Goal</Button>
                        </div>
                        <div className="mt-4 relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                            <Input 
                              id="amount" 
                              type="number" 
                              placeholder="Enter custom amount" 
                              className="pl-6" 
                              value={adoptionAmount ?? ''}
                              onChange={(e) => setAdoptionAmount(Number(e.target.value))}
                            />
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <Label className="font-semibold">Harvest Preference</Label>
                        <RadioGroup defaultValue="donate" className="mt-2">
                            <div className="flex items-center space-x-2 rounded-md border p-3">
                                <RadioGroupItem value="donate" id="donate" />
                                <Label htmlFor="donate" className="flex items-center gap-2 font-normal">
                                    <Gift className="w-5 h-5 text-accent" />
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
                         <p className="text-sm text-muted-foreground mt-2">
                           You will be redirected to a secure payment gateway (e.g., Razorpay, PhonePe, or UPI) to complete your transaction.
                         </p>
                        <Button 
                            variant="default" 
                            className="w-full mt-4" 
                            onClick={handlePayment}
                            disabled={isProcessingPayment || isPaymentConfirmed || !adoptionAmount}
                        >
                          {isProcessingPayment ? (
                            <>
                              <Loader2 className="mr-2 animate-spin"/> Processing...
                            </>
                          ) : isPaymentConfirmed ? (
                            <>
                              <CheckCircle className="mr-2"/> Payment Confirmed
                            </>
                          ) : (
                             <>
                              <Lock className="mr-2"/> Proceed to Secure Payment
                            </>
                          )}
                        </Button>
                     </div>
                </CardContent>
                <div className="p-6 pt-0">
                    <Button size="lg" className="w-full" onClick={handleCompleteAdoption} disabled={!isPaymentConfirmed}>
                        <CheckCircle className="mr-2"/> Complete Adoption
                    </Button>
                     {!isPaymentConfirmed && (
                      <p className="text-xs text-center text-muted-foreground mt-2">Please complete payment to finalize your adoption.</p>
                    )}
                </div>
            </Card>
        </div>

      </div>
    </div>
  );
}

    