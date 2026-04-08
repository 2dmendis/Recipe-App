export type RecipeCandidate = {
  dish_name: string;
  cuisine_type: string;
  confidence: number;
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  steps: Array<{ step_number: number; instruction: string }>;
  photo_base64: string; // carried through the flow for upload in Sprint 3
};
