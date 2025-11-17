

'use client'; 

import { useState, useEffect, type FormEvent, type ChangeEvent, useRef, useContext } from 'react';
import { getUserById, getCropsByFarmer, addCrop, addUpdate, type Crop, type User } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Users, DollarSign, PlusCircle, UploadCloud, Image as ImageIcon, Loader2, Wand2, Paperclip, X } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { FarmerDashboardSkeleton } from './dashboard-skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth, storage } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { handleSuggestPrice } from './ai-actions';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { LanguageContext, translations } from '@/context/language-context';


type UpdateState = {
  [cropId: string]: {
    text: string;
    file: File | null;
  };
};

export default function FarmerDashboardPage() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [farmer, setFarmer] = useState<User | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPostingUpdate, setIsPostingUpdate] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { language } = useContext(LanguageContext);
  const t = translations[language];


  // State for AI Price Suggestion
  const [cropNameToSuggest, setCropNameToSuggest] = useState('');
  const [quantityToSuggest, setQuantityToSuggest] = useState('');
  const [isSuggestingPrice, setIsSuggestingPrice] = useState(false);
  const [suggestedPrice, setSuggestedPrice] = useState<number | null>(null);

  // State for updates
  const [updateState, setUpdateState] = useState<UpdateState>({});
  const fileInputRefs = useRef<{[cropId: string]: HTMLInputElement}>({});
  const newCropFormRef = useRef<HTMLFormElement>(null);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthUser(user);
        try {
          const userData = await getUserById(user.uid);
          // A user is a "farmer" if they have a user profile AND their role is 'farmer'
          if (userData && userData.role === 'farmer') {
            setFarmer(userData);
            const cropsData = await getCropsByFarmer(user.uid);
            setCrops(cropsData);
            
            // Initialize update state for each crop
            const initialUpdateState: UpdateState = {};
            cropsData.forEach(crop => {
              initialUpdateState[crop.id] = { text: '', file: null };
            });
            setUpdateState(initialUpdateState);

          } else {
            // If they are logged in but not a farmer, redirect them
            toast({ title: 'Access Denied', description: 'You are not registered as a farmer.', variant: 'destructive'});
            router.push('/dashboard');
            return;
          }
        } catch (error) {
          console.error("Failed to load farmer data:", error);
          toast({
            title: "Error",
            description: "Could not load your dashboard data.",
            variant: "destructive"
          });
        } finally {
          setIsLoading(false);
        }
      } else {
        // No user is signed in, redirect to login.
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router, toast]);

  const handleUpdateTextChange = (cropId: string, text: string) => {
    setUpdateState(prev => ({
      ...prev,
      [cropId]: { ...prev[cropId], text },
    }));
  };

  const handleFileChange = (cropId: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUpdateState(prev => ({
        ...prev,
        [cropId]: { ...prev[cropId], file },
      }));
    }
  };
  
  const handleRemoveFile = (cropId: string) => {
      setUpdateState(prev => ({
        ...prev,
        [cropId]: { ...prev[cropId], file: null },
      }));
       if (fileInputRefs.current[cropId]) {
        fileInputRefs.current[cropId].value = '';
      }
  };
  
  const handlePostUpdate = async (cropId: string) => {
    const updateData = updateState[cropId];
    if (!authUser || !updateData || (!updateData.text && !updateData.file)) {
      toast({ title: 'Nothing to post', description: 'Please write a message or attach a file.', variant: 'destructive'});
      return;
    }

    setIsPostingUpdate(cropId);
    let imageUrl: string | undefined = undefined;

    try {
      // 1. Upload image if it exists
      if (updateData.file) {
        const file = updateData.file;
        const filePath = `updates/${cropId}/${Date.now()}-${file.name}`;
        const storageRef = ref(storage, filePath);
        
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
      }

      // 2. Save update to Firestore
      await addUpdate({
        cropId: cropId,
        farmerId: authUser.uid,
        text: updateData.text,
        imageUrl: imageUrl,
        createdAt: new Date(), // This will be overwritten by server timestamp in `addUpdate`
      });

      // 3. Reset form and show success
      setUpdateState(prev => ({
        ...prev,
        [cropId]: { text: '', file: null },
      }));
       if (fileInputRefs.current[cropId]) {
          fileInputRefs.current[cropId].value = '';
        }
      
      toast({
        title: 'Update Posted!',
        description: 'Your supporters have been notified of your progress.',
      });

    } catch (error) {
      console.error("Failed to post update:", error);
      toast({
        title: 'Update Failed',
        description: 'Could not post your update. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsPostingUpdate(null);
    }
  };


  const handleAddNewCrop = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authUser || !farmer) {
        toast({ title: 'Not Authenticated', description: 'You must be logged in as a farmer to add a crop.', variant: 'destructive' });
        return;
    }
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const imageFile = formData.get('cropImage') as File;
    let imageUrl = 'https://placehold.co/600x400.png'; // Default placeholder

    try {
      // Step 1: Upload image if one is provided
      if (imageFile && imageFile.size > 0) {
        const filePath = `crops/${authUser.uid}-${Date.now()}-${imageFile.name}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }

      // Step 2: Prepare crop data for Firestore
      const cropData: Omit<Crop, 'id'> = {
          name: formData.get('cropName') as string,
          type: (formData.get('cropType') as string || 'Vegetable') as Crop['type'],
          region: farmer.location || 'Unknown', // Use farmer's location as region
          farmerId: authUser.uid,
          imageUrl: imageUrl, // Use uploaded image URL or placeholder
          description: formData.get('description') as string,
          adoptionGoal: Number(formData.get('adoptionGoal')),
          adoptionRaised: 0,
          estimatedHarvestDate: formData.get('harvestDate') as string,
          isOrganic: formData.get('isOrganic') === 'on',
      };

      // Step 3: Add crop data to Firestore
      const newCrop = await addCrop(cropData);
      
      // Step 4: Update UI and state
      setCrops(prevCrops => [newCrop, ...prevCrops]);
      toast({
          title: 'Crop Listed!',
          description: `${newCrop.name} is now available for adoption.`,
      });
      newCropFormRef.current?.reset();
      setSuggestedPrice(null);
      setCropNameToSuggest('');
      setQuantityToSuggest('');

    } catch (error) {
         toast({
            title: 'Error',
            description: 'Could not list your crop. Please try again.',
            variant: 'destructive',
        });
        console.error("Error adding new crop:", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  const onSuggestPrice = async () => {
    if (!farmer?.location) {
        toast({ title: 'Missing Location', description: 'Your location is missing from your profile. The AI needs this to suggest a price.', variant: 'destructive' });
        return;
    }
    if (!cropNameToSuggest || !quantityToSuggest) {
        toast({ title: 'Missing Information', description: 'Please enter a Crop Name and Quantity before suggesting a price.', variant: 'destructive' });
        return;
    }
    
    setIsSuggestingPrice(true);
    setSuggestedPrice(null);

    const result = await handleSuggestPrice(cropNameToSuggest, quantityToSuggest, farmer.location);

    if (result.error) {
        toast({ title: 'Suggestion Error', description: result.message, variant: 'destructive' });
    } else {
        setSuggestedPrice(result.suggestedPrice ?? null);
        toast({ title: 'Price Suggested!', description: 'The AI has suggested a price for your crop.' });
    }

    setIsSuggestingPrice(false);
  };

  if (isLoading) {
    return <FarmerDashboardSkeleton />;
  }

  if (!farmer) {
    // This state is hit if the user is not found, or is not a farmer.
    // The useEffect hook handles redirection, so we can show a simple message or loader here.
    return (
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <p>Loading farmer details or redirecting...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12 space-y-12">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">{t.farmerDashboardTitle}</h1>
          <p className="text-lg text-muted-foreground">{t.welcomeBack}, {farmer.name}!</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-5 w-5" />
          {t.addNewCrop}
        </Button>
      </div>

      {/* Your Crops Section */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">{t.yourActiveCrops}</h2>
        {crops.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {crops.map((crop) => {
              const progress = (crop.adoptionGoal > 0) ? (crop.adoptionRaised / crop.adoptionGoal) * 100 : 0;
              const adopters = Math.floor(crop.adoptionRaised / 2000); // Dummy calculation for adopters
              const currentUpdateState = updateState[crop.id] || { text: '', file: null };
              const isPosting = isPostingUpdate === crop.id;
              const canPost = (currentUpdateState.text.trim() !== '' || currentUpdateState.file !== null) && !isPosting;

              return (
                <Card key={crop.id} className="rounded-xl shadow-md transition-all hover:shadow-xl hover:-translate-y-1">
                  <CardHeader>
                    <CardTitle>{crop.name}</CardTitle>
                    <CardDescription>Listed on AgriAdopt</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-semibold">{adopters} {t.adopters}</p>
                          <p className="text-muted-foreground">Estimated supporters</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-semibold">₹{crop.adoptionRaised.toLocaleString()}</p>
                          <p className="text-muted-foreground">{t.fundsRaised}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold text-primary">{t.fundingProgress}</span>
                        <span>{progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                    <Separator />
                    <div>
                      <Label htmlFor={`update-${crop.id}`} className="font-semibold">{t.postAnUpdate}</Label>
                       <Textarea 
                        id={`update-${crop.id}`} 
                        placeholder={t.postUpdatePlaceholder.replace('{cropName}', crop.name)} 
                        className="mt-2"
                        value={currentUpdateState.text}
                        onChange={(e) => handleUpdateTextChange(crop.id, e.target.value)}
                        disabled={isPosting}
                      />
                       <input 
                        type="file" 
                        id={`file-${crop.id}`}
                        ref={el => { if (el) fileInputRefs.current[crop.id] = el; }}
                        onChange={(e) => handleFileChange(crop.id, e)}
                        className="hidden" 
                        accept="image/*"
                        disabled={isPosting}
                      />
                      {currentUpdateState.file && (
                        <div className="mt-2 flex items-center justify-between rounded-md border bg-secondary p-2 text-sm">
                          <div className="flex items-center gap-2 truncate">
                            <Paperclip className="h-4 w-4" />
                            <span className="truncate">{currentUpdateState.file.name}</span>
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveFile(crop.id)} disabled={isPosting}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      <div className="mt-2 flex flex-col sm:flex-row gap-4 justify-between items-center">
                          <Button 
                            variant="outline" 
                            className="w-full sm:w-auto"
                            onClick={() => fileInputRefs.current[crop.id]?.click()}
                            disabled={isPosting}
                          >
                              <UploadCloud className="mr-2 h-4 w-4"/> {t.attachPhoto}
                          </Button>
                          <Button className="w-full sm:w-auto" disabled={!canPost} onClick={() => handlePostUpdate(crop.id)}>
                            {isPosting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                            {isPosting ? t.posting : t.postUpdate}
                          </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="rounded-xl shadow-md text-center py-12 transition-all hover:shadow-xl hover:-translate-y-1">
              <CardContent>
                  <h3 className="text-xl font-semibold">{t.noActiveCrops}</h3>
                  <p className="text-muted-foreground mt-2">{t.noActiveCropsDesc}</p>
              </CardContent>
          </Card>
        )}
      </div>
      
      {/* Add New Crop Section */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">{t.uploadNewCropTitle}</h2>
        <Card className="rounded-xl shadow-lg p-4 sm:p-6 transition-all hover:shadow-xl">
            <form ref={newCropFormRef} onSubmit={handleAddNewCrop} className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="cropName">{t.cropNameLabel}</Label>
                    <Input id="cropName" name="cropName" placeholder="e.g., Organic Cotton" required disabled={isSubmitting} value={cropNameToSuggest} onChange={(e) => setCropNameToSuggest(e.target.value)}/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="cropType">{t.cropTypeLabel}</Label>
                    <Select name="cropType" required disabled={isSubmitting}>
                        <SelectTrigger id="cropType">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Vegetable">Vegetable</SelectItem>
                            <SelectItem value="Fruit">Fruit</SelectItem>
                            <SelectItem value="Grain">Grain</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="cropVariety">{t.cropVarietyLabel}</Label>
                     <Select name="cropVariety" disabled={isSubmitting}>
                        <SelectTrigger id="cropVariety">
                            <SelectValue placeholder="Select variety" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="local">Local</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="quantity">{t.quantityLabel}</Label>
                    <Input id="quantity" name="quantity" type="text" placeholder="e.g., 500 kg" disabled={isSubmitting} value={quantityToSuggest} onChange={(e) => setQuantityToSuggest(e.target.value)}/>
                </div>
                <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="description">{t.descriptionLabel}</Label>
                    <Textarea id="description" name="description" placeholder="Tell sponsors about this crop..." required disabled={isSubmitting}/>
                </div>
                
                {/* Adoption Goal */}
                 <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-1">
                        <Label htmlFor="suggestedPrice">{t.aiPriceSuggestion}</Label>
                        <div className="relative">
                            <Input id="suggestedPrice" name="suggestedPrice" type="number" placeholder="Click 'Suggest'" readOnly value={suggestedPrice ?? ''}/>
                             {isSuggestingPrice && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-muted-foreground"/>}
                        </div>
                    </div>
                    <div className="md:col-span-1">
                        <Button type="button" variant="outline" className="w-full" onClick={onSuggestPrice} disabled={isSubmitting || isSuggestingPrice || !cropNameToSuggest || !quantityToSuggest}>
                            <Wand2 className="mr-2 h-4 w-4"/>
                            {t.suggestPrice}
                        </Button>
                    </div>
                    <div className="md:col-span-1">
                        <Label htmlFor="adoptionGoal">{t.yourAdoptionGoal}</Label>
                        <Input id="adoptionGoal" name="adoptionGoal" type="number" placeholder="e.g., 50000" required disabled={isSubmitting}/>
                    </div>
                </div>

                {/* Bulk Pricing Tiers */}
                <div className="md:col-span-2 space-y-4">
                    <Separator />
                    <div>
                        <Label className="text-base font-semibold">Bulk Pricing Tiers</Label>
                        <p className="text-sm text-muted-foreground">Offer different prices for larger quantities. This is optional.</p>
                    </div>
                    {/* Placeholder for dynamic pricing tier inputs */}
                    <div className="p-4 border-2 border-dashed rounded-lg text-center text-muted-foreground">
                        <p>Bulk pricing tier input fields will be added here.</p>
                        <p className="text-xs">(e.g., Min Qty, Max Qty, Price/kg)</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="harvestDate">{t.estHarvestDate}</Label>
                    <Input id="harvestDate" name="harvestDate" type="date" required disabled={isSubmitting}/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="readyForSale" name="readyForSale" disabled={isSubmitting}/>
                    <Label htmlFor="readyForSale" className="font-normal">
                      {t.readyForSale}
                    </Label>
                  </div>
                   <div className="flex items-center space-x-2">
                    <Checkbox id="isOrganic" name="isOrganic" disabled={isSubmitting}/>
                    <Label htmlFor="isOrganic" className="font-normal">
                      {t.isOrganic}
                    </Label>
                  </div>
                </div>
                <div className="md:col-span-2 space-y-2">
                    <Label>{t.cropImage}</Label>
                    <div className="flex items-center justify-center w-full">
                        <Label
                            htmlFor="dropzone-file"
                            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary/20 hover:bg-secondary/30"
                        >
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <ImageIcon className="w-8 h-8 mb-4 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-muted-foreground">PNG, JPG or GIF (MAX. 800x400px)</p>
                            </div>
                            <Input id="dropzone-file" name="cropImage" type="file" className="hidden" disabled={isSubmitting}/>
                        </Label>
                    </div> 
                </div>
                <div className="md:col-span-2 text-right">
                    <Button type="submit" size="lg" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...</>
                        ) : (
                            <><PlusCircle className="mr-2"/> {t.listCropButton}</>
                        )}
                    </Button>
                </div>
            </form>
        </Card>
      </div>

    </div>
  );
}
