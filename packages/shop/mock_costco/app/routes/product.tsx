import { useState } from 'react';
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
  if (!data.product) throw new Response('Product not found.', { status: 404 });
  const recommended = await storefrontQuery<RecommendationsData>(getAppContext(context), PRODUCT_RECOMMENDATIONS_QUERY, { productId: data.product.id });
  return { product: data.product, reviewView, recommendations: recommended.productRecommendations ?? [] };
}

export default function Product() {
  const { product, reviewView, recommendations } = useLoaderData<typeof loader>();
  const location = useLocation();
  const [fulfillment, setFulfillment] = useState<'delivery' | 'warehouse'>('delivery');
  const selectedVariant = product.selectedOrFirstAvailableVariant;
  const redirectTo = withCartOpenParam(location);
  const rating = productRatingOf(product);
  const currentPrice = selectedVariant?.price ?? product.priceRange.minVariantPrice;
  const comparePrice = selectedVariant?.compareAtPrice;
  const savings = comparePrice ? Number(comparePrice.amount) - Number(currentPrice.amount) : 0;
  return (
    <>
      <main className="page-width pdp-page">
        <nav aria-label="Breadcrumb" className="department-breadcrumb pdp-breadcrumb">
          <Link to="/">Home</Link><span>›</span><Link to="/collections">Shop departments</Link><span>›</span>
          <Link to={`/search?q=${encodeURIComponent(product.productType)}`}>{product.productType || 'Products'}</Link><span>›</span><span aria-current="page">{product.title}</span>
        </nav>
        <div className="product-layout pdp-layout">
          <div className="pdp-media-column">
            <a className="pdp-skip" href="#product-details">Skip product images</a>
            <ProductImageGallery images={product.images.nodes} fallbackImage={selectedVariant?.image ?? product.featuredImage} title={product.title} />
            <p className="pdp-gallery-hint">Select an image to see another view</p>
          </div>
          <section className="pdp-summary" aria-labelledby="product-heading">
            <div className="pdp-flags"><span className="pdp-tag">Member value</span>{savings > 0 && <span className="pdp-tag pdp-sale-tag">Save ${savings.toFixed(2)}</span>}</div>
            <Link className="pdp-vendor" to={`/search?q=${encodeURIComponent(product.vendor)}`}>Shop {product.vendor} ›</Link>
            <h1 id="product-heading">{product.title}</h1>
            <p className="pdp-item-number">Item #{product.id.split('/').pop()}</p>
            {rating ? <RatingBlock rating={rating} histogram={product.ratingHistogram} productPath={location.pathname} view={reviewView} /> : <p className="muted pdp-no-reviews">No reviews yet</p>}
            {rating && <a className="pdp-review-link" href="#reviews">Read all {rating.count} reviews ›</a>}
            <div className="pdp-price-block">
              <div className="pdp-price-label">Online price</div>
              <strong className="pdp-price"><Price money={currentPrice} /></strong>
              {savings > 0 && <div className="pdp-savings">Save ${savings.toFixed(2)} <span className="pdp-compare">Was <Price money={comparePrice!} /></span></div>}
              <p className="pdp-member-note">Great value for every member, every day.</p>
            </div>
            <div className="pdp-fulfillment">
              <h2>How would you like to get it?</h2>
              <div className="pdp-methods" role="group" aria-label="Fulfillment method">
                <button className="pdp-method" type="button" aria-pressed={fulfillment === 'delivery'} onClick={() => setFulfillment('delivery')}><span className="pdp-method-icon" aria-hidden="true">▣</span><strong>Delivery</strong><small>Ship to your address</small></button>
                <button className="pdp-method" type="button" aria-pressed={fulfillment === 'warehouse'} onClick={() => setFulfillment('warehouse')}><span className="pdp-method-icon" aria-hidden="true">⌂</span><strong>In warehouse</strong><small>Explore local availability</small></button>
              </div>
              {fulfillment === 'warehouse' ? <p className="pdp-availability">Check your local warehouse for availability. <Link to="/pages/contact">Find a warehouse ›</Link></p> : <p className="pdp-availability">{selectedVariant?.availableForSale ? 'Available for delivery' : 'Currently unavailable for delivery'} · <Link to="/pages/shipping">Shipping information ›</Link></p>}
            </div>
            {fulfillment === 'delivery' && <Form method="post" action="/cart" className="product-form pdp-buy-form" reloadDocument>
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <input type="hidden" name="intent" value="add" />
              <VariantChoices variants={product.variants.nodes} />
              <label className="pdp-quantity">Quantity <input type="number" name="quantity" min="1" defaultValue="1" required /></label>
              <button className="pdp-add" type="submit" disabled={!selectedVariant?.availableForSale}>Add to cart</button>
            </Form>}
            <div className="pdp-perks"><div><span aria-hidden="true">✓</span><p><strong>Member-focused value</strong><br />Discover more with your membership</p></div><div><span aria-hidden="true">↗</span><p><strong>Need help?</strong><br /><Link to="/pages/contact">Contact customer service</Link></p></div><div><span aria-hidden="true">◫</span><p><strong>Easy to shop</strong><br /><Link to="/policies/refund-policy">Returns &amp; exchanges</Link></p></div></div>
          </section>
        </div>
        <section id="product-details" className="pdp-detail-area" aria-label="Product information">
          <details open className="pdp-accordion"><summary>Product Details</summary><div className="pdp-accordion-body"><div className="product-description" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /></div></details>
          <details className="pdp-accordion"><summary>Specifications</summary><div className="pdp-accordion-body"><dl className="pdp-specs"><div><dt>Product</dt><dd>{product.title}</dd></div>{product.productType && <div><dt>Category</dt><dd>{product.productType}</dd></div>}<div><dt>Brand</dt><dd>{product.vendor}</dd></div>{product.variants.nodes.length > 1 && <div><dt>Available options</dt><dd>{product.variants.nodes.map(v => v.title).join(', ')}</dd></div>}</dl></div></details>
          <details className="pdp-accordion"><summary>Shipping &amp; Returns</summary><div className="pdp-accordion-body"><p>Learn more about <Link to="/pages/shipping">shipping</Link> and <Link to="/policies/refund-policy">returns and exchanges</Link>.</p></div></details>
        </section>
        {recommendations.length > 0 && <section className="pdp-related" aria-labelledby="related-products-heading"><div className="pdp-section-heading"><div><span className="department-overline">MORE TO EXPLORE</span><h2 id="related-products-heading">You may also like</h2></div><Link to="/collections">Shop all departments ›</Link></div><ProductGrid products={recommendations} /></section>}
        <aside className="pdp-cross-sell"><div><span className="department-overline">MAKE MORE OF YOUR MEMBERSHIP</span><h2>More ways to save and shop</h2><p>Explore member services, helpful resources and great everyday finds.</p></div><Link className="button-link secondary-button" to="/pages/membership-information">Explore membership ›</Link></aside>
      </main>
      <ReviewsSection productPath={location.pathname} reviews={product.reviews} rating={rating} view={reviewView} />
    </>
  );
}

function withCartOpenParam(location: { readonly pathname: string; readonly search: string; readonly hash: string }): string {
  const params = new URLSearchParams(location.search);
  params.set('cart', 'open');
  const search = params.toString();
  return `${location.pathname}${search ? `?${search}` : ''}${location.hash}`;
}
