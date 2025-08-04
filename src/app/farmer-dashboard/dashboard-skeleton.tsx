import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function FarmerDashboardSkeleton() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12 space-y-12">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <Skeleton className="h-10 w-80" />
          <Skeleton className="h-6 w-48 mt-2" />
        </div>
        <Skeleton className="h-11 w-40" />
      </div>

      {/* Your Crops Section */}
      <div>
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid gap-8 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="rounded-xl shadow-md">
              <CardHeader>
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-4 w-32 mt-1" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-5 w-10" />
                  </div>
                  <Skeleton className="h-2 w-full" />
                </div>
                <div className="border-t pt-4 space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-20 w-full" />
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                        <Skeleton className="h-10 w-full sm:w-44" />
                        <Skeleton className="h-10 w-full sm:w-32" />
                    </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      {/* Add New Crop Section */}
      <div>
        <Skeleton className="h-8 w-96 mb-6" />
        <Card className="rounded-xl shadow-lg p-4 sm:p-6">
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="md:col-span-2 space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-20 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="md:col-span-2 space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-48 w-full" />
                </div>
                <div className="md:col-span-2 text-right">
                    <Skeleton className="h-11 w-48" />
                </div>
            </div>
        </Card>
      </div>

    </div>
  );
}
