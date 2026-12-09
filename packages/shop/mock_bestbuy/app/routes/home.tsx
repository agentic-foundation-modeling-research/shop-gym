import { useRef, useState } from 'react';
import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { ImageFrame, Price } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { HOME_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { CollectionSummary, ProductSummary, Shop } from '~/lib/types';

type HomeCollection = CollectionSummary & { readonly products: { readonly nodes: readonly ProductSummary[] } };
interface HomeData {
  readonly shop: Shop;
  readonly collections: { readonly nodes: readonly HomeCollection[] };
  readonly products: { readonly nodes: readonly ProductSummary[] };
}

export function meta() { return [{ title: 'Deals, electronics and more' }]; }
export async function loader({ context }: LoaderFunctionArgs): Promise<HomeData> {
  return storefrontQuery<HomeData>(getAppContext(context), HOME_QUERY);
}

function DealCard({ product }: { product: ProductSummary }) {
  const [saved, setSaved] = useState(false);
  return <article className="home-deal-card">
    <div className="home-deal-top"><span className="home-deal-badge">Great value</span><button type="button" className="home-save" aria-label={`${saved ? 'Remove saved' : 'Save'} ${product.title}`} aria-pressed={saved} onClick={() => setSaved(!saved)}>{saved ? '♥' : '♡'}</button></div>
    <Link className="home-deal-image" to={`/products/${product.handle}`}><ImageFrame image={product.featuredImage} altFallback={product.title}/></Link>
    <Link className="home-deal-title" to={`/products/${product.handle}`}>{product.title}</Link>
    <span className="home-deal-price"><Price money={product.priceRange.minVariantPrice}/></span>
    <span className="home-deal-shipping">Explore options &amp; availability</span>
  </article>;
}

export default function Home() {
  const { shop, collections, products } = useLoaderData<typeof loader>();
  const categories = collections.nodes;
  const featured = categories.flatMap(c => c.products.nodes.slice(0, 1));
  const categoryRail = useRef<HTMLDivElement>(null);
  const dealsRail = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [room, setRoom] = useState(0);
  const heroImage = categories.find(c => c.handle === 'computer-hardware')?.products.nodes[0]?.featuredImage ?? products.nodes[0]?.featuredImage ?? null;
  const heroSecondary = categories.find(c => c.handle === 'home-audio')?.products.nodes[0]?.featuredImage ?? null;
  const audio = categories.find(c => c.handle === 'home-audio');
  const gaming = categories.find(c => c.handle === 'gaming-gear');
  const tabCategories = categories.slice(0, 6);
  const roomNames = ['Living room', 'Home office', 'Game room', 'Kitchen'];
  const roomCategories = [categories.slice(0, 3), categories.slice(3, 5), categories.slice(5, 8), categories.slice(8)];
  return <div className="home-page">
    <div className="home-promo-ribbon"><span>THE WEEK'S FAVORITES</span><strong>Big finds. Better everyday prices.</strong><Link to="/collections">Shop all deals <span aria-hidden="true">→</span></Link></div>
    <main className="home-content page-width">
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-hero-copy"><span className="home-kicker">YOUR NEXT FAVORITE FIND</span><h1 id="home-heading">Make room for what’s next.</h1><p>Fresh tech, home essentials and feel-good prices, all in one place.</p><Link className="home-yellow-button" to="/collections">Explore the deals <span aria-hidden="true">→</span></Link><span className="home-hero-fine">Discover more of what you love with {shop.name}.</span></div>
        <div className="home-hero-art" aria-label="Featured electronics"><div className="home-hero-disc"/><div className="home-hero-main-image"><ImageFrame image={heroImage} altFallback="Featured electronics"/></div><div className="home-hero-small-image"><ImageFrame image={heroSecondary} altFallback="Audio favorites"/></div><span className="home-hero-sticker">Find your<br/>next favorite</span></div>
      </section>

      <section className="home-category-section home-panel" aria-labelledby="categories-heading"><div className="home-section-header"><div><span className="home-eyebrow">LET'S GET SHOPPING</span><h2 id="categories-heading">Shop by category</h2></div><div className="home-rail-actions"><Link to="/collections">View all categories</Link><button type="button" aria-label="Previous categories" onClick={() => categoryRail.current?.scrollBy({left: -500, behavior:'smooth'})}>‹</button><button type="button" aria-label="Next categories" onClick={() => categoryRail.current?.scrollBy({left: 500, behavior:'smooth'})}>›</button></div></div><div className="home-category-rail" ref={categoryRail}>{categories.map(c => <Link key={c.id} className="home-category" to={`/collections/${c.handle}`}><span className="home-category-image"><ImageFrame image={c.image ?? c.products.nodes[0]?.featuredImage ?? null} altFallback={c.title}/></span><span>{c.title}</span></Link>)}</div></section>

      <section className="home-benefits home-panel" aria-label="Account benefits"><span className="home-benefit-icon" aria-hidden="true">✦</span><div><h2>Good things come with an account.</h2><p>Enjoy easy order tracking, personalized picks and a faster way to check out. <small>Benefits and eligibility may vary.</small></p><Link to="/account/register" className="home-inline-link">Learn more →</Link></div><div className="home-benefit-actions"><Link className="button-link" to="/account/login">Sign in</Link><Link className="secondary-button" to="/account/register">Create account</Link></div></section>

      <section className="home-promo-pair" aria-label="Featured offers"><Link to={`/collections/${audio?.handle ?? categories[0]?.handle ?? ''}`} className="home-promo-card home-promo-audio"><div><span className="home-eyebrow">TURN IT UP</span><h2>Sound that moves you.</h2><p>Make every moment worth listening to.</p><span className="home-promo-cta">Shop audio →</span></div><div className="home-promo-image"><ImageFrame image={audio?.products.nodes[0]?.featuredImage ?? null} altFallback="Audio"/></div></Link><Link to={`/collections/${gaming?.handle ?? categories[0]?.handle ?? ''}`} className="home-promo-card home-promo-gaming"><div><span className="home-eyebrow">PLAY YOUR WAY</span><h2>Your setup starts here.</h2><p>Gear up for every kind of game.</p><span className="home-promo-cta">Shop gaming →</span></div><div className="home-promo-image"><ImageFrame image={gaming?.products.nodes[0]?.featuredImage ?? null} altFallback="Gaming"/></div></Link></section>

      <section className="home-deals-section" aria-labelledby="deals-heading"><div className="home-section-header"><div><span className="home-eyebrow">PICKS FOR YOU</span><h2 id="deals-heading">Discover more for less</h2></div><div className="home-rail-actions"><Link to="/collections">Shop all deals</Link><button type="button" aria-label="Previous products" onClick={() => dealsRail.current?.scrollBy({left:-600, behavior:'smooth'})}>‹</button><button type="button" aria-label="Next products" onClick={() => dealsRail.current?.scrollBy({left:600, behavior:'smooth'})}>›</button></div></div><div className="home-deals-layout"><div className="home-deals-intro"><span>THE GOOD STUFF</span><h3>Find something you’ll love.</h3><p>From little upgrades to big changes, there's something for every space.</p><Link to="/collections">Explore all categories →</Link></div><div className="home-product-rail" ref={dealsRail}>{(featured.length ? featured : products.nodes).map(p => <DealCard key={p.id} product={p}/>)}</div></div></section>

      <section className="home-sponsored" aria-label="Sponsored promotion"><span>Sponsored</span><div><strong>Refresh your everyday.</strong><p>Explore more ways to make home feel like yours.</p><Link to="/collections">Shop now →</Link></div></section>

      <section className="home-tabs home-panel" aria-labelledby="trending-heading"><div className="home-section-header"><h2 id="trending-heading">Trending deals</h2><Link to="/collections">See all deals →</Link></div><div className="home-tablist" role="tablist" aria-label="Trending deal categories">{tabCategories.map((c,i) => <button type="button" role="tab" aria-selected={activeTab === i} key={c.id} onClick={() => setActiveTab(i)}>{c.title}</button>)}</div><div className="home-tab-products" role="tabpanel">{tabCategories[activeTab]?.products.nodes.map(p => <DealCard key={p.id} product={p}/>)}</div></section>

      <section className="home-room home-panel" aria-labelledby="room-heading"><div className="home-section-header"><h2 id="room-heading">Find the right fit for every room</h2><Link to="/collections">Browse departments →</Link></div><div className="home-tablist" role="tablist" aria-label="Shop by room">{roomNames.map((name,i) => <button type="button" role="tab" aria-selected={room === i} key={name} onClick={() => setRoom(i)}>{name}</button>)}</div><div className="home-room-categories" role="tabpanel">{roomCategories[room]?.map(c => <Link key={c.id} to={`/collections/${c.handle}`}><span className="home-category-image"><ImageFrame image={c.products.nodes[0]?.featuredImage ?? null} altFallback={c.title}/></span><strong>{c.title}</strong></Link>)}</div></section>

      <section className="home-end-banner"><div><span className="home-eyebrow">MORE TO EXPLORE</span><h2>Find what works for you.</h2><p>Shop thoughtfully selected tech and everyday essentials.</p></div><Link className="home-yellow-button" to="/collections">Explore everything →</Link></section>
    </main>
  </div>;
}
