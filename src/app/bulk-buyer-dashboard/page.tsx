
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById, type User, type Crop } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Hourglass, ShieldCheck, PlusCircle, Repeat, Truck, Star, FileText, BarChart3, Building, Download } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from './data-table';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import jsPDF from 'jspdf';
import 'jspdf-autotable';


const mockInvoices = [
    { id: 'INV-2024-001', date: '2024-07-15', total: 75000, status: 'Paid', items: [{name: 'Tomatoes', qty: 500, price: 150}] },
    { id: 'INV-2024-002', date: '2024-07-18', total: 32000, status: 'Pending', items: [{name: 'Organic Cotton', qty: 100, price: 320}] },
    { id: 'INV-2024-003', date: '2024-07-20', total: 150000, status: 'Paid', items: [{name: 'Basmati Rice', qty: 1000, price: 150}] },
    { id: 'INV-2024-004', date: '2024-07-22', total: 12000, status: 'Overdue', items: [{name: 'Potatoes', qty: 200, price: 60}] },
];

function DashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <Skeleton className="h-10 w-80 mb-2" />
        <Skeleton className="h-6 w-96 mb-12" />

        <div className="space-y-4">
            <Skeleton className="h-10 w-96" />
            <Skeleton className="h-[500px] w-full" />
        </div>
    </div>
  );
}

export default function BulkBuyerDashboardPage() {
    const [authUser, setAuthUser] = useState<AuthUser | null>(null);
    const [userProfile, setUserProfile] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setAuthUser(user);
                try {
                    const profileData = await getUserById(user.uid);
                    if (profileData && profileData.role === 'bulkBuyer') {
                        // Mock data for the new features
                        const mockProfile = {
                            ...profileData,
                            monthlyOrderStats: [
                                { month: "Jan", totalOrders: 12, totalVolume: 5000 },
                                { month: "Feb", totalOrders: 18, totalVolume: 7500 },
                                { month: "Mar", totalOrders: 15, totalVolume: 6200 },
                                { month: "Apr", totalOrders: 22, totalVolume: 9800 },
                                { month: "May", totalOrders: 20, totalVolume: 8800 },
                                { month: "Jun", totalOrders: 25, totalVolume: 11000 },
                            ],
                            preferredSuppliers: [
                                { id: '1', name: 'Sunrise Farms', location: 'Rift Valley, Kenya'},
                                { id: '2', name: 'Green Valley Organics', location: 'Pune, India'},
                            ]
                        };
                        setUserProfile(mockProfile);
                    } else {
                        router.push('/dashboard');
                    }
                } catch (error) {
                    console.error("Failed to load user data:", error);
                    router.push('/login');
                }
            } else {
                router.push('/login');
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    const handleDownloadInvoice = (invoice: typeof mockInvoices[0]) => {
        const doc = new jsPDF();

        // Add Header
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('AgriAdopt Invoice', 105, 20, { align: 'center' });
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(`Invoice ID: ${invoice.id}`, 20, 40);
        doc.text(`Date: ${invoice.date}`, 20, 45);

        // Buyer Info
        doc.setFont('helvetica', 'bold');
        doc.text('Bill To:', 20, 60);
        doc.setFont('helvetica', 'normal');
        doc.text(userProfile?.businessName || 'N/A', 20, 65);
        doc.text(userProfile?.email || 'N/A', 20, 70);

        // Product Summary
        doc.setFont('helvetica', 'bold');
        doc.text('Product Summary', 20, 90);
        const tableColumn = ["Product", "Quantity (kg)", "Price/kg", "Total"];
        const tableRows: any[][] = [];

        invoice.items.forEach(item => {
            const itemData = [
                item.name,
                item.qty,
                `₹${item.price.toFixed(2)}`,
                `₹${(item.qty * item.price).toFixed(2)}`
            ];
            tableRows.push(itemData);
        });

        doc.autoTable({
            startY: 95,
            head: [tableColumn],
            body: tableRows,
            theme: 'striped',
            headStyles: { fillColor: [115, 167, 104] }
        });

        // Totals
        const finalY = (doc as any).lastAutoTable.finalY || 120;
        const subtotal = invoice.total / 1.18;
        const gst = invoice.total - subtotal;
        
        doc.setFontSize(12);
        doc.text(`Subtotal:`, 140, finalY + 10);
        doc.text(`₹${subtotal.toFixed(2)}`, 190, finalY + 10, { align: 'right' });
        doc.text(`GST (18%):`, 140, finalY + 17);
        doc.text(`₹${gst.toFixed(2)}`, 190, finalY + 17, { align: 'right' });
        
        doc.setFont('helvetica', 'bold');
        doc.text(`Total:`, 140, finalY + 24);
        doc.text(`₹${invoice.total.toFixed(2)}`, 190, finalY + 24, { align: 'right' });

        doc.save(`invoice-${invoice.id}.pdf`);
    };

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    if (!userProfile) {
        return null;
    }

    if (!userProfile.isVerified) {
         return (
            <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
                 <Alert>
                    <Hourglass className="h-4 w-4" />
                    <AlertTitle>Verification Pending</AlertTitle>
                    <AlertDescription>
                        Your account is currently under review. Our team will verify your business details shortly. You will receive an email notification once the process is complete. You can browse crops, but purchasing is disabled until verification.
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <div className="hidden flex-col md:flex">
             <div className="flex-1 space-y-4 p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Bulk Buyer Dashboard</h1>
                    <p className="text-lg text-muted-foreground">Welcome, {userProfile.businessName}!</p>
                </div>
                
                 <Tabs defaultValue="dashboard" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                        <TabsTrigger value="browse">Browse Produce</TabsTrigger>
                        <TabsTrigger value="orders">Recurring Orders</TabsTrigger>
                        <TabsTrigger value="invoices">Invoices</TabsTrigger>
                    </TabsList>

                    {/* Main Dashboard Content */}
                    <TabsContent value="dashboard" className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Spend (YTD)</CardTitle>
                                    <Truck className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">₹1,250,000</div>
                                    <p className="text-xs text-muted-foreground">+15% from last year</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active Recurring Orders</CardTitle>
                                    <Repeat className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">+5</div>
                                     <p className="text-xs text-muted-foreground">2 weekly, 3 monthly</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Preferred Suppliers</CardTitle>
                                    <Star className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{userProfile.preferredSuppliers?.length || 0}</div>
                                    <p className="text-xs text-muted-foreground">Manage your trusted farmers</p>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">3</div>
                                     <p className="text-xs text-muted-foreground">Totaling ₹75,000</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <Card className="col-span-4">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><BarChart3/> Monthly Order Volume</CardTitle>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <ResponsiveContainer width="100%" height={350}>
                                        <BarChart data={userProfile.monthlyOrderStats}>
                                            <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}kg`} />
                                            <Bar dataKey="totalVolume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                            <Card className="col-span-3">
                                <CardHeader>
                                     <CardTitle className="flex items-center gap-2"><Building/> Preferred Suppliers</CardTitle>
                                    <CardDescription>Your go-to list of trusted farm partners.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {userProfile.preferredSuppliers?.map(supplier => (
                                            <div key={supplier.id} className="flex items-center">
                                                <Star className="h-5 w-5 text-yellow-400 mr-4"/>
                                                <div className="ml-4 space-y-1">
                                                    <p className="text-sm font-medium leading-none">{supplier.name}</p>
                                                    <p className="text-sm text-muted-foreground">{supplier.location}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                    
                    {/* Browse Produce Content */}
                    <TabsContent value="browse">
                        <DataTable />
                    </TabsContent>
                    
                    {/* Recurring Orders Content */}
                    <TabsContent value="orders" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Recurring Order Templates</h2>
                                <p className="text-muted-foreground">
                                Manage your saved order templates for quick and easy procurement.
                                </p>
                            </div>
                            <Button asChild>
                                <Link href="/bulk-buyer-dashboard/create-template">
                                    <PlusCircle className="mr-2 h-4 w-4"/> Create New Template
                                </Link>
                            </Button>
                        </div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Saved Templates</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {/* Placeholder for template list */}
                                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                    <p className="text-muted-foreground">Your saved recurring order templates will appear here.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                     {/* Invoices Content */}
                    <TabsContent value="invoices" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Your Invoices</h2>
                                <p className="text-muted-foreground">
                                Review and download your past and pending invoices.
                                </p>
                            </div>
                        </div>
                        <Card>
                            <CardContent className="mt-6">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Invoice ID</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mockInvoices.map((invoice) => (
                                            <TableRow key={invoice.id}>
                                                <TableCell className="font-medium">{invoice.id}</TableCell>
                                                <TableCell>{invoice.date}</TableCell>
                                                <TableCell>₹{invoice.total.toLocaleString()}</TableCell>
                                                <TableCell>
                                                    <Badge 
                                                        variant={invoice.status === 'Paid' ? 'default' : invoice.status === 'Pending' ? 'secondary' : 'destructive'}
                                                        className={invoice.status === 'Paid' ? 'bg-green-600 text-white' : ''}
                                                    >
                                                        {invoice.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(invoice)}>
                                                        <Download className="mr-2 h-4 w-4" />
                                                        Download PDF
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
