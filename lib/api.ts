import { supabase } from './supabase';
import { RecipeCandidate } from './types';

type Clues = {
  dish_name?: string;
  cuisine?: string;
  ingredients?: string;
};

export async function identifyDish(
  photoBase64: string,
  clues?: Clues
): Promise<RecipeCandidate> {
  const { data, error } = await supabase.functions.invoke('identify-dish', {
    body: { image: photoBase64, clues },
  });

  if (error) {
    throw new Error(error.message ?? 'Failed to identify dish');
  }

  return { ...data, photo_base64: photoBase64 } as RecipeCandidate;
}
