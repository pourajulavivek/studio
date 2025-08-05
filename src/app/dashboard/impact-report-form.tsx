'use client';

import { useFormStatus } from 'react-dom';
import { handleGenerateReport, type FormState } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const initialState: FormState = {
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Wand2 className="mr-2 h-4 w-4" />
          Generate Report
        </>
      )}
    </Button>
  );
}

function ReportFormSkeleton() {
  return (
     <div className="grid gap-8 md:grid-cols-2">
      <Card className="rounded-xl shadow-lg">
        <CardHeader>
          <CardTitle>
             <Skeleton className="h-7 w-48" />
          </CardTitle>
          <div className="text-sm text-muted-foreground pt-1.5">
            <Skeleton className="h-4 w-full mt-2" />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2 sm:col-span-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2 sm:col-span-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-20 w-full" />
            </div>
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-40" />
        </CardFooter>
      </Card>
      
      <Card className="rounded-xl shadow-lg">
          <CardHeader>
              <CardTitle><Skeleton className="h-7 w-48" /></CardTitle>
              <div className="text-sm text-muted-foreground pt-1.5"><Skeleton className="h-4 w-full" /></div>
          </CardHeader>
          <CardContent>
             <div className="flex items-center justify-center h-48 border-2 border-dashed rounded-lg bg-secondary/20">
                 <p className="text-muted-foreground">Waiting for generation...</p>
             </div>
          </CardContent>
      </Card>
    </div>
  )
}

export function ImpactReportForm() {
  const [isClient, setIsClient] = useState(false);
  const [state, formAction] = useActionState(handleGenerateReport, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (state.message && state.report) {
      toast({
        title: 'Success!',
        description: state.message,
      });
      formRef.current?.reset();
    } else if (state.message && state.issues) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  if (!isClient) {
    return <ReportFormSkeleton />;
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="rounded-xl shadow-lg">
        <form ref={formRef} action={formAction}>
          <CardHeader>
            <CardTitle>Generate Impact Report</CardTitle>
            <CardDescription>
              Fill in the details below to generate an AI-powered summary of your adoption's impact.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="farmerName">Farmer Name</Label>
              <Input id="farmerName" name="farmerName" type="text" defaultValue={state.fields?.farmerName ?? ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cropType">Crop Type</Label>
              <Input id="cropType" name="cropType" type="text" defaultValue={state.fields?.cropType ?? ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acreageSupported">Acreage Supported</Label>
              <Input id="acreageSupported" name="acreageSupported" type="number" step="0.1" defaultValue={state.fields?.acreageSupported ?? ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedYield">Estimated Yield (tons)</Label>
              <Input id="estimatedYield" name="estimatedYield" type="number" step="0.1" defaultValue={state.fields?.estimatedYield ?? ''} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="adopterName">Adopter Name</Label>
              <Input id="adopterName" name="adopterName" type="text" defaultValue={state.fields?.adopterName ?? ''} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="communityImpactDetails">Community Impact Details</Label>
              <Textarea id="communityImpactDetails" name="communityImpactDetails" placeholder="e.g., jobs created, families supported..." defaultValue={state.fields?.communityImpactDetails ?? ''} />
            </div>
            {state.issues && (
              <div className="sm:col-span-2 text-sm text-destructive">
                <ul>
                  {state.issues.map((issue) => (
                    <li key={issue}>- {issue}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
      
      <Card className="rounded-xl shadow-lg">
          <CardHeader>
              <CardTitle>Generated Report</CardTitle>
              <CardDescription>Your AI-generated report will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {state.report ? (
              <div className="prose prose-sm max-w-none rounded-lg border bg-secondary/30 p-4 text-foreground/90">
                <p style={{whiteSpace: 'pre-wrap'}}>{state.report}</p>
              </div>
            ) : (
                <div className="flex items-center justify-center h-48 border-2 border-dashed rounded-lg bg-secondary/20">
                    <p className="text-muted-foreground">Waiting for generation...</p>
                </div>
            )}
          </CardContent>
      </Card>
    </div>
  );
}
