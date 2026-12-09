import { type LoaderFunctionArgs, Link, useLoaderData } from 'react-router';
import { getAppContext } from '~/lib/context';
import { POLICIES_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { Policy } from '~/lib/types';

interface PoliciesData {
  readonly shop: {
    readonly privacyPolicy: Policy | null;
    readonly shippingPolicy: Policy | null;
    readonly termsOfService: Policy | null;
    readonly refundPolicy: Policy | null;
    readonly subscriptionPolicy: Policy | null;
  };
}

interface PolicyLoaderData {
  readonly policy: Policy;
}

const POLICY_FIELDS = [
  'privacyPolicy',
  'shippingPolicy',
  'termsOfService',
  'refundPolicy',
  'subscriptionPolicy',
] as const;

export function meta({
  data,
}: {
  readonly data: PolicyLoaderData | undefined;
}) {
  return [{ title: data?.policy.title ?? 'Policy' }];
}

export async function loader({ context, params }: LoaderFunctionArgs): Promise<PolicyLoaderData> {
  if (!params.handle) {
    throw new Response('Missing policy handle.', { status: 400 });
  }
  const data = await storefrontQuery<PoliciesData>(getAppContext(context), POLICIES_QUERY);
  const policy = findPolicy(data, params.handle);
  if (!policy) {
    throw new Response('Policy not found.', { status: 404 });
  }
  return { policy };
}

export default function PolicyRoute() {
  const { policy } = useLoaderData<typeof loader>();
  return <div className="info-page"><div className="page-width info-container">
    <nav className="info-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><Link to="/pages/support">Help & support</Link><span>›</span><span>{policy.title}</span></nav>
    <div className="info-layout"><article className="info-main">
      <div className="info-title-block"><span className="info-kicker">POLICIES & INFORMATION</span><h1>{policy.title}</h1><p className="info-lead">Helpful information about shopping with us. Explore the details below or visit our support center for more help.</p></div>
      {policy.handle === 'refund-policy' && <div className="info-action-grid"><Link to="/site/store-locator"><span className="info-icon">⌖</span><strong>Return to a store</strong><span>Find a convenient location →</span></Link><Link to="/pages/order-status"><span className="info-icon">▣</span><strong>Ship it back</strong><span>Look up your order →</span></Link></div>}
      <div className="info-section info-article policy-body" dangerouslySetInnerHTML={{ __html: policy.body }} />
      <div className="info-contact-card"><div><span className="info-kicker">NEED HELP?</span><h2>Questions about this policy?</h2><p>We're here to help with your order and shopping experience.</p></div><Link className="info-button" to="/pages/contact">Contact us →</Link></div>
    </article><aside className="info-sidebar"><h2>Policies & information</h2><ul className="info-link-list"><li><Link to="/policies/privacy-policy">Privacy policy →</Link></li><li><Link to="/policies/shipping-policy">Shipping policy →</Link></li><li><Link to="/policies/refund-policy">Refund policy →</Link></li><li><Link to="/policies/terms-of-service">Terms of service →</Link></li></ul><div className="info-sidebar-divider"/><h2>Need more help?</h2><ul className="info-link-list"><li><Link to="/pages/support">Support center →</Link></li><li><Link to="/pages/returns">Returns & exchanges →</Link></li><li><Link to="/pages/contact">Contact us →</Link></li></ul></aside></div>
  </div></div>;
}

function findPolicy(data: PoliciesData, handle: string): Policy | null {
  for (const field of POLICY_FIELDS) {
    const policy = data.shop[field];
    if (policy?.handle === handle) return policy;
  }
  return null;
}
