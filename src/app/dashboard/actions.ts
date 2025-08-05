'use server';

import { generateImpactReport, type GenerateImpactReportInput } from '@/ai/flows/generate-impact-report';
import { recommendCrops } from '@/ai/flows/recommend-crops-flow';
import { getCrops, getCropById, type Crop } from '@/lib/data';
import { z } from 'zod';

const ImpactReportSchema = z.object({
  farmerName: z.string().min(1, 'Farmer name is required.'),
  cropType: z.string().min(1, 'Crop type is required.'),
  acreageSupported: z.coerce.number().positive('Acreage must be a positive number.'),
  estimatedYield: z.coerce.number().positive('Estimated yield must be a positive number.'),
  adopterName: z.string().min(1, 'Adopter name is required.'),
  communityImpactDetails: z.string().min(1, 'Community impact details are required.'),
});

export type FormState = {
  message: string;
  report?: string;
  fields?: Record<string, string>;
  issues?: string[];
};

export async function handleGenerateReport(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const data = Object.fromEntries(formData);
  const parsed = ImpactReportSchema.safeParse(data);

  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const key of Object.keys(data)) {
        fields[key] = data[key].toString();
    }
    return {
      message: 'Invalid form data.',
      fields,
      issues: parsed.error.issues.map((issue) => issue.message),
    };
  }

  try {
    const input: GenerateImpactReportInput = parsed.data;
    const result = await generateImpactReport(input);
    return {
        message: 'Report generated successfully.',
        report: result.report,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      message: `Error generating report: ${error}`,
    };
  }
}

// Action for getting recommendations
export async function getRecommendedCrops(adoptedCrops: Crop[]): Promise<{ recommendedCrops: Crop[], reasoning: string, error?: string }> {
  try {
    const allCrops = await getCrops();

    const result = await recommendCrops({ adoptedCrops, allCrops });
    
    if (result.recommendedCropIds.length === 0) {
      return { recommendedCrops: [], reasoning: result.reasoning };
    }

    const recommendedCropsPromises = result.recommendedCropIds.map(id => getCropById(id));
    const recommendedCropsResults = await Promise.all(recommendedCropsPromises);
    const recommendedCrops = recommendedCropsResults.filter((c): c is Crop => c !== null);

    return {
      recommendedCrops,
      reasoning: result.reasoning,
    };

  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred while getting recommendations.';
    console.error(error);
    return {
      recommendedCrops: [],
      reasoning: '',
      error,
    };
  }
}
