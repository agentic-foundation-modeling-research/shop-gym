import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { ImageFrame } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { COLLECTIONS_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { CollectionSummary } from '~/lib/types';

type DepartmentSummary = CollectionSummary & { readonly products: { readonly nodes: readonly { readonly featuredImage: CollectionSummary['image'] }[] } };
interface CollectionsData { readonly collections: { readonly nodes: readonly DepartmentSummary[] } }
export function meta() { return [{ title: 'Shop all departments' }]; }
export async function loader({context}:LoaderFunctionArgs):Promise<CollectionsData> { return storefrontQuery<CollectionsData>(getAppContext(context),COLLECTIONS_QUERY); }
export default function Collections() {
  const {collections}=useLoaderData<typeof loader>();
  return <main className="page-width departments-index"><nav className="department-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><span>Shop departments</span></nav>
    <div className="departments-index-head"><span className="department-overline">EVERYTHING YOU NEED, ALL IN ONE PLACE</span><h1>Shop all departments</h1><p>Explore everyday essentials, new discoveries and more great value across our departments.</p></div>
    <div className="departments-index-grid">{collections.nodes.map((item,i)=><Link key={item.id} to={`/collections/${item.handle}`} className="departments-index-card"><span className={`departments-index-photo category-tone-${i%4}`}><ImageFrame image={item.image ?? item.products.nodes[0]?.featuredImage ?? null} altFallback={item.title}/></span><span className="departments-index-copy"><strong>{item.title}</strong><span>{item.description}</span><em>Shop department →</em></span></Link>)}</div>
    <div className="departments-index-footer"><strong>More ways to find what you love</strong><p>Browse today's finds or discover something new for your home.</p><Link to="/search">Search all products →</Link></div>
  </main>;
}
