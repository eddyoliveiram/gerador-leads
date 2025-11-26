import { useMutation } from "@tanstack/react-query";
import { postSearchProfessionals, InputType, OutputType } from "../endpoints/professionals/search_POST.schema";

/**
 * Custom hook to search for professionals using the backend endpoint.
 * Uses React Query's useMutation to handle the POST request and loading states.
 */
export function useProfessionalsSearch() {
  const mutation = useMutation<OutputType, Error, InputType>({
    mutationFn: (data) => postSearchProfessionals(data),
  });

  return {
    search: mutation.mutate,
    searchAsync: mutation.mutateAsync,
    data: mutation.data,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}