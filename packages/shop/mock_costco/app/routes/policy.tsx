import { type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { InfoDocument } from '~/components/info';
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
  readonly title: string;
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
  return [{ title: data?.title ?? 'Policy' }];
}

export async function loader({ context, params }: LoaderFunctionArgs): Promise<PolicyLoaderData> {
  if (!params.handle) {
    throw new Response('Missing policy handle.', { status: 400 });
  }
  const data = await storefrontQuery<PoliciesData>(getAppContext(context), POLICIES_QUERY);
  const aliases: Record<string, { handle: string; title: string }> = {
    "terms-and-conditions": { handle: "terms-of-service", title: "Terms and conditions" },
    "returns-policy": { handle: "refund-policy", title: "Returns policy" },
    "regional-privacy-notice": { handle: "privacy-policy", title: "Regional privacy notice" },
    "privacy-choices": { handle: "privacy-policy", title: "Privacy choices" },
    "privacy-choices-opt-out": { handle: "privacy-policy", title: "Privacy choices" },
    "consumer-health-data-privacy": { handle: "privacy-policy", title: "Consumer health data privacy" },
  };
  const alias = aliases[params.handle];
  const policy = findPolicy(data, alias?.handle ?? params.handle);
  if (!policy) {
    throw new Response('Policy not found.', { status: 404 });
  }
  return { policy, title: alias?.title ?? policy.title };
}

export default function PolicyRoute() {
  const { policy, title } = useLoaderData<typeof loader>();
  return <InfoDocument title={title} body={policy.body} isPolicy/>;
}

function findPolicy(data: PoliciesData, handle: string): Policy | null {
  for (const field of POLICY_FIELDS) {
    const policy = data.shop[field];
    if (policy?.handle === handle) return policy;
  }
  return null;
}
