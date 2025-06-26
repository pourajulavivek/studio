// src/ai/flows/generate-impact-report.ts
'use server';

/**
 * @fileOverview Generates AI-powered impact reports for adopters based on farmer data.
 *
 * - generateImpactReport - A function that generates impact reports.
 * - GenerateImpactReportInput - The input type for the generateImpactReport function.
 * - GenerateImpactReportOutput - The return type for the generateImpactReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImpactReportInputSchema = z.object({
  farmerName: z.string().describe('The name of the farmer.'),
  cropType: z.string().describe('The type of crop being grown.'),
  acreageSupported: z.number().describe('The acreage of land supported by the adopter.'),
  estimatedYield: z.number().describe('The estimated yield of the crop (e.g., in tons).'),
  adopterName: z.string().describe('The name of the adopter.'),
  communityImpactDetails: z.string().describe('Details of the impact on the local community (e.g., jobs created, families supported).'),
});
export type GenerateImpactReportInput = z.infer<typeof GenerateImpactReportInputSchema>;

const GenerateImpactReportOutputSchema = z.object({
  report: z.string().describe('A detailed report summarizing the impact of the adoption.'),
});
export type GenerateImpactReportOutput = z.infer<typeof GenerateImpactReportOutputSchema>;

export async function generateImpactReport(input: GenerateImpactReportInput): Promise<GenerateImpactReportOutput> {
  return generateImpactReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImpactReportPrompt',
  input: {schema: GenerateImpactReportInputSchema},
  output: {schema: GenerateImpactReportOutputSchema},
  prompt: `You are an AI assistant that generates impact reports for adopters who support rural farmers through a crop adoption model.

  Based on the following information, create a comprehensive and engaging report that highlights the impact of the adopter's contributions. The report should be detailed, easy to understand, and suitable for sharing with stakeholders.

  Farmer Name: {{{farmerName}}}
  Crop Type: {{{cropType}}}
  Acreage Supported: {{{acreageSupported}}}
  Estimated Yield: {{{estimatedYield}}}
  Adopter Name: {{{adopterName}}}
  Community Impact Details: {{{communityImpactDetails}}}

  The report should include:
  - A summary of the adopter's contribution and its direct impact on the farmer's productivity.
  - An analysis of the community impact, including the number of jobs created and families supported.
  - Key metrics that demonstrate the success of the crop adoption model.
  - A concluding statement that reinforces the value of the adoption and its positive effects.
`,
});

const generateImpactReportFlow = ai.defineFlow(
  {
    name: 'generateImpactReportFlow',
    inputSchema: GenerateImpactReportInputSchema,
    outputSchema: GenerateImpactReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
