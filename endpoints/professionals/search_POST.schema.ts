import { z } from "zod";
import superjson from 'superjson';
import { ProfessionTypeArrayValues } from "../../helpers/schema";

export const schema = z.object({
  googleApiKey: z.string().min(1, "API Key do Google é obrigatória"),
  profession: z.string().min(1, "Profissão é obrigatória"),
  state: z.string().min(1, "Estado é obrigatório"),
  city: z.string().min(1, "Cidade é obrigatória"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
  pageToken: z.string().optional(), // Token for pagination from Google Places API
});

export type InputType = z.infer<typeof schema>;

export type ProfessionalResult = {
  name: string;
  address: string;
  phone: string;
  website: string;
};

export type OutputType = {
  results: ProfessionalResult[];
  page: number;
  pageSize: number;
  totalResults: number;
  hasNextPage: boolean;
  nextPageToken?: string; // Token to fetch the next page
};

export const postSearchProfessionals = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/professionals/search`, {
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