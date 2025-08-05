
'use server';
/**
 * @fileOverview Suggests a market price for a crop based on its details.
 *
 * - suggestPrice - A function that handles the price suggestion process.
 * - SuggestPriceInput - The input type for the suggestPrice function.
 * - SuggestPriceOutput - The return type for the suggestPrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPriceInputSchema = z.object({
  cropName: z.string().describe('The name of the crop.'),
  quantity: z.string().describe('The quantity of the crop (e.g., "500 kg", "1 ton").'),
  location: z.string().describe('The location where the crop is being grown (e.g., "Rift Valley, Kenya").'),
});
export type SuggestPriceInput = z.infer<typeof SuggestPriceInputSchema>;

const SuggestPriceOutputSchema = z.object({
  suggestedPrice: z.number().describe('The suggested total adoption goal price in Indian Rupees (₹).'),
});
export type SuggestPriceOutput = z.infer<typeof SuggestPriceOutputSchema>;

export async function suggestPrice(input: SuggestPriceInput): Promise<SuggestPriceOutput> {
  return suggestPriceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPricePrompt',
  input: {schema: SuggestPriceInputSchema},
  output: {schema: SuggestPriceOutputSchema},
  prompt: `You are an expert agricultural market analyst specializing in the Indian market. Based on the crop details below, suggest a fair total adoption goal price in Indian Rupees (₹).

Consider factors like crop type, market demand, seasonality, and regional price variations. The output should be a single number representing the total price for the given quantity.

Crop Name: {{{cropName}}}
Quantity: {{{quantity}}}
Location: {{{location}}}

Provide only the numerical value for the suggested price.`,
});

const suggestPriceFlow = ai.defineFlow(
  {
    name: 'suggestPriceFlow',
    inputSchema: SuggestPriceInputSchema,
    outputSchema: SuggestPriceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
