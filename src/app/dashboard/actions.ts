'use server';

import { generateImpactReport, type GenerateImpactReportInput } from '@/ai/flows/generate-impact-report';
import { z } from 'zod';

const ImpactReportSchema = z.object({
  farmerName: z.string().min(1, 'Farmer name is required.'),
  cropType: z.string().min(1, 'Crop type is required.'),
  acreageSupported: z.coerce.number().positive('Acreage must be a positive number.'),
  estimatedYield: z.coerce.number().positive('Estimated yield must be a positive number.'),
  sponsorName: z.string().min(1, 'Sponsor name is required.'),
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
