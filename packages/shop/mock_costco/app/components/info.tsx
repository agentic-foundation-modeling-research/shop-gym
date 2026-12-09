import { useState } from 'react';
import { Link } from 'react-router';

export const infoLinks = [
  { title: 'Help center', url: '/pages/faq' },
  { title: 'Shipping help', url: '/pages/shipping' },
  { title: 'Returns & exchanges', url: '/pages/returns-and-exchanges' },
  { title: 'Contact support', url: '/pages/contact' },
  { title: 'Membership information', url: '/pages/membership-information' },
  { title: 'Locations', url: '/pages/locations' },
];

export const legalLinks = [
  { title: 'Privacy policy', url: '/policies/privacy-policy' },
  { title: 'Terms and conditions', url: '/policies/terms-of-service' },
  { title: 'Returns policy', url: '/policies/refund-policy' },
  { title: 'Shipping policy', url: '/policies/shipping-policy' },
  { title: 'Regional privacy notice', url: '/policies/regional-privacy-notice' },
  { title: 'Privacy choices', url: '/policies/privacy-choices' },
  { title: 'Consumer health data privacy', url: '/policies/consumer-health-data-privacy' },
  { title: 'Accessibility', url: '/pages/accessibility' },
  { title: 'Site map', url: '/pages/site-map' },
];

export function InfoBreadcrumb({ title }: { title: string }) {
  return <nav className="info-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{title}</span></nav>;
}

export function InfoLinks({ links = infoLinks }: { links?: typeof infoLinks }) {
  return <ul className="info-link-list">{links.map(link => <li key={link.url}><Link to={link.url}>{link.title}<span aria-hidden="true"> →</span></Link></li>)}</ul>;
}

export function HelpArticle({ title, body }: { title: string; body: string }) {
  const [vote, setVote] = useState<string | null>(null);
  return <div className="help-portal">
    <div className="help-notice"><div className="shell-inner">Self-service support: find answers to common questions about your orders, membership, and delivery. <Link to="/account/orders">View orders →</Link></div></div>
    <div className="page-width help-top"><div><span className="help-tag">CUSTOMER SERVICE</span><h1>How can we help?</h1><p>Find answers, manage your account, or connect with our support team.</p></div><form action="/search" method="get" role="search"><label htmlFor="help-search">Search help and products</label><div className="help-search-field"><input id="help-search" name="q" placeholder="Search by keyword"/><button type="submit">Search</button></div></form></div>
    <nav className="help-tabs" aria-label="Help topics"><div className="shell-inner">{infoLinks.map(link => <Link key={link.url} to={link.url}>{link.title}</Link>)}</div></nav>
    <div className="page-width help-grid"><aside className="help-aside"><h2>Quick links</h2><InfoLinks/><h2>Your account</h2><Link to="/account/login">Sign in</Link><Link to="/account/orders">View your orders</Link></aside>
    <article className="help-article"><InfoBreadcrumb title={title}/><span className="help-tag">HELP CENTER / ANSWERS</span><h1>{title}</h1><div className="info-body" dangerouslySetInnerHTML={{ __html: body }}/><div className="help-article-actions"><button type="button" onClick={() => window.print()}>Print this article</button><div>Was this helpful? <button type="button" aria-pressed={vote === 'yes'} onClick={() => setVote('yes')}>Yes</button><button type="button" aria-pressed={vote === 'no'} onClick={() => setVote('no')}>No</button></div>{vote && <p>Thank you for your feedback.</p>}</div></article>
    <aside className="help-related"><h2>Related answers</h2><InfoLinks links={infoLinks.filter(link => link.title !== title)}/><div className="help-related-card"><strong>Need more help?</strong><p>Our service team is ready to help.</p><Link to="/pages/contact">Contact support →</Link></div></aside></div>
  </div>;
}

export function InfoDocument({ title, body, isPolicy = false, siteMap = false }: { title: string; body: string; isPolicy?: boolean; siteMap?: boolean }) {
  return <main className="page-width info-document"><InfoBreadcrumb title={title}/><div className="info-document-layout"><article><span className="help-tag">{isPolicy ? 'POLICIES & INFORMATION' : 'ABOUT & INFORMATION'}</span><h1>{title}</h1><div className="info-rule"/><div className="info-body" dangerouslySetInnerHTML={{ __html: body }}/>{siteMap && <div className="info-sitemap"><h2>Explore the site</h2><div><section><h3>Shop</h3><InfoLinks links={[{title:'All departments',url:'/collections'},{title:'Search products',url:'/search'}]}/></section><section><h3>Customer service</h3><InfoLinks/></section><section><h3>Policies & legal</h3><InfoLinks links={legalLinks}/></section></div></div>}</article><aside className="info-doc-aside"><h2>{isPolicy ? 'Policies & legal' : 'Explore more'}</h2><InfoLinks links={isPolicy ? legalLinks : infoLinks}/></aside></div></main>;
}
