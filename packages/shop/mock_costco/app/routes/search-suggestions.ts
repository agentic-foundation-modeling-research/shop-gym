import type { LoaderFunctionArgs } from 'react-router';
import { getAppContext } from '~/lib/context';
import { PREDICTIVE_SEARCH_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';

export async function loader({ context, request }: LoaderFunctionArgs) {
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (!query) return Response.json({ suggestions: [] });
  const data = await storefrontQuery<{ predictiveSearch: { queries: readonly { text: string }[] } }>(
    getAppContext(context), PREDICTIVE_SEARCH_QUERY, { query },
  );
  return Response.json({ suggestions: data.predictiveSearch.queries.map((item) => item.text) });
}
