import { z } from "zod";
import superjson from 'superjson';

// Input is empty as per requirements
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type ProfessionStats = {
  found: number;
  withoutWebsite: number;
  inserted: number;
};

export type OutputType = {
  message: string;
  inserted: number;
  skipped: number;
  professions: Record<string, ProfessionStats>;
};

export const postPopulateProfessionals = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<OutputType> => {
  // Even though body is empty, we pass it to match the pattern
  const validatedInput = schema.parse(body);
  
  const result = await fetch(`/_api/professionals/populate`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  
  return superjson.parse<OutputType>(await result.text());
};