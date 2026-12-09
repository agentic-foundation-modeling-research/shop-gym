import { type LoaderFunctionArgs, Link, useLoaderData } from 'react-router';
import { getAppContext } from '~/lib/context';
import { PAGE_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { Page } from '~/lib/types';

interface PageData { readonly page: Page | null }
interface PageLoaderData { readonly page: Page; readonly handle: string; readonly category: string | null }

const extraPages: Record<string, string> = {
  'order-status': 'Order Status', 'product-recalls': 'Product Recalls', accessibility: 'Accessibility',
  'advertising-privacy-choices': 'Advertising Privacy Choices', 'state-privacy-rights': 'State Privacy Rights',
  'health-data-privacy': 'Health Data Privacy', 'supply-chain-transparency': 'Supply Chain Transparency',
  'corporate-information': 'Corporate Information', careers: 'Careers', sustainability: 'Sustainability',
  faq: 'Frequently Asked Questions', 'shipping-and-delivery': 'Shipping and Delivery',
  'returns-and-exchanges': 'Returns and Exchanges', privacy: 'Privacy', terms: 'Terms',
};
const helpLinks: [string, string][] = [
  ['/pages/support', 'Support center'], ['/pages/order-status', 'Check order status'],
  ['/pages/shipping', 'Shipping & delivery'], ['/pages/returns', 'Returns & exchanges'],
  ['/pages/price-match', 'Price match'], ['/pages/product-recalls', 'Product recalls'],
  ['/pages/contact', 'Contact us'],
];
const legalLinks: [string, string][] = [
  ['/policies/privacy-policy', 'Privacy policy'], ['/policies/terms-of-service', 'Terms of service'],
  ['/pages/advertising-privacy-choices', 'Advertising privacy choices'],
  ['/pages/state-privacy-rights', 'State privacy rights'],
  ['/pages/health-data-privacy', 'Health data privacy'],
];
export function meta({ data }: { readonly data: PageLoaderData | undefined }) {
  return [{ title: data?.page?.title ?? 'Help & information' }];
}
export async function loader({ context, params, request }: LoaderFunctionArgs): Promise<PageLoaderData> {
  if (!params.handle) throw new Response('Missing page handle.', { status: 400 });
  const data = await storefrontQuery<PageData>(getAppContext(context), PAGE_QUERY, { handle: params.handle });
  const page = data.page ?? (extraPages[params.handle] ? {
    id: `info-${params.handle}`, handle: params.handle, title: extraPages[params.handle]!, body: '',
  } : null);
  if (!page) throw new Response('Page not found.', { status: 404 });
  return { page, handle: params.handle, category: new URL(request.url).searchParams.get('category') };
}

function LinkList({ links }: { links: readonly (readonly [string, string])[] }) {
  return <ul className="info-link-list">{links.map(([to, text]) => <li key={to}><Link to={to}>{text} <span aria-hidden="true">→</span></Link></li>)}</ul>;
}
function ContactOptions() {
  return <div className="info-contact-card"><div><span className="info-kicker">HERE TO HELP</span><h2>Still have questions?</h2><p>Get personalized help with orders, products and services.</p></div><Link className="info-button" to="/pages/contact">Contact us <span aria-hidden="true">→</span></Link></div>;
}
export default function PageRoute() {
  const { page, handle, category } = useLoaderData<typeof loader>();
  const isSupport = handle === 'support';
  const isContact = handle === 'contact';
  const isShipping = handle === 'shipping' || handle === 'shipping-and-delivery';
  const isReturns = handle === 'returns' || handle === 'returns-and-exchanges';
  const isAbout = handle === 'about' || handle === 'corporate-information';
  const isLegal = ['privacy', 'terms', 'advertising-privacy-choices', 'state-privacy-rights', 'health-data-privacy', 'supply-chain-transparency', 'accessibility'].includes(handle);
  const categories = ['Orders & purchases', 'Account', 'Membership', 'Product repair & support', 'Stores', 'Other'];
  return <div className={`info-page ${isAbout ? 'info-about' : ''}`}>
    <div className="page-width info-container">
      <nav className="info-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><Link to="/pages/support">Help & support</Link><span>›</span><span>{page.title}</span></nav>
      <div className="info-layout">
        <article className="info-main">
          <div className="info-title-block"><span className="info-kicker">{isAbout ? 'OUR STORY' : isLegal ? 'POLICIES & INFORMATION' : 'HELP CENTER'}</span><h1>{page.title}</h1><p className="info-lead">{isSupport ? 'Answers, guidance and support for every step of your shopping journey.' : isContact ? 'Tell us what you need help with. We’ll point you in the right direction.' : isShipping ? 'Explore your shipping, delivery and pickup options.' : isReturns ? 'Find a convenient way to start a return and understand what happens next.' : isAbout ? 'Practical technology, worthwhile deals and support when you need it.' : `Explore information about ${page.title.toLowerCase()}.`}</p></div>
          {isSupport && <><div className="info-action-grid"><Link to="/pages/contact"><span className="info-icon">✉</span><strong>Contact us</strong><span>Get help from our support team →</span></Link><Link to="/pages/order-status"><span className="info-icon">▣</span><strong>Check your order</strong><span>Track an order or pickup →</span></Link></div><section className="info-section info-search"><h2>What can we help you find?</h2><form action="/search" method="get"><label htmlFor="info-help-search">Search help topics and products</label><div><input id="info-help-search" name="q" placeholder="Search for an answer" required /><button type="submit">Search</button></div></form></section></>}
          {isContact && <section className="info-section"><h2>{category ?? 'What do you need help with?'}</h2>{category ? <><p>Find answers for {category.toLowerCase()} or get in touch with our team.</p><LinkList links={helpLinks} /><Link to="/pages/contact">← View all help categories</Link></> : <div className="info-category-grid">{categories.map(item => <Link key={item} to={`?category=${encodeURIComponent(item)}`}>{item} <span aria-hidden="true">→</span></Link>)}</div>}</section>}
          {isReturns && <section className="info-section"><h2>Start a return</h2><div className="info-action-grid"><Link to="/site/store-locator"><span className="info-icon">⌖</span><strong>Return to a store</strong><span>Find a store near you →</span></Link><Link to="/pages/order-status"><span className="info-icon">▣</span><strong>Ship it back</strong><span>Find your order and return options →</span></Link></div></section>}
          {isShipping && <div className="info-section"><h2>Explore fulfillment options</h2>{['Shipping', 'Store pickup', 'Alternate pickup locations', 'Delivery', 'Large item delivery'].map((name, i) => <section key={name} className="info-topic"><h3>{name}</h3><p>{['Get details about shipping costs, timing and free shipping eligibility.', 'Choose a store for convenient pickup of eligible items.', 'Discover other ways to pick up your order.', 'Review scheduled and same-day delivery options at checkout.', 'Learn about delivery options for larger items.'][i]}</p><Link to={i === 1 ? '/site/store-locator' : '/policies/shipping-policy'}>Learn more about {name.toLowerCase()} →</Link></section>)}</div>}
          {page.body && <div className="info-section info-article page-body" dangerouslySetInnerHTML={{ __html: page.body }} />}
          {!page.body && <section className="info-section info-article"><h2>{handle === 'faq' ? 'Frequently asked questions' : `About ${page.title.toLowerCase()}`}</h2><p>Find helpful information about {page.title.toLowerCase()} and related shopping services. For questions about a specific order or account, our support center can help you find the next step.</p>{handle === 'faq' && <><h3>How do I check an order?</h3><p>Visit your order history to see order details and updates.</p><h3>What are my delivery options?</h3><p>Shipping and pickup availability is shown at checkout.</p><h3>How can I return an item?</h3><p>See our returns and exchanges guide for options and eligibility.</p></>}</section>}
          {(isSupport || isContact || isReturns || isShipping || handle === 'faq') && <section className="info-section"><h2>Popular help topics</h2><LinkList links={helpLinks} /></section>}
          {isLegal && <section className="info-section"><h2>Related policies and resources</h2><LinkList links={legalLinks} /></section>}
          {isAbout && <section className="info-section"><h2>Explore more</h2><LinkList links={[["/pages/careers", "Careers"], ["/pages/sustainability", "Sustainability"], ["/pages/corporate-information", "Company information"]]} /></section>}
          <ContactOptions />
        </article>
        <aside className="info-sidebar"><h2>Help & information</h2><LinkList links={helpLinks} /><div className="info-sidebar-divider"/><h2>Policies</h2><LinkList links={legalLinks} /></aside>
      </div>
    </div>
  </div>;
}
