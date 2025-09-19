
'use client';

import {
  Activity,
  ArrowUpRight,
  CircleUser,
  CreditCard,
  DollarSign,
  Menu,
  Package2,
  Search,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { BackButton } from '@/components/back-button';

const monthlyAdoptions = [
  { month: 'Jan', adoptions: 186 },
  { month: 'Feb', adoptions: 305 },
  { month: 'Mar', adoptions: 237 },
  { month: 'Apr', adoptions: 73 },
  { month: 'May', adoptions: 209 },
  { month: 'Jun', adoptions: 214 },
];

const chartConfig: ChartConfig = {
  adoptions: {
    label: 'Adoptions',
    color: 'hsl(var(--primary))',
  },
};

const cropCategoryData = [
  { name: 'Grains', value: 45, fill: 'hsl(var(--chart-1))' },
  { name: 'Vegetables', value: 78, fill: 'hsl(var(--chart-2))' },
  { name: 'Fruits', value: 30, fill: 'hsl(var(--chart-3))' },
  { name: 'Cotton', value: 52, fill: 'hsl(var(--chart-4))' },
  { name: 'Other', value: 20, fill: 'hsl(var(--chart-5))' },
];

const categoryChartConfig: ChartConfig = {
  value: {
    label: 'Adoptions',
  },
  Grains: {
    label: 'Grains',
    color: 'hsl(var(--chart-1))',
  },
  Vegetables: {
    label: 'Vegetables',
    color: 'hsl(var(--chart-2))',
  },
  Fruits: {
    label: 'Fruits',
    color: 'hsl(var(--chart-3))',
  },
  Cotton: {
    label: 'Cotton',
    color: 'hsl(var(--chart-4))',
  },
  Other: {
    label: 'Other',
    color: 'hsl(var(--chart-5))',
  },
};

const recentActivities = [
  {
    consumer: 'Liam Johnson',
    crop: 'Organic Tomatoes',
    farmer: 'Asha Kumari',
    date: '2023-06-23',
    status: 'Completed',
  },
  {
    consumer: 'Olivia Smith',
    crop: 'Basmati Rice',
    farmer: 'Rajesh Patel',
    date: '2023-06-24',
    status: 'Completed',
  },
  {
    consumer: 'Noah Williams',
    crop: 'Cotton',
    farmer: 'Priya Singh',
    date: '2023-06-25',
    status: 'Processing',
  },
  {
    consumer: 'Emma Brown',
    crop: 'Mangoes',
    farmer: 'Sunita Devi',
    date: '2023-06-26',
    status: 'Completed',
  },
  {
    consumer: 'James Jones',
    crop: 'Wheat',
    farmer: 'Vikram Reddy',
    date: '2023-06-27',
    status: 'Pending',
  },
];

export default function AnalyticsDashboard() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center">
            <BackButton />
            <div className="ml-4 flex-1">
                <h1 className="text-3xl font-bold tracking-tight text-primary">
                    Analytics Dashboard
                </h1>
            </div>
          <div className="flex items-center gap-2">
            <Select>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select a date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Revenue Generated
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹45,231.89</div>
              <p className="text-xs text-muted-foreground">
                +20.1% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Adoptions
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+2350</div>
              <p className="text-xs text-muted-foreground">
                +180.1% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Farmers</CardTitle>
              <Package2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+573</div>
              <p className="text-xs text-muted-foreground">
                +19% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Consumers</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12,234</div>
              <p className="text-xs text-muted-foreground">
                +32 since last hour
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Adoptions per Month</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <ChartContainer config={chartConfig}>
                <BarChart accessibilityLayer data={monthlyAdoptions}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <YAxis />
                  <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar
                    dataKey="adoptions"
                    fill="var(--color-adoptions)"
                    radius={4}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Crop Adoption by Category</CardTitle>
              <CardDescription>
                Showing the distribution of adoptions across different crop categories.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
              <ChartContainer
                config={categoryChartConfig}
                className="mx-auto aspect-square max-h-[300px]"
              >
                <PieChart>
                  <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={cropCategoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    strokeWidth={5}
                  >
                    {cropCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                A list of the most recent adoptions on the platform.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Consumer</TableHead>
                    <TableHead>Crop Adopted</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Farmer Name
                    </TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentActivities.map((activity, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div className="font-medium">{activity.consumer}</div>
                      </TableCell>
                      <TableCell>{activity.crop}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {activity.farmer}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {activity.date}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            activity.status === 'Completed'
                              ? 'default'
                              : activity.status === 'Processing'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {activity.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
