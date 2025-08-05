
'use server';

import { suggestPrice } from '@/ai/flows/suggest-price-flow';
import { z } from 'zod';

const SuggestPriceSchema = z.object({
  cropName: z.string().min(1, 'Crop name is required.'),
  quantity: z.string().min(1, 'Quantity is required.'),
  location: z.string().min(1, 'Location is required.'),
});

export type SuggestionFormState = {
  message: string;
  suggestedPrice?: number;
  error?: boolean;
};

export async function handleSuggestPrice(
  cropName: string,
  quantity: string,
  location: string
): Promise<SuggestionFormState> {
  const data = { cropName, quantity, location };
  const parsed = SuggestPriceSchema.safeParse(data);

  if (!parsed.success) {
    return {
      message: parsed.error.issues.map((issue) => issue.message).join(', '),
      error: true,
    };
  }

  try {
    const result = await suggestPrice(parsed.data);
    return {
      message: 'Suggestion successful.',
      suggestedPrice: result.suggestedPrice,
      error: false,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      message: `Error suggesting price: ${error}`,
      error: true,
    };
  }
}
