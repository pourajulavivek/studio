
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ImpactReportForm } from "./impact-report-form";
import { DollarSign, BarChart, Users, Star, MessageSquare, Search, AlertCircle, MapPin, Map as MapIcon, Download, Trash2, ShoppingCart, Loader2 } from "lucide-react";
import { getCropById, type Crop } from "@/lib/data";
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Recommendations } from "./recommendations";
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useToast } from "@/hooks/use-toast";


// Default sponsored crop IDs, used if nothing is in localStorage
const defaultSponsoredCropIds = ['102', '301'];

export default function DashboardPage() {
  const [sponsoredCrops, setSponsoredCrops] = useState<Crop[]>([]);
  const [cartCrops, setCartCrops] = useState<Crop[]>([]);
  const [isCartLoading, setIsCartLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      try {
        // Use localStorage to get the list of sponsored crops, falling back to default
        const sponsoredCropIds = JSON.parse(localStorage.getItem('sponsoredCropIds') || JSON.stringify(defaultSponsoredCropIds));

        const cropsPromises = sponsoredCropIds.map((id: string) => getCropById(id));
        const results = await Promise.allSettled(cropsPromises);
        
        const fulfilledCrops = results
          .filter(result => result.status === 'fulfilled' && result.value)
          .map(result => (result as PromiseFulfilledResult<any>).value);
        setSponsoredCrops(fulfilledCrops);

        const firstError = results.find(result => result.status === 'rejected') as PromiseRejectedResult | undefined;
        if (firstError) {
            throw firstError.reason;
        }
      } catch (err) {
        if (err instanceof Error) {
            setConnectionError(err.message);
        } else {
            setConnectionError("An unknown error occurred while fetching dashboard data.");
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchDashboardData();
  }, []);
  
  useEffect(() => {
    async function fetchCartItems() {
      setIsCartLoading(true);
      const cartIds: string[] = JSON.parse(localStorage.getItem('cart') || '[]');
      if (cartIds.length > 0) {
        const cropPromises = cartIds.map(id => getCropById(id));
        const results = await Promise.all(cropPromises);
        const validCrops = results.filter((crop): crop is Crop => crop !== null);
        setCartCrops(validCrops);
      } else {
        setCartCrops([]);
      }
      setIsCartLoading(false);
    }
    fetchCartItems();

    // Listen for storage changes to update the cart in real-time
    const handleStorageChange = () => fetchCartItems();
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleDownloadInvoice = (crop: Crop) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Adoption Confirmation', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice ID: ADOPT-${crop.id}`, 20, 40);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 20, 45);

    // Adopter Info (using placeholder)
    doc.setFont('helvetica', 'bold');
    doc.text('Billed To:', 20, 60);
    doc.setFont('helvetica', 'normal');
    doc.text('Jane Adopter', 20, 65);
    doc.text('jane.adopter@example.com', 20, 70);
    
    // Details Table
    doc.autoTable({
        startY: 85,
        head: [['Description', 'Amount']],
        body: [
            [`Adoption of ${crop.name}`, `₹${crop.adoptionRaised.toLocaleString()}`],
            [`Farmer Supported`, `(Farmer name placeholder)`],
            [`Estimated Harvest`, `${new Date(crop.estimatedHarvestDate).toLocaleDateString('en-IN')}`]
        ],
        theme: 'striped',
        headStyles: { fillColor: [115, 167, 104] }
    });

    // Total & Footer
    const finalY = (doc as any).lastAutoTable.finalY || 120;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Total Paid:', 140, finalY + 15);
    doc.text(`₹${crop.adoptionRaised.toLocaleString()}`, 190, finalY + 15, { align: 'right' });
    
    doc.setFontSize(10);
    doc.text("Thank you for your support! Your contribution makes a real difference.", 105, finalY + 30, { align: 'center' });


    doc.save(`adoption-invoice-${crop.id}.pdf`);
  };
  
  const handleClearAdoptions = () => {
    localStorage.removeItem('sponsoredCropIds');
    setSponsoredCrops([]);
    toast({
        title: "Cleared Adoptions",
        description: "Your list of adopted crops has been reset.",
    });
  }

  const handleRemoveFromCart = (cropId: string) => {
    const updatedCrops = cartCrops.filter(crop => crop.id !== cropId);
    setCartCrops(updatedCrops);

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
      router.push(`/adopt/${cartCrops[0].id}`);
    }
  };
  
  const cartTotal = cartCrops.reduce((sum, crop) => sum + crop.adoptionGoal, 0);


  return (
    <div className="flex-1 space-y-8 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Adopter Dashboard</h1>
        <Button variant="destructive" size="sm" onClick={handleClearAdoptions}>
          <Trash2 className="mr-2 h-4 w-4"/>
          Clear My Adoptions (for testing)
        </Button>
      </div>
      
       {connectionError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Connection Error</AlertTitle>
            <AlertDescription>
               Could not load dashboard data. This might be because:
                <ul className="list-disc pl-5 mt-2">
                    {connectionError.includes("permission-denied") && (
                         <li>
                          Your Firestore security rules are blocking access. Please update them in the{' '}
                          <a 
                            href="https://console.firebase.google.com/project/agriadopt-c711f/firestore/rules"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                          >
                            Firebase Console
                          </a>.
                        </li>
                    )}
                    {connectionError.includes("database not found") && (
                        <li>
                          A Firestore database has not been created. Please create one{' '}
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
                     {connectionError.includes("offline") && (
                        <li>
                        Your device is offline or has an unstable connection.
                        </li>
                    )}
                </ul>
                 <p className="mt-2 text-xs">Full error: {connectionError}</p>
            </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
         <Card className="rounded-xl shadow-md transition-all hover:shadow-xl hover:border-primary">
            <Link href="/nearby-crops">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Find Nearby Crops</CardTitle>
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">Search Crops</div>
                    <p className="text-xs text-muted-foreground">Discover and support crops in your area.</p>
                </CardContent>
            </Link>
        </Card>
      </div>
      
      {/* Adoption Cart */}
      <div id="cart" className="pt-4">
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="text-primary"/>
                    Your Adoption Cart
                </CardTitle>
                <CardDescription>Review the items you wish to adopt.</CardDescription>
            </CardHeader>
            <CardContent>
                {isCartLoading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader2 className="animate-spin h-8 w-8 text-primary"/>
                    </div>
                ) : cartCrops.length > 0 ? (
                    <div className="space-y-4">
                      {cartCrops.map(crop => (
                        <div key={crop.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Image src={crop.imageUrl} alt={crop.name} width={64} height={64} className="rounded-md object-cover h-16 w-16" data-ai-hint={`${crop.type} plant`} />
                                <div>
                                    <p className="font-semibold">{crop.name}</p>
                                    <p className="text-sm text-muted-foreground">₹{crop.adoptionGoal.toLocaleString()}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveFromCart(crop.id)}>
                                <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </div>
                      ))}
                    </div>
                ) : (
                    <div className="text-center py-10 border-2 border-dashed rounded-lg">
                         <p className="text-muted-foreground">Your cart is empty.</p>
                         <Button variant="link" asChild><Link href="/crops">Explore crops to adopt</Link></Button>
                    </div>
                )}
            </CardContent>
            {cartCrops.length > 0 && (
                <CardFooter className="flex-col items-stretch gap-4 bg-secondary/30">
                    <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span>₹{cartTotal.toLocaleString()}</span>
                    </div>
                     <Button size="lg" onClick={handleProceedToAdoption}>
                        Proceed to Adopt ({cartCrops.length} item{cartCrops.length > 1 ? 's' : ''})
                    </Button>
                </CardFooter>
            )}
        </Card>
      </div>


      <div className="pt-4">
        <Recommendations adoptedCrops={sponsoredCrops} />
      </div>

      <div className="grid grid-cols-1 gap-8 pt-4 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-8">
            <Card className="rounded-xl shadow-md transition-all hover:shadow-xl hover:border-primary">
                <Link href="/nearby-farms">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Find Nearby Farms</CardTitle>
                        <MapIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Search Farms</div>
                        <p className="text-xs text-muted-foreground">Explore a directory of all our partner farms.</p>
                    </CardContent>
                </Link>
            </Card>
            <Card className="flex flex-col rounded-xl shadow-md">
                <CardHeader>
                    <CardTitle>My Adopted Crops</CardTitle>
                    <CardDescription>An overview of the crops you are currently supporting.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-grow">
                    {isLoading ? <p>Loading your crops...</p> : sponsoredCrops && sponsoredCrops.length > 0 ? sponsoredCrops.map(crop => crop && (
                        <div key={crop.id} className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <Image src={crop.imageUrl} alt={crop.name} width={64} height={64} className="rounded-md object-cover w-16 h-16" data-ai-hint={`${crop.type} plant`}/>
                            <div>
                                <p className="font-semibold">{crop.name}</p>
                                <p className="text-sm text-muted-foreground">Adoption Goal Met!</p>
                            </div>
                          </div>
                           <Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(crop)}>
                              <Download className="mr-2 h-4 w-4" />
                              Invoice
                          </Button>
                        </div>
                    )) : !connectionError && (
                        <p className="text-sm text-muted-foreground">You haven't adopted any crops yet. Time to make a difference!</p>
                    )}
                     {connectionError && (
                        <p className="text-sm text-muted-foreground">Your adopted crops could not be loaded due to a connection error.</p>
                    )}
                </CardContent>
                <CardFooter className="flex-col items-start gap-4 pt-4 border-t">
                     <p className="text-sm text-muted-foreground">Want to support more farms?</p>
                     <Button asChild className="w-full">
                         <Link href="/crops">
                            <Search className="mr-2"/>
                            Explore All Crops
                         </Link>
                     </Button>
                </CardFooter>
            </Card>
        </div>
        <Card className="lg:col-span-2 rounded-xl shadow-md">
            <CardHeader>
                <CardTitle>Updates from Farmers</CardTitle>
                <CardDescription>Recent messages and progress reports from the field.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="flex gap-4">
                    <Star className="w-5 h-5 text-yellow-500 mt-1"/>
                    <div>
                        <p className="font-semibold text-sm">Impact Rating</p>
                        <p className="text-sm text-muted-foreground">Your support has a 4.9/5 community impact rating. Keep it up!</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <MessageSquare className="w-5 h-5 text-primary mt-1"/>
                    <div>
                        <p className="font-semibold text-sm">Lakshmi Patel</p>
                        <p className="text-sm text-muted-foreground">Just installed the new drip irrigation thanks to your support! The turmeric plants are looking healthier than ever. We expect a great harvest.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <MessageSquare className="w-5 h-5 text-primary mt-1"/>
                    <div>
                        <p className="font-semibold text-sm">Ananya Sharma</p>
                        <p className="text-sm text-muted-foreground">The cooperative has started planning the foundation for the new cold storage. Everyone is so excited. Thank you for believing in us.</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>

      <div className="pt-4">
        <ImpactReportForm />
      </div>

    </div>
  );
}
