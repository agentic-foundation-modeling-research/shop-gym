import { useState } from 'react';
import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { ImageFrame, Price } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { COLLECTION_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { CollectionDetail, CollectionSummary, ProductSummary } from '~/lib/types';

type DepartmentProduct = ProductSummary & { readonly productType: string };
type Department = Omit<CollectionDetail, 'products'> & { readonly products: Omit<CollectionDetail['products'], 'nodes'> & { readonly nodes: readonly DepartmentProduct[] } };
type DepartmentSummary = CollectionSummary & { readonly products: { readonly nodes: readonly { readonly featuredImage: CollectionSummary['image'] }[] } };
interface CollectionData { readonly collection: Department | null; readonly collections: { readonly nodes: readonly DepartmentSummary[] } }
interface CollectionLoaderData { readonly collection: Department; readonly collections: readonly DepartmentSummary[]; readonly category: string; readonly brand: string; readonly deal: string; readonly availability: string; readonly sort: string }

export function meta({ data }: { readonly data: CollectionLoaderData | undefined }) { return [{ title: `${data?.collection.title ?? 'Department'} | Shop departments` }]; }
export async function loader({context, params, request}: LoaderFunctionArgs): Promise<CollectionLoaderData> {
  if (!params.handle) throw new Response('Missing collection handle.', { status: 400 });
  const data = await storefrontQuery<CollectionData>(getAppContext(context), COLLECTION_QUERY, {handle: params.handle, filters: []});
  if (!data.collection) throw new Response('Collection not found.', { status: 404 });
  const query = new URL(request.url).searchParams;
  return { collection: data.collection, collections: data.collections.nodes, category: query.get('category') ?? '', brand: query.get('brand') ?? '', deal: query.get('deal') ?? '', availability: query.get('availability') ?? '', sort: query.get('sort') ?? '' };
}

function Card({product}: {readonly product: ProductSummary}) {
  return <article className="department-product-card">
    <Link className="department-product-photo" to={`/products/${product.handle}`}><ImageFrame image={product.featuredImage} altFallback={product.title}/></Link>
    <div className="department-product-info"><span className="department-badge">MEMBER VALUE</span><Link className="department-product-name" to={`/products/${product.handle}`}>{product.title}</Link><span className="department-product-vendor">{product.vendor}</span><strong className="department-product-price"><Price money={product.priceRange.minVariantPrice}/></strong><span className="department-shipping">✓ Available online</span><Link className="department-product-action" to={`/products/${product.handle}`}>View details</Link></div>
  </article>;
}
function ProductCarousel({title, products}: {readonly title:string;readonly products: readonly ProductSummary[]}) {
  const [page,setPage]=useState(0);
  if (!products.length) return null;
  const pages=Math.ceil(products.length/5);
  return <section className="department-section" aria-label={title}><div className="department-section-heading"><div><span className="department-overline">MORE TO DISCOVER</span><h2>{title}</h2></div><Link to="/collections">Shop all departments →</Link></div>
    <div className="department-carousel"><button className="carousel-arrow" type="button" aria-label={`Previous ${title}`} onClick={()=>setPage((page+pages-1)%pages)}>‹</button><ul className="department-product-row">{products.slice(page*5,(page+1)*5).map(product=><li key={product.id}><Card product={product}/></li>)}</ul><button className="carousel-arrow" type="button" aria-label={`Next ${title}`} onClick={()=>setPage((page+1)%pages)}>›</button></div>
    {pages>1 && <div className="carousel-dots">{Array.from({length:pages},(_,i)=><button key={i} type="button" aria-label={`${title} page ${i+1}`} aria-current={page===i?'true':undefined} onClick={()=>setPage(i)}/>)}</div>}
  </section>;
}
function href(handle:string, options:Record<string,string>) { const query=new URLSearchParams(Object.entries(options).filter(([,value])=>value)); return `/collections/${handle}${query.size?'?'+query.toString():''}`; }

export default function Collection() {
  const {collection,collections,category,brand,deal,availability,sort}=useLoaderData<typeof loader>();
  const products=collection.products.nodes;
  const categories=products.filter(p=>p.productType).slice(0,12);
  const brands=[...new Set(products.map(p=>p.vendor).filter(Boolean))];
  const filtered=products.filter(p=>(!category||p.productType===category)&&(!brand||p.vendor===brand)&&(!deal||Number(p.priceRange.minVariantPrice.amount)<100));
  const sorted=sort==='newest'?[...filtered].reverse():sort==='popular'?[...filtered].sort((a,b)=>a.title.localeCompare(b.title)):filtered;
  const refined=Boolean(category||brand||deal||availability||sort);
  const title=collection.title.replace(/\b\w/g,c=>c.toUpperCase());
  return <main className="department-page page-width">
    <nav className="department-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><Link to="/collections">Shop departments</Link><span>›</span><span>{title}</span></nav>
    <div className="department-intro"><div><span className="department-overline">SHOP THE DEPARTMENT</span><h1>{title}</h1><p>{collection.description}</p></div><Link to="/collections" className="department-all-link">All departments →</Link></div>
    {refined ? <div className="department-refined"><nav className="department-refine-links" aria-label="Refine results"><Link to={href(collection.handle,{})}>All {title}</Link><Link to={href(collection.handle,{sort:'newest'})}>Newest</Link><Link to={href(collection.handle,{sort:'popular'})}>Most popular</Link><Link to={href(collection.handle,{deal:'value'})}>Deals</Link><Link to={href(collection.handle,{availability:'online'})}>Available online</Link></nav><h2>{category||brand|| (deal?'Member deals':availability?'Available online':sort==='newest'?'New arrivals':'Popular picks')} in {title}</h2>{sorted.length ? <><p className="muted">Showing {sorted.length} items</p><ul className="department-results">{sorted.map(product=><li key={product.id}><Card product={product}/></li>)}</ul></> : <div className="department-empty"><h2>Sorry, we couldn't find any results.</h2><p>Try a different search or browse other departments.</p><ul><li>Check your spelling</li><li>Try more general terms</li><li>Browse our departments below</li></ul><Link className="button-link" to={`/collections/${collection.handle}`}>Explore all {title}</Link></div>}</div> : <>
      <Link className="department-promo" to={href(collection.handle,{deal:'value'})}><div><span className="department-promo-label">MEMBER-ONLY VALUE</span><h2>Great finds. Even better value.</h2><p>Discover essentials and new favorites at prices worth celebrating.</p><span className="department-promo-cta">Shop {title} deals →</span></div>{products[0]?.featuredImage && <img src={products[0].featuredImage.url} alt={products[0].title}/>}</Link>
      <ProductCarousel title={`Featured in ${title}`} products={products.slice(0,15)}/>
      <section className="department-section"><div className="department-section-heading"><div><span className="department-overline">EXPLORE MORE</span><h2>Shop by category</h2></div></div><div className="department-categories">{categories.map((product,i)=><Link key={product.id} to={href(collection.handle,{category:product.productType})}><span className={`department-category-icon category-tone-${i%4}`}><ImageFrame image={product.featuredImage} altFallback={product.productType}/></span><strong>{product.productType}</strong><span aria-hidden="true">→</span></Link>)}</div></section>
      <section className="department-section"><div className="department-section-heading"><div><span className="department-overline">SAVINGS FOR EVERY DAY</span><h2>More ways to save</h2></div></div><div className="department-deals"><Link to={href(collection.handle,{deal:'value'})}><span>FEATURED SAVINGS</span><strong>Member deals</strong><small>Discover great value in {title} →</small></Link><Link to={href(collection.handle,{availability:'online'})}><span>SHOP FROM ANYWHERE</span><strong>Available online</strong><small>Find your next favorite →</small></Link><Link to={href(collection.handle,{sort:'newest'})}><span>JUST LANDED</span><strong>What's new</strong><small>See fresh finds →</small></Link></div></section>
      <section className="department-section"><div className="department-section-heading"><div><span className="department-overline">EXPLORE THE LINEUP</span><h2>Shop by brand</h2></div></div><div className="department-brand-row">{brands.slice(0,12).map(vendor=><Link key={vendor} to={href(collection.handle,{brand:vendor})}><span aria-hidden="true">✦</span><strong>{vendor}</strong></Link>)}</div></section>
      <ProductCarousel title="Top picks for you" products={products.slice(8,23)}/>
      <nav className="department-refine-links" aria-label="More ways to shop"><Link to={href(collection.handle,{sort:'newest'})}>Shop newest →</Link><Link to={href(collection.handle,{sort:'popular'})}>Shop most popular →</Link><Link to={href(collection.handle,{availability:'online'})}>Shop available online →</Link></nav>
    </>}
    <section className="department-other"><h2>Explore more departments</h2><div>{collections.filter(item=>item.handle!==collection.handle).slice(0,9).map(item=><Link key={item.id} to={`/collections/${item.handle}`}>{item.title} <span aria-hidden="true">→</span></Link>)}</div></section>
  </main>;
}
