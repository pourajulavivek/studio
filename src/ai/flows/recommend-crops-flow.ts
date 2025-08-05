'use server';

/**
 * @fileOverview Recommends crops to an adopter based on their history and available crops.
 *
 * - recommendCrops - A function that handles the crop recommendation process.
 * - RecommendCropsInput - The input type for the recommendCrops function.
 * - RecommendCropsOutput - The return type for the recommendCrops function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { Crop } from '@/lib/data';

// Using z.any() for crop objects as we are just passing them through.
// A more robust solution might define a Zod schema for the Crop type.
const RecommendCropsInputSchema = z.object({
  adoptedCrops: z.array(z.any()).describe("The list of crops the user has already adopted."),
  allCrops: z.array(z.any()).describe("The list of all available crops to recommend from."),
});
export type RecommendCropsInput = z.infer<typeof RecommendCropsInputSchema>;

const RecommendCropsOutputSchema = z.object({
  recommendedCropIds: z.array(z.string()).describe("An array of crop IDs that are recommended for the user."),
  reasoning: z.string().describe("A short explanation for why these crops were recommended."),
});
export type RecommendCropsOutput = z.infer<typeof RecommendCropsOutputSchema>;


export async function recommendCrops(input: { adoptedCrops: Crop[], allCrops: Crop[] }): Promise<RecommendCropsOutput> {
  const allCropsExcludingAdopted = input.allCrops.filter(
    (crop) => !input.adoptedCrops.some((adopted) => adopted.id === crop.id)
  );
  
  const flowInput: RecommendCropsInput = {
    adoptedCrops: input.adoptedCrops,
    allCrops: allCropsExcludingAdopted,
  }

  return recommendCropsFlow(flowInput);
}

const prompt = ai.definePrompt({
  name: 'recommendCropsPrompt',
  input: { schema: RecommendCropsInputSchema },
  output: { schema: RecommendCropsOutputSchema },
  prompt: `You are an expert recommendation engine for an agricultural adoption platform. Your goal is to provide personalized crop recommendations to users based on their past adoption history.

Analyze the user's adopted crops and suggest a few (2-3) other crops from the list of all available crops that they might be interested in.

Your recommendations should be based on factors like:
- Similar crop types (e.g., if they adopted a vegetable, recommend other vegetables).
- Similar farming practices (e.g., if they like organic crops, suggest other organic ones).
- Variety: Suggest something new if their history is very focused on one type of crop.

**Do not recommend crops that the user has already adopted.**

User's Adopted Crops:
{{#each adoptedCrops}}
- Name: {{name}}, Type: {{type}}, Organic: {{isOrganic}}
{{/each}}

All Available Crops for Recommendation:
{{#each allCrops}}
- ID: {{id}}, Name: {{name}}, Type: {{type}}, Organic: {{isOrganic}}, Description: {{description}}
{{/each}}

Please return a JSON object with the recommended crop IDs and a brief, friendly reasoning for your suggestions.
`,
});


const recommendCropsFlow = ai.defineFlow(
  {
    name: 'recommendCropsFlow',
    inputSchema: RecommendCropsInputSchema,
    outputSchema: RecommendCropsOutputSchema,
  },
  async (input) => {
    // If there are no crops to recommend from, return an empty response.
    if (input.allCrops.length === 0) {
      return { recommendedCropIds: [], reasoning: "No new crops available to recommend at this time." };
    }
    
    const { output } = await prompt(input);
    return output!;
  }
);
