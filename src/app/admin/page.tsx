
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getFarmers, getCrops, type User, type Crop, getUserById, getAdoptions, type Adoption, updateAdoptionStatus } from "@/lib/data";
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserCheck, XCircle, Trash2, ShieldCheck, Search, MailWarning, BarChartHorizontal, Loader2, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { format } from 'date-fns';


// Mock data for new farmer applications
const pendingFarmers = [
  { id: '4', name: 'Chen Xiaoli', location: 'Yunnan, China', story: 'Wants to start a tea plantation using traditional methods.' },
  { id: '5', name: 'Kwame Addo', location: 'Ghana', story: 'Aims to expand his family\'s cocoa farm and adopt fair-trade practices.' },
];

// Mock data for disputes/queries
const queries = [
  { id: 1, user: 'Adopter_JaneDoe', subject: 'Harvest Delay Question', status: 'Pending' },
  { id: 2, user: 'Farmer_JohnK', subject: 'Payment not received', status: 'Pending' },
  { id: 3, user: 'Adopter_Bob', subject: 'Website Bug Report', status: 'Resolved' },
];

function AdminDashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12 space-y-12">
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="animate-spin h-12 w-12 text-primary" />
        </div>
    </div>
  )
}

export default function AdminPage() {
  const [farmers, setFarmers] = useState<User[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [pendingAdoptions, setPendingAdoptions] = useState<Adoption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchAdminData = async () => {
      try {
        const [farmersData, cropsData, adoptionsData] = await Promise.all([
          getFarmers(),
          getCrops(),
          getAdoptions('pending'),
        ]);
        setFarmers(farmersData);
        setCrops(cropsData);
        setPendingAdoptions(adoptionsData);
      } catch (error) {
        console.error("Failed to load admin data:", error);
        toast({ title: "Error", description: "Could not load administrator data.", variant: "destructive" });
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const profileData = await getUserById(user.uid);
          if (profileData && profileData.role === 'admin') {
            await fetchAdminData();
          } else {
            toast({ title: "Access Denied", description: "You must be an administrator to view this page.", variant: "destructive" });
            router.push('/dashboard');
          }
        } catch (error) {
           console.error("Auth check failed:", error);
           toast({ title: "Error", description: "Could not verify your admin status.", variant: "destructive" });
           router.push('/dashboard');
        }
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router, toast]);
  
  const handleAdoptionAction = async (adoptionId: string, action: 'approved' | 'denied') => {
    try {
      await updateAdoptionStatus(adoptionId, action);
      toast({
        title: `Adoption ${action}`,
        description: `The adoption has been successfully ${action}.`,
      });
      // Refresh the list of pending adoptions
      setPendingAdoptions(prev => prev.filter(a => a.id !== adoptionId));
    } catch (error) {
      console.error(`Failed to ${action} adoption:`, error);
      toast({ title: "Action Failed", description: `Could not ${action} the adoption.`, variant: "destructive" });
    }
  };

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12 space-y-12">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="text-center sm:text-left">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Admin Panel</h1>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
              Manage farmer registrations, monitor platform activity, and resolve user queries.
            </p>
        </div>
         <Button asChild>
          <Link href="/analytics">
            <BarChartHorizontal className="mr-2 h-4 w-4" />
            View Analytics
          </Link>
        </Button>
      </div>

       {/* Pending Adoptions */}
      <Card className="rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="text-primary"/>
            Pending Adoptions
          </CardTitle>
          <CardDescription>
            Review and approve new adoption requests from users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Adopter</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingAdoptions.map((adoption) => (
                <TableRow key={adoption.id}>
                  <TableCell className="font-medium">{adoption.adopterName}</TableCell>
                  <TableCell>{adoption.cropName}</TableCell>
                   <TableCell>₹{adoption.amount.toLocaleString()}</TableCell>
                   <TableCell>{format(new Date(adoption.createdAt.seconds * 1000), 'dd MMM yyyy')}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleAdoptionAction(adoption.id, 'approved')}>
                      <UserCheck className="mr-1 h-4 w-4 text-primary" />
                      Approve
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleAdoptionAction(adoption.id, 'denied')}>
                      <XCircle className="mr-1 h-4 w-4" />
                      Deny
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
               {pendingAdoptions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No pending adoptions to review.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>


      {/* Farmer Registrations */}
      <Card className="rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="text-primary"/>
            Pending Farmer Registrations
          </CardTitle>
          <CardDescription>
            Review and approve new farmers joining the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Farmer Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="hidden md:table-cell">Story Excerpt</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingFarmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell className="font-medium">{farmer.name}</TableCell>
                  <TableCell>{farmer.location}</TableCell>
                  <TableCell className="hidden md:table-cell max-w-sm truncate">{farmer.story}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="outline" size="sm">
                      <UserCheck className="mr-1 h-4 w-4 text-primary" />
                      Approve
                    </Button>
                    <Button variant="destructive" size="sm">
                      <XCircle className="mr-1 h-4 w-4" />
                      Deny
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
               {pendingFarmers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No pending farmer registrations.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Crop Post Monitoring */}
      <Card className="rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="text-primary"/>
            Monitor Crop Posts
          </CardTitle>
          <CardDescription>
            Review the latest crops listed for adoption on the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crop Name</TableHead>
                <TableHead>Farmer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crops.slice(0,3).map((crop) => {
                const farmer = farmers.find(f => f.uid === crop.farmerId);
                return (
                  <TableRow key={crop.id}>
                    <TableCell className="font-medium">{crop.name}</TableCell>
                    <TableCell>{farmer?.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{crop.type}</Badge>
                    </TableCell>
                    <TableCell>₹{crop.adoptionGoal.toLocaleString()}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm">
                        <Search className="mr-1 h-4 w-4"/>
                        Review
                      </Button>
                      <Button variant="destructive" size="sm">
                         <Trash2 className="mr-1 h-4 w-4"/>
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Handle Disputes/Queries */}
      <Card className="rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MailWarning className="text-accent"/>
            Handle Disputes & Queries
          </CardTitle>
          <CardDescription>
            Address issues and questions from users to ensure a smooth experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queries.map((query) => (
                <TableRow key={query.id}>
                  <TableCell className="font-medium">{query.user}</TableCell>
                  <TableCell>{query.subject}</TableCell>
                  <TableCell>
                    <Badge variant={query.status === 'Pending' ? 'destructive' : 'default'}>{query.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="default" size="sm" disabled={query.status === 'Resolved'}>
                      {query.status === 'Resolved' ? <ShieldCheck className="mr-1 h-4 w-4" /> : null}
                      {query.status === 'Resolved' ? 'Resolved' : 'Resolve'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
