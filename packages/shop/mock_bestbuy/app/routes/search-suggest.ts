import type { LoaderFunctionArgs } from 'react-router';
import { getAppContext } from '~/lib/context';
import { storefrontQuery } from '~/lib/storefront';
export const SUGGEST_QUERY = `#graphql
  query Predict($query: String!) {
    search(query: $query, first: 5, types: [PRODUCT]) {
      nodes { ... on Product { id title handle featuredImage { url } } }
    }
  }
`;
export async function loader({request, context}:LoaderFunctionArgs) {
  const query = new URL(request.url).searchParams.get('q') ?? '';
  if (query.trim().length < 2) return Response.json({products:[]});
  const result = await storefrontQuery<{search:{nodes:{id:string;title:string;handle:string;featuredImage:{url:string}|null}[]}}>(getAppContext(context), SUGGEST_QUERY, {query});
  return Response.json({products:result.search.nodes});
}
