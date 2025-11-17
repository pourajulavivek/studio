
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, CheckCircle, Hourglass, MapPin, Package, Loader2 } from "lucide-react";

type DeliveryStatus = 'Pending' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

const initialDeliveries = [
  { 
    id: 'ORD-001', 
    buyerName: 'Fresh Veggies Co.', 
    address: '123 Green Market, Pune', 
    items: ['Tomatoes (50kg)', 'Potatoes (100kg)'], 
    status: 'Pending' as DeliveryStatus 
  },
  { 
    id: 'ORD-002', 
    buyerName: 'Organic Foods Ltd.', 
    address: '456 Health Hub, Mumbai', 
    items: ['Organic Cotton (20kg)'], 
    status: 'Pending' as DeliveryStatus
  },
  { 
    id: 'ORD-003', 
    buyerName: 'Sunrise Hotel Group', 
    address: '789 Beach Rd, Goa', 
    items: ['Basmati Rice (200kg)', 'Onions (50kg)'], 
    status: 'Out for Delivery' as DeliveryStatus 
  },
    { 
    id: 'ORD-004', 
    buyerName: 'Community Kitchen', 
    address: '101 Charity Lane, Delhi', 
    items: ['Mixed Grains (150kg)'], 
    status: 'Delivered' as DeliveryStatus
  },
];

const getStatusVariant = (status: DeliveryStatus) => {
  switch (status) {
    case 'Delivered':
      return 'default';
    case 'Out for Delivery':
      return 'secondary';
    case 'Pending':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: DeliveryStatus) => {
    switch (status) {
        case 'Delivered':
            return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'Out for Delivery':
            return <Truck className="h-4 w-4 text-blue-500" />;
        case 'Pending':
            return <Hourglass className="h-4 w-4 text-orange-500" />;
        default:
            return <Package className="h-4 w-4 text-muted-foreground" />;
    }
}

function DeliveryDashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <div className="flex justify-center items-center h-96">
            <Loader2 className="animate-spin h-12 w-12 text-primary" />
        </div>
    </div>
  )
}

export default function DeliveryDashboardPage() {
    const [deliveries, setDeliveries] = useState(initialDeliveries);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast();
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const profileData = await getUserById(user.uid);
                if (profileData && profileData.role === 'deliveryPerson') {
                    setIsLoading(false);
                } else {
                    toast({ title: "Access Denied", description: "You are not authorized to view the delivery dashboard.", variant: "destructive" });
                    router.push('/dashboard');
                }
            } else {
                router.push('/login');
            }
        });

        return () => unsubscribe();
    }, [router, toast]);


    const handleUpdateStatus = (id: string, newStatus: DeliveryStatus) => {
        setDeliveries(deliveries.map(d => d.id === id ? { ...d, status: newStatus } : d));
    };

    if (isLoading) {
      return <DeliveryDashboardSkeleton />
    }

    const pendingCount = deliveries.filter(d => d.status === 'Pending').length;
    const completedCount = deliveries.filter(d => d.status === 'Delivered').length;

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Delivery Dashboard</h1>
        <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
          Manage your assigned deliveries and update their status.
        </p>
      </div>
      
       {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-12">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deliveries Today</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Deliveries</CardTitle>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Deliveries</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Deliveries Table */}
      <Card className="rounded-xl shadow-lg">
        <CardHeader>
          <CardTitle>Assigned Orders</CardTitle>
          <CardDescription>A list of your current delivery tasks.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead className="hidden md:table-cell">Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="font-medium">{delivery.id}</TableCell>
                  <TableCell>{delivery.buyerName}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground"/>
                        {delivery.address}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(delivery.status)} className="flex items-center gap-2 w-fit">
                       {getStatusIcon(delivery.status)} {delivery.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {delivery.status === 'Pending' && (
                        <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(delivery.id, 'Out for Delivery')}>
                            <Truck className="mr-1 h-4 w-4" /> Start Delivery
                        </Button>
                    )}
                    {delivery.status === 'Out for Delivery' && (
                        <Button size="sm" onClick={() => handleUpdateStatus(delivery.id, 'Delivered')}>
                            <CheckCircle className="mr-1 h-4 w-4" /> Mark Delivered
                        </Button>
                    )}
                     {delivery.status === 'Delivered' && (
                        <p className="text-sm text-green-600 font-semibold text-right">Completed</p>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {deliveries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No deliveries assigned.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

    