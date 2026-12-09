import { useState } from 'react';
import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { ImageFrame, Price } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { HOME_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { CollectionSummary, ProductSummary, Shop } from '~/lib/types';

interface HomeData {
  readonly shop: Shop;
  readonly collections: { readonly nodes: readonly CollectionSummary[] };
  readonly products: { readonly nodes: readonly ProductSummary[] };
}

export function meta() { return [{ title: 'Member savings | Shop' }]; }
export async function loader({ context }: LoaderFunctionArgs): Promise<HomeData> {
  return storefrontQuery<HomeData>(getAppContext(context), HOME_QUERY);
}

const icons = ['▣','▥','⌂','◈','✿','♡','♧','♜','☀','✦','◇','▤','◉','✧','★'];
const extraLinks = [
  {title: 'Gifts for everyone', handle: 'toys-games'},
  {title: 'Tech deals', handle: 'electronics'},
  {title: 'Home essentials', handle: 'household-supplies'},
  {title: 'Under $50', handle: 'electronics'},
  {title: 'Under $100', handle: 'appliances'},
];

function MerchandiseCarousel({title, products}: {title: string; products: readonly ProductSummary[]}) {
  const [page, setPage] = useState(0);
  const size = 5;
  const pages = Math.max(1, Math.ceil(products.length / size));
  const visible = products.slice(page * size, (page + 1) * size);
  if (!products.length) return null;
  return <section className="home-merch" aria-label={title}>
    <div className="home-section-header"><div><p className="home-section-kicker">CURATED FOR YOU</p><h2>{title}</h2></div><Link to="/collections">Shop more <span aria-hidden="true">→</span></Link></div>
    <div className="home-carousel-layout"><button className="carousel-arrow" type="button" aria-label={`Previous ${title}`} onClick={() => setPage((page + pages - 1) % pages)}>‹</button>
      <ul className="home-products">{visible.map(product => <li key={product.id}><article className="home-product-card"><Link to={`/products/${product.handle}`} className="home-product-image"><ImageFrame image={product.featuredImage} altFallback={product.title} /></Link><div className="home-product-content"><span className="deal-tag">MEMBER VALUE</span><Link to={`/products/${product.handle}`} className="home-product-title">{product.title}</Link><span className="home-product-vendor">{product.vendor}</span><p className="home-product-price"><Price money={product.priceRange.minVariantPrice}/></p><span className="home-price-note">Online price</span><Link className="home-card-action" to={`/products/${product.handle}`}>See details</Link></div></article></li>)}</ul>
      <button className="carousel-arrow" type="button" aria-label={`Next ${title}`} onClick={() => setPage((page + 1) % pages)}>›</button></div>
    <div className="carousel-dots">{Array.from({length: pages}, (_, index) => <button type="button" key={index} aria-label={`${title} page ${index + 1}`} aria-current={page === index ? 'true' : undefined} onClick={() => setPage(index)} />)}</div>
  </section>;
}

function BrandCarousel({brands}: {brands: readonly string[]}) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(brands.length / 5));
  return <section className="home-brands" aria-label="Shop by brand"><div className="home-section-header"><div><p className="home-section-kicker">DISCOVER MORE</p><h2>Shop by brand</h2></div><Link to="/collections">Explore all departments →</Link></div>
    <div className="home-carousel-layout"><button type="button" className="carousel-arrow" aria-label="Previous brands" onClick={() => setPage((page + pages - 1) % pages)}>‹</button><div className="brand-row">{brands.slice(page * 5, (page + 1) * 5).map(brand => <Link key={brand} to={`/collections/electronics?brand=${encodeURIComponent(brand)}`} className="brand-tile"><span className="brand-tile-mark" aria-hidden="true">✦</span><strong>{brand}</strong></Link>)}</div><button type="button" className="carousel-arrow" aria-label="Next brands" onClick={() => setPage((page + 1) % pages)}>›</button></div>
    <div className="carousel-dots">{Array.from({length:pages}, (_,i) => <button key={i} type="button" aria-label={`Brand page ${i+1}`} aria-current={page===i ? 'true' : undefined} onClick={() => setPage(i)} />)}</div>
  </section>;
}

export default function Home() {
  const data = useLoaderData<typeof loader>();
  const collections = data.collections.nodes;
  const products = data.products.nodes;
  const heroProduct = products[0];
  const categories = [...collections.map(c => ({title:c.title, handle:c.handle})), ...extraLinks].slice(0, 15);
  const brands = [...new Set(products.map(p => p.vendor).filter(Boolean))].slice(0, 10);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  return <div className="home-page">
    <div className="home-top page-width">
      <Link className="home-hero-new" to="/collections/electronics" aria-label={`Fresh finds in electronics, from ${heroProduct?.priceRange.minVariantPrice.amount ?? 'great'} dollars, while supplies last`}>
        <div className="home-hero-text"><span className="hero-pill">THIS SEASON'S PICKS</span><h1>More to love.<br/><em>Less to spend.</em></h1><p>Big-value finds for every kind of day.</p><span className="hero-starting">Starting at <strong>{heroProduct && <Price money={heroProduct.priceRange.minVariantPrice}/>}</strong></span><span className="hero-cta">Shop electronics <span aria-hidden="true">→</span></span></div>
        {heroProduct?.featuredImage && <img className="home-hero-product" src={heroProduct.featuredImage.url} alt={heroProduct.title} />}
        <span className="home-hero-urgency">Great finds, while supplies last</span>
      </Link>
      <Link to="/collections/appliances" className="home-sale-banner"><span className="sale-icon" aria-hidden="true">✳</span><span><small>LIMITED-TIME SAVINGS</small><strong>Seasonal deals are here</strong><span>Discover more value for your home</span></span><b>Shop the savings →</b></Link>
    </div>
    <div className="home-body page-width">
      <section className="home-categories" aria-labelledby="category-heading"><div className="home-section-header"><div><p className="home-section-kicker">FIND WHAT YOU NEED</p><h2 id="category-heading">Explore popular categories</h2></div><Link to="/collections">Shop all departments →</Link></div><div className="category-quicklinks">{categories.map((category,i) => <Link key={`${category.title}-${i}`} to={`/collections/${category.handle}`}><span className="category-icon" aria-hidden="true">{icons[i]}</span><span>{category.title}</span></Link>)}</div></section>
      <BrandCarousel brands={brands}/>
      <MerchandiseCarousel title="Featured member deals" products={products.slice(0, 10)} />
      <MerchandiseCarousel title="More ways to save" products={products.slice(24, 34)} />
      <MerchandiseCarousel title="Top picks for your home" products={products.slice(44, 54)} />
      <section className="home-bottom-callout"><div><span className="home-section-kicker">MEMBERSHIP HAS ITS PERKS</span><h2>More value with every visit.</h2><p>Explore everyday essentials and discover something new.</p></div><Link className="button-link" to="/pages/membership-information">Explore membership →</Link></section>
    </div>
    <button className="feedback-tab" type="button" aria-label="Feedback, opens feedback options" onClick={() => setFeedbackOpen(!feedbackOpen)}>Feedback</button>
    {feedbackOpen && <aside className="feedback-chooser"><button type="button" aria-label="Close feedback" className="feedback-close" onClick={() => setFeedbackOpen(false)}>×</button><h2>Share your feedback</h2><Link to="/pages/contact">Website feedback →</Link><Link to="/pages/contact">Warehouse feedback →</Link></aside>}
  </div>;
}
