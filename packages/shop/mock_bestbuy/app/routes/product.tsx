import { Form, Link, type LoaderFunctionArgs, useLoaderData, useLocation } from 'react-router';
import { RatingBlock, ReviewsSection } from '~/components/reviews';
import { Price, ProductGrid, ProductImageGallery, VariantChoices } from '~/components/storefront';
import { getAppContext } from '~/lib/context';
import { PRODUCT_QUERY, PRODUCT_RECOMMENDATIONS_QUERY } from '~/lib/queries';
import { REVIEW_PAGE_SIZE, type ReviewView, productRatingOf, reviewViewOf } from '~/lib/reviews';
import { storefrontQuery } from '~/lib/storefront';
import type { ProductDetail, ProductSummary } from '~/lib/types';

interface ProductData { readonly product: ProductDetail | null; }
interface RecommendationsData { readonly productRecommendations: readonly ProductSummary[] | null; }
interface ProductLoaderData {
  readonly product: ProductDetail;
  readonly reviewView: ReviewView;
  readonly recommendations: readonly ProductSummary[];
}

export function meta({ data }: { readonly data: ProductLoaderData | undefined }) {
  return [{ title: data?.product?.title ?? 'Product' }];
}

export async function loader({ context, params, request }: LoaderFunctionArgs): Promise<ProductLoaderData> {
  if (!params.handle) throw new Response('Missing product handle.', { status: 400 });
  const reviewView = reviewViewOf(new URL(request.url));
  const data = await storefrontQuery<ProductData>(getAppContext(context), PRODUCT_QUERY, {
    handle: params.handle,
    reviewsFirst: REVIEW_PAGE_SIZE * reviewView.pages,
    reviewsSortKey: reviewView.sort.sortKey,
    reviewsRating: reviewView.rating,
    reviewsVerifiedBuyer: reviewView.verifiedOnly ? true : null,
  });
  const product = data.product;
  if (!product) throw new Response('Product not found.', { status: 404 });
  const recommended = await storefrontQuery<RecommendationsData>(getAppContext(context), PRODUCT_RECOMMENDATIONS_QUERY, { productId: product.id });
  return { product, reviewView, recommendations: recommended.productRecommendations ?? [] };
}

export default function Product() {
  const { product, reviewView, recommendations } = useLoaderData<typeof loader>();
  const location = useLocation();
  const selectedVariant = product.selectedOrFirstAvailableVariant;
  const rating = productRatingOf(product);
  const onSale = selectedVariant?.compareAtPrice && Number(selectedVariant.compareAtPrice.amount) > Number(selectedVariant.price.amount);
  return (
    <div className="pdp-page">
      <div className="page-width pdp-content">
        <nav className="collection-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">›</span><Link to="/collections">Departments</Link><span aria-hidden="true">›</span><span>{product.title}</span></nav>
        <div className="pdp-topline"><span className="collection-kicker">SHOP ELECTRONICS &amp; MORE</span><span>Product details</span></div>
        <div className="product-layout pdp-layout">
          <ProductImageGallery images={product.images.nodes} fallbackImage={selectedVariant?.image ?? product.featuredImage} title={product.title} />
          <div className="pdp-details">
            <span className="pdp-vendor">{product.vendor}</span>
            <h1 id="product-heading">{product.title}</h1>
            {rating ? <RatingBlock rating={rating} histogram={product.ratingHistogram} productPath={location.pathname} view={reviewView} /> : null}
            <div className="pdp-purchase">
              {onSale ? <span className="listing-badge">Great value</span> : null}
              <p className="pdp-price"><Price money={selectedVariant?.price ?? product.priceRange.minVariantPrice} /></p>
              {onSale ? <p className="pdp-was-price">Was <s><Price money={selectedVariant!.compareAtPrice!} /></s></p> : null}
              <p className="pdp-price-note">Price shown for selected option. Availability may vary.</p>
              <Form method="post" action="/cart" className="product-form pdp-form" reloadDocument>
                <input type="hidden" name="redirectTo" value={withCartOpenParam(location)} />
                <input type="hidden" name="intent" value="add" />
                <VariantChoices variants={product.variants.nodes} />
                <div className="pdp-order-row"><label>Quantity<input type="number" name="quantity" min="1" defaultValue="1" required /></label><button type="submit" disabled={!selectedVariant?.availableForSale}>{selectedVariant?.availableForSale ? 'Add to cart' : 'Out of stock'}</button></div>
              </Form>
              <div className="pdp-service"><span aria-hidden="true">✓</span><div><strong>Shop with confidence</strong><p>Explore convenient shipping options at checkout.</p></div></div>
              <div className="pdp-service"><span aria-hidden="true">⌖</span><div><strong>Find nearby help</strong><p><Link to="/site/store-locator">Find a store</Link> for local shopping information.</p></div></div>
            </div>
          </div>
        </div>
        {product.descriptionHtml ? <section className="pdp-description" aria-labelledby="pdp-description-title"><h2 id="pdp-description-title">About this product</h2><div className="product-description" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /></section> : null}
        {recommendations.length > 0 ? <section className="pdp-related" aria-labelledby="related-products-heading"><div className="pdp-section-heading"><div><span className="collection-kicker">MORE TO EXPLORE</span><h2 id="related-products-heading">You may also like</h2></div><Link to="/collections">Shop all departments →</Link></div><ProductGrid products={recommendations} /></section> : null}
      </div>
      <ReviewsSection productPath={location.pathname} reviews={product.reviews} rating={rating} view={reviewView} />
    </div>
  );
}

function withCartOpenParam(location: { readonly pathname: string; readonly search: string; readonly hash: string }): string {
  const params = new URLSearchParams(location.search);
  params.set('cart', 'open');
  const search = params.toString();
  return `${location.pathname}${search ? `?${search}` : ''}${location.hash}`;
}
