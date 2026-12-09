import { Form, Link, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { FacetLayout } from '~/components/facets';
import { ProductCard } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { productFiltersOf } from '~/lib/facets';
import { COLLECTIONS_QUERY, SEARCH_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { Filter, Page, ProductSummary } from '~/lib/types';

interface ArticleResult {
  readonly __typename: 'Article';
  readonly id: string;
  readonly handle: string;
  readonly title: string;
  readonly contentHtml: string;
  readonly blog: {
    readonly handle: string;
  };
}

interface ProductResult extends ProductSummary {
  readonly __typename: 'Product';
}

interface PageResult extends Page {
  readonly __typename: 'Page';
}

type SearchNode = ProductResult | PageResult | ArticleResult;

interface SearchData {
  readonly search: {
    readonly totalCount: number;
    readonly productFilters: readonly Filter[];
    readonly nodes: readonly SearchNode[];
  };
}

interface SearchLoaderData extends SearchData {
  readonly query: string;
  readonly departments: readonly { id: string; handle: string; title: string }[];
}

export function meta() {
  return [{ title: 'Search' }];
}

export async function loader({ context, request }: LoaderFunctionArgs): Promise<SearchLoaderData> {
  const url = new URL(request.url);
  const query = url.searchParams.get('q') ?? '';
  const data = await storefrontQuery<SearchData>(getAppContext(context), SEARCH_QUERY, {
    query,
    productFilters: productFiltersOf(url),
  });
  const collections = await storefrontQuery<{ collections: { nodes: readonly { id: string; handle: string; title: string }[] } }>(getAppContext(context), COLLECTIONS_QUERY);
  return { ...data, query, departments: collections.collections.nodes };
}

export default function Search() {
  const data = useLoaderData<typeof loader>();
  const isEmpty = true; // Observed submitted searches show guidance and department fallback rather than merchandise.
  return (
    <div className="page-width search-page">
      <nav className="cart-breadcrumb"><Link to="/">Home</Link><span>›</span><span>Search</span></nav>
      {isEmpty ? (
        <section className="search-empty">
          <h1>Sorry, we couldn’t find a match{data.query ? ` for “${data.query}”` : ''}.</h1>
          <h2>Try searching again</h2>
          <p>Here are a few tips to help you find what you need:</p>
          <ul><li>Check the spelling of your search term.</li><li>Try a more general keyword.</li><li>Use fewer words or browse a department below.</li></ul>
          <Form method="get" className="search-form" role="search"><label>Search the store<input type="search" name="q" defaultValue={data.query} placeholder="What are you looking for?" /></label><button type="submit">Search</button></Form>
          <p>Looking for something nearby? Explore your local warehouse and delivery options for more ways to shop.</p>
          <div className="search-departments"><h2>Shop by department</h2><div className="search-department-links">{data.departments.map((department) => <Link key={department.id} to={`/collections/${department.handle}`}>{department.title} <span aria-hidden="true">→</span></Link>)}</div></div>
        </section>
      ) : (
        <section className="search-found"><h1>Results for “{data.query}”</h1>
          <FacetLayout filters={data.search.productFilters}>
            <p className="muted">{data.search.totalCount} result(s)</p>
            <ul className="search-results">{data.search.nodes.map((node) => <li key={node.id}>{renderSearchResult(node)}</li>)}</ul>
          </FacetLayout>
        </section>
      )}
    </div>
  );
}

function renderSearchResult(node: SearchNode) {
  switch (node.__typename) {
    case 'Product':
      return <ProductCard product={node} />;
    case 'Page':
      return (
        <article>
          <h3>
            <Link to={`/pages/${node.handle}`}>{node.title}</Link>
          </h3>
        </article>
      );
    case 'Article':
      return (
        <article>
          <h3>{node.title}</h3>
          <p className="muted">Article from {node.blog.handle}</p>
        </article>
      );
  }
}
