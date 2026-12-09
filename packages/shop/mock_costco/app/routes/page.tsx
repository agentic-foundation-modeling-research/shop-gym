import { type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { HelpArticle, InfoDocument } from '~/components/info';
import { getAppContext } from '~/lib/context';
import { PAGE_QUERY } from '~/lib/queries';
import { storefrontQuery } from '~/lib/storefront';
import type { Page } from '~/lib/types';

interface PageData {
  readonly page: Page | null;
}

interface PageLoaderData {
  readonly page: Page;
  readonly title: string;
  readonly support: boolean;
  readonly siteMap: boolean;
}

export function meta({ data }: { readonly data: PageLoaderData | undefined }) {
  return [{ title: data?.title ?? 'Information' }];
}

export async function loader({ context, params }: LoaderFunctionArgs): Promise<PageLoaderData> {
  if (!params.handle) {
    throw new Response('Missing page handle.', { status: 400 });
  }
  const aliases: Record<string, { handle: string; title: string }> = {
    "site-map": { handle: "faq", title: "Site map" },
    "sitemap": { handle: "faq", title: "Site map" },
    "accessibility": { handle: "faq", title: "Accessibility" },
    "customer-service": { handle: "contact", title: "Customer service" },
    "locations": { handle: "contact", title: "Locations & service" },
    "shipping-help": { handle: "shipping", title: "Shipping help" },
    "help": { handle: "faq", title: "Help center" },
  };
  const alias = aliases[params.handle];
  const data = await storefrontQuery<PageData>(getAppContext(context), PAGE_QUERY, {
    handle: alias?.handle ?? params.handle,
  });
  const page = data.page;
  if (!page) {
    throw new Response('Page not found.', { status: 404 });
  }
  return { page, title: alias?.title ?? page.title, support: ["shipping", "returns-and-exchanges", "faq", "contact"].includes(page.handle) && params.handle !== "site-map" && params.handle !== "sitemap" && params.handle !== "accessibility", siteMap: params.handle === "site-map" || params.handle === "sitemap" };
}

export default function PageRoute() {
  const { page, title, support, siteMap } = useLoaderData<typeof loader>();
  return support ? <HelpArticle title={title} body={page.body}/> : <InfoDocument title={title} body={page.body} siteMap={siteMap}/>;
}
