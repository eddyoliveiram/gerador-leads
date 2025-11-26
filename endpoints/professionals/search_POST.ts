import { schema, OutputType } from "./search_POST.schema";
import superjson from 'superjson';

interface GooglePlaceResult {
  name?: string;
  formatted_address?: string;
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  place_id?: string;
}

interface GooglePlacesTextSearchResponse {
  results: GooglePlaceResult[];
  next_page_token?: string;
  status: string;
  error_message?: string;
}

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);

    console.log('Searching professionals via Google Places API:', {
      profession: input.profession,
      state: input.state,
      city: input.city,
      page: input.page,
      pageSize: input.pageSize,
      hasPageToken: !!input.pageToken,
    });

    // Build search query for Google Places API
    const query = `${input.profession} in ${input.city}, ${input.state}, Brazil`;

    // Prepare Google Places API request
    const googlePlacesUrl = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
    googlePlacesUrl.searchParams.set('query', query);
    googlePlacesUrl.searchParams.set('key', input.googleApiKey);
    
    // If pageToken is provided, use it for pagination (ignore page/pageSize as Google handles it)
    if (input.pageToken) {
      googlePlacesUrl.searchParams.set('pagetoken', input.pageToken);
    }

    // Call Google Places API
    const googleResponse = await fetch(googlePlacesUrl.toString());
    
    if (!googleResponse.ok) {
      console.error('Google Places API request failed:', googleResponse.status, googleResponse.statusText);
      return new Response(
        superjson.stringify({ error: 'Falha ao buscar dados do Google Places API' }), 
        { status: 400 }
      );
    }

    const googleData = await googleResponse.json() as GooglePlacesTextSearchResponse;

    // Handle Google API errors
    if (googleData.status !== 'OK' && googleData.status !== 'ZERO_RESULTS') {
      console.error('Google Places API error:', googleData.status, googleData.error_message);
      
      let errorMessage = 'Erro ao buscar profissionais no Google Places';
      if (googleData.status === 'REQUEST_DENIED') {
        errorMessage = 'API Key do Google inválida ou sem permissões necessárias';
      } else if (googleData.status === 'OVER_QUERY_LIMIT') {
        errorMessage = 'Limite de consultas da API Key excedido';
      } else if (googleData.status === 'INVALID_REQUEST') {
        errorMessage = 'Requisição inválida para o Google Places API';
      } else if (googleData.error_message) {
        errorMessage = `Google Places API: ${googleData.error_message}`;
      }
      
      return new Response(superjson.stringify({ error: errorMessage }), { status: 400 });
    }

    console.log(`Found ${googleData.results.length} results from Google Places`);

    // For each result, we need to get details to fetch phone and website
    // We'll fetch place details for up to pageSize results
    const resultsToFetch = googleData.results.slice(0, input.pageSize);
    
    const detailedResults = await Promise.all(
      resultsToFetch.map(async (place) => {
        if (!place.place_id) {
          return null;
        }

        try {
          // Fetch place details to get phone and website
          const detailsUrl = new URL('https://maps.googleapis.com/maps/api/place/details/json');
          detailsUrl.searchParams.set('place_id', place.place_id);
          detailsUrl.searchParams.set('fields', 'name,formatted_address,formatted_phone_number,international_phone_number,website');
          detailsUrl.searchParams.set('key', input.googleApiKey);

          const detailsResponse = await fetch(detailsUrl.toString());
          
          if (!detailsResponse.ok) {
            console.warn(`Failed to fetch details for place ${place.place_id}`);
            return null;
          }

          const detailsData = await detailsResponse.json() as { result?: GooglePlaceResult; status: string };
          
          if (detailsData.status !== 'OK' || !detailsData.result) {
            console.warn(`Invalid details response for place ${place.place_id}:`, detailsData.status);
            return null;
          }

          const details = detailsData.result;

          return {
            name: details.name || place.name || '',
            address: details.formatted_address || place.formatted_address || '',
            phone: details.formatted_phone_number || details.international_phone_number || '',
            website: details.website || '',
          };
        } catch (error) {
          console.error(`Error fetching details for place ${place.place_id}:`, error);
          return null;
        }
      })
    );

    // Filter out null results and take only the requested pageSize
    const results = detailedResults
      .filter((result): result is NonNullable<typeof result> => result !== null)
      .slice(0, input.pageSize);

    console.log(`Returning ${results.length} detailed results`);

    const output: OutputType = {
      results,
      page: input.page,
      pageSize: input.pageSize,
      // Google doesn't provide total count, so we estimate based on whether there's a next page
      totalResults: results.length + (googleData.next_page_token ? input.pageSize : 0),
      hasNextPage: !!googleData.next_page_token,
      nextPageToken: googleData.next_page_token,
    };

    return new Response(superjson.stringify(output satisfies OutputType));
  } catch (error) {
    console.error("Search professionals error:", error);
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao buscar profissionais";
    return new Response(superjson.stringify({ error: errorMessage }), { status: 400 });
  }
}