
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserCheck, XCircle, Trash2, ShieldCheck, Search, MailWarning, BarChartHorizontal } from "lucide-react";
import { getFarmers, getCrops, type User, type Crop } from "@/lib/data";
import Link from "next/link";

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

export default async function AdminPage() {
  const farmers: User[] = await getFarmers();
  const crops: Crop[] = await getCrops();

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


      {/* Farmer Registrations */}
      <Card className="rounded-xl shadow-lg">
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
      <Card className="rounded-xl shadow-lg">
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
      <Card className="rounded-xl shadow-lg">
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
