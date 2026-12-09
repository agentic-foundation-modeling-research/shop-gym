import { useEffect, useRef, useState } from 'react';
import { Form, Link, useLocation } from 'react-router';
import type {
  AppliedDiscount,
  Cart,
  CartLine,
  CollectionSummary,
  Customer,
  Image,
  Menu,
  Money,
  Policy,
  ProductSummary,
  ProductVariant,
  Shop,
} from '~/lib/types';

/** Shown under the "Discount code" field when a code does not apply. */
const INVALID_DISCOUNT_CODE_MESSAGE = 'Enter a valid discount code';

export function Header({
  shop,
  menu,
  cart,
  customer,
  isCartOpen: _isCartOpen,
  onCartOpen: _onCartOpen,
}: {
  readonly shop: Shop;
  readonly menu: Menu | null;
  readonly cart: Cart | null;
  readonly customer: Customer | null;
  readonly isCartOpen: boolean;
  readonly onCartOpen: () => void;
}) {
  const location = useLocation();
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestedProducts, setSuggestedProducts] = useState<{id:string;title:string;handle:string;featuredImage:{url:string}|null}[]>([]);
  const [navOpen, setNavOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [storeName, setStoreName] = useState<string | null>(null);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 90);
    const onStorage = () => setStoreName(window.sessionStorage.getItem('selectedStore'));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setAccountOpen(false); setNavOpen(false); setSearchOpen(false); }
    };
    onStorage(); onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('storage', onStorage);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('storage', onStorage); window.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => { if (location.pathname === '/search') setSearchTerm(new URLSearchParams(location.search).get('q') ?? ''); }, [location.pathname, location.search]);
  useEffect(() => {
    if (searchTerm.trim().length < 2) { setSuggestedProducts([]); return; }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/search/suggest?q=${encodeURIComponent(searchTerm)}`, {signal:controller.signal})
        .then(response => response.json()).then(data => setSuggestedProducts(data?.products ?? [])).catch(() => {});
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchTerm]);
  const departments = menu?.items.flatMap(item => item.items) ?? [];
  return (
    <>
      <div className="skip-links"><a href="#main-content">Skip to content</a><a href="#site-search">Skip to product search</a><a href="#site-footer">Skip to footer</a></div>
      <header className={`site-header retail-header${compact ? ' retail-header-compact' : ''}`}>
        <div className="header-primary">
          <Link className="brand" to="/" aria-label={`${shop.name} home`}><span className="brand-mark">{shop.name.slice(0, 1)}</span><span className="brand-name">{shop.name}</span></Link>
          <div className="header-search-wrap">
            <form className="header-search" action="/search" method="get" role="search">
              <input id="site-search" name="q" type="search" aria-label="Search products" placeholder="Search products" autoComplete="off" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} onFocus={() => setSearchOpen(true)} onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)} />
              {searchTerm && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => {setSearchTerm(''); setSuggestedProducts([]);}}>×</button>}
              <button type="submit" aria-label="Submit search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>
            </form>
            {searchOpen && <div className="header-suggestions predictive-panel"><div className="predictive-terms"><strong>{searchTerm ? 'Suggested searches' : 'Popular searches'}</strong>{(searchTerm ? [searchTerm, ...departments.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase())).map(item => item.title)].slice(0,6) : departments.slice(0,6).map(item => item.title)).map((term,i) => <Link key={`${term}-${i}`} to={`/search?q=${encodeURIComponent(term)}`} onClick={() => setSearchOpen(false)}>⌕ &nbsp; {term}</Link>)}</div>{suggestedProducts.length > 0 && <div className="predictive-products"><strong>Products for “{searchTerm}”</strong>{suggestedProducts.map(product => <Link key={product.id} to={`/products/${product.handle}`} onClick={() => setSearchOpen(false)}>{product.featuredImage && <img src={product.featuredImage.url} alt=""/>}<span>{product.title}</span></Link>)}</div>}</div>}
          </div>
          <Link className="header-action store-action" to="/site/store-locator"><span className="action-icon" aria-hidden="true">⌖</span><span><small>{storeName ? 'Your store' : 'No store selected'}</small><b>{storeName ?? 'Find a Store'}</b></span></Link>
          <div className="account-menu-wrap"><button className="header-action account-trigger" type="button" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}><span className="action-icon" aria-hidden="true">♙</span><span><small>{customer ? 'Welcome back' : 'Hello, sign in'}</small><b>Account <span aria-hidden="true">⌄</span></b></span></button>
            {accountOpen && <div className="account-flyout"><button type="button" className="flyout-close" aria-label="Close account menu" onClick={() => setAccountOpen(false)}>×</button><h2>Make shopping easier</h2><p>Enjoy easier shipping, faster checkout, order tracking and a personalized experience.</p><div className="account-flyout-buttons"><Link className="button-link" to="/account/login">Sign in</Link><Link className="secondary-button" to="/account/register">Create account</Link></div><nav aria-label="Account links"><Link to="/account">Account overview</Link><Link to="/account/orders">Purchases &amp; orders</Link><Link to="/account/addresses">Account settings</Link><Link to="/pages/support">Support center</Link></nav></div>}
          </div>
          <Link className="header-action cart-header-link" to="/cart" aria-label={`Cart, ${cart?.totalQuantity ?? 0} items`}><span className="action-icon" aria-hidden="true">▣</span><span><small>My cart</small><b>Cart ({cart?.totalQuantity ?? 0})</b></span></Link>
        </div>
        <div className="header-secondary"><div className="header-nav-inner"><div className="department-wrap"><button type="button" className="department-trigger" aria-expanded={navOpen} onClick={() => setNavOpen(!navOpen)}><span aria-hidden="true">☰</span> <span className="department-long">Shop by Department</span><span className="department-short">Shop</span> <span aria-hidden="true">⌄</span></button>{navOpen && <div className="department-flyout"><div className="flyout-heading"><strong>Shop departments</strong><button type="button" aria-label="Close menu" onClick={() => setNavOpen(false)}>×</button></div><nav aria-label="Departments">{departments.map(item => <StorefrontLink key={item.id} to={item.url}>{item.title}</StorefrontLink>)}</nav></div>}</div><nav className="header-quick-links" aria-label="Main navigation"><Link to="/collections">Deals</Link><Link to="/pages/support"><span className="nav-label-desktop">Support &amp; services</span><span className="nav-label-mobile">Support</span></Link><Link to="/collections">Discover</Link>{departments.map(item => <StorefrontLink key={item.id} to={item.url}>{item.title}</StorefrontLink>)}<Link to="/site/store-locator">Find a store</Link></nav></div></div>
      </header>
      {navOpen && <button className="nav-shade" type="button" aria-label="Close department menu" onClick={() => setNavOpen(false)} />}
    </>
  );
}

export function Footer({ menu, policies }: { readonly menu: Menu | null; readonly policies: readonly Policy[] }) {
  const items = menu?.items ?? [];
  const byPath = (path: string) => items.find(item => item.url === path);
  const groups = [
    { title: 'Orders & purchases', links: [{ title: 'Order status', url: '/account/orders' }, { title: 'Shipping & delivery', url: '/pages/shipping' }, { title: 'Returns & exchanges', url: '/pages/returns' }, { title: 'Your cart', url: '/cart' }, { title: 'Price match', url: '/pages/price-match' }, { title: 'Product recalls', url: '/pages/product-recalls' }] },
    { title: 'Payment options', links: [{ title: 'Checkout', url: '/checkout' }, { title: 'Shopping cart', url: '/cart' }] },
    { title: 'Support & services', links: [{ title: 'Support center', url: '/pages/support' }, { title: 'Contact us', url: '/pages/contact' }, { title: 'Find a store', url: '/site/store-locator' }, { title: 'FAQ', url: '/pages/faq' }, { title: 'Accessibility', url: '/pages/accessibility' }] },
    { title: 'Your account', links: [{ title: 'Sign in', url: '/account/login' }, { title: 'Create an account', url: '/account/register' }, { title: 'Order history', url: '/account/orders' }] },
    { title: 'Explore', links: [{ title: 'Shop all departments', url: '/collections' }, { title: 'Search products', url: '/search' }, { title: 'Store locator', url: '/site/store-locator' }] },
    { title: 'About us', links: [{ title: 'About', url: '/pages/about' }, { title: 'Contact', url: '/pages/contact' }, { title: 'Careers', url: '/pages/careers' }, { title: 'Sustainability', url: '/pages/sustainability' }, { title: 'Company information', url: '/pages/corporate-information' }, { title: 'Supply chain transparency', url: '/pages/supply-chain-transparency' }, { title: 'Privacy choices', url: '/pages/advertising-privacy-choices' }, { title: 'State privacy rights', url: '/pages/state-privacy-rights' }, { title: 'Health data privacy', url: '/pages/health-data-privacy' }] },
  ];
  return <footer id="site-footer" className="site-footer retail-footer"><div className="footer-inner"><nav className="footer-shortcuts" aria-label="Popular help links">{['/pages/support', '/account/orders', '/pages/shipping', '/pages/returns'].map((path, i) => <Link key={path} to={byPath(path)?.url ?? path}>{['Help center', 'Check your order', 'Shipping & pickup', 'Returns & exchanges'][i]} <span aria-hidden="true">→</span></Link>)}</nav><div className="footer-body"><div className="footer-groups">{groups.map(group => <section key={group.title}><h2>{group.title}</h2><ul>{group.links.map(link => <li key={link.url + link.title}><Link to={byPath(link.url)?.url ?? link.url}>{link.title}</Link></li>)}</ul></section>)}</div><aside className="footer-engage"><h2>Let's stay connected</h2><p>Get more out of every visit.</p><Link to="/account/login">Sign in or create account →</Link><div className="footer-divider"/><h3>Get updates and offers</h3><form onSubmit={event => { event.preventDefault(); window.alert('Thanks for signing up!'); }}><label htmlFor="footer-email">Email address</label><div className="footer-email-row"><input id="footer-email" type="email" placeholder="Enter your email" required /><button type="submit">Sign up</button></div></form><div className="footer-divider"/><h3>Shop from anywhere</h3><p>Explore products and deals anytime.</p><Link to="/collections">Start shopping →</Link></aside></div><div className="footer-bottom"><div className="footer-policy-links">{policies.map(policy => <Link key={policy.id} to={policyPath(policy)}>{policy.title}</Link>)}{items.filter(item => !groups.some(g => g.links.some(link => link.url === item.url)) && !policies.some(p => policyPath(p) === item.url)).map(item => <StorefrontLink key={item.id} to={item.url}>{item.title}</StorefrontLink>)}</div><p>Prices and availability may vary. Offers are subject to change. © {new Date().getFullYear()} { ' ' } All rights reserved.</p></div></div></footer>;
}

export function MenuList({ items }: { readonly items: Menu['items'] }) {
  if (items.length === 0) return null;
  return (
    <ul className="menu-list">
      {items.map((item) => (
        <li key={item.id}>
          <StorefrontLink to={item.url}>{item.title}</StorefrontLink>
          <MenuList items={item.items} />
        </li>
      ))}
    </ul>
  );
}

export function Price({
  money,
  currencyDisplay = 'symbol',
}: {
  readonly money: Money;
  /** `narrowSymbol` drops the country from the symbol: "$19.99", not "CA$19.99". */
  readonly currencyDisplay?: 'symbol' | 'narrowSymbol';
}) {
  const amount = Number.parseFloat(money.amount);
  const displayAmount = Number.isFinite(amount) ? amount : money.amount;
  return (
    <span>
      {typeof displayAmount === 'number'
        ? new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: money.currencyCode,
            currencyDisplay,
          }).format(displayAmount)
        : `${displayAmount} ${money.currencyCode}`}
    </span>
  );
}

export function ProductGrid({
  products,
}: {
  readonly products: readonly ProductSummary[];
}) {
  if (products.length === 0) {
    return <p>No products found.</p>;
  }
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductCard({ product }: { readonly product: ProductSummary }) {
  return (
    <article className="product-card">
      <Link className="product-card-link" to={`/products/${product.handle}`}>
        <ImageFrame image={product.featuredImage} altFallback={product.title} />
        <h3>{product.title}</h3>
      </Link>
      <p className="muted">{product.vendor}</p>
      <p>
        <Price money={product.priceRange.minVariantPrice} />
      </p>
    </article>
  );
}

export function CollectionGrid({
  collections,
}: {
  readonly collections: readonly CollectionSummary[];
}) {
  if (collections.length === 0) {
    return <p>No collections found.</p>;
  }
  return (
    <ul className="collection-grid">
      {collections.map((collection) => (
        <li key={collection.id}>
          <article className="collection-card">
            <Link to={`/collections/${collection.handle}`}>
              <ImageFrame image={collection.image} altFallback={collection.title} />
              <h3>{collection.title}</h3>
            </Link>
            <p>{collection.description}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}

export function ImageFrame({
  image,
  altFallback,
}: {
  readonly image: Image | null;
  readonly altFallback: string;
}) {
  if (!image) {
    return (
      <div
        className="image-placeholder"
        role="img"
        aria-label={`Image unavailable for ${altFallback}`}
      >
        <span>{altFallback}</span>
      </div>
    );
  }
  return (
    <img
      className="image-frame-media"
      src={image.url}
      alt={image.altText ?? altFallback}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      loading="lazy"
    />
  );
}

export function ProductImageGallery({
  images,
  fallbackImage,
  title,
}: {
  readonly images: readonly (Image | null)[];
  readonly fallbackImage: Image | null;
  readonly title: string;
}) {
  const galleryImages = images.filter((image): image is Image => image !== null);
  const usableImages =
    galleryImages.length > 0 ? galleryImages : fallbackImage === null ? [] : [fallbackImage];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = usableImages[selectedIndex] ?? usableImages[0] ?? null;

  return (
    <section className="product-gallery" aria-label={`${title} images`}>
      <ImageFrame image={selectedImage} altFallback={title} />
      {usableImages.length > 1 ? (
        <div className="product-gallery-thumbnails" aria-label="Choose image">
          {usableImages.map((image, index) => (
            <button
              type="button"
              className="product-gallery-thumbnail"
              aria-pressed={index === selectedIndex}
              aria-label={`Show image ${index + 1} for ${title}`}
              key={image.id ?? image.url}
              onClick={() => setSelectedIndex(index)}
            >
              <ImageFrame image={image} altFallback={`${title} ${index + 1}`} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** The variant title, or null for the "Default Title" of a product with one variant. */
export function variantTitle(title: string): string | null {
  return title === 'Default Title' ? null : title;
}

/**
 * The variant radios of the add form. A product whose only variant is the
 * "Default Title" one has nothing to choose: its variant id goes in a hidden
 * field and no picker shows.
 */
export function VariantChoices({
  variants,
}: {
  readonly variants: readonly ProductVariant[];
}) {
  if (variants.length === 0) return null;
  const [onlyVariant] = variants;
  if (variants.length === 1 && onlyVariant && variantTitle(onlyVariant.title) === null) {
    return <input type="hidden" name="merchandiseId" value={onlyVariant.id} />;
  }
  const selectedVariant = variants.find((variant) => variant.availableForSale) ?? variants[0];
  return (
    <fieldset className="variant-choices">
      <legend>Variant</legend>
      <div className="variant-choice-list">
        {variants.map((variant) => (
          <label className="variant-choice" key={variant.id}>
            <input
              type="radio"
              name="merchandiseId"
              value={variant.id}
              required
              disabled={!variant.availableForSale}
              defaultChecked={variant.id === selectedVariant?.id}
            />
            <span>{variant.title}</span>
            <span className="variant-price">{formatMoney(variant.price)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CartDrawer({
  cart,
  isOpen,
  onClose,
  redirectTo,
}: {
  readonly cart: Cart | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly redirectTo: string;
}) {
  const hasLines = (cart?.lines.nodes.length ?? 0) > 0;
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const activeElement = document.activeElement;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    closeButtonRef.current?.focus({ preventScroll: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (activeElement instanceof HTMLElement) {
        activeElement.focus({ preventScroll: true });
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="cart-popup">
      <button
        type="button"
        className="cart-backdrop"
        aria-label="Close cart drawer"
        onClick={onClose}
      />
      <aside
        id="cart-drawer"
        className="cart-drawer"
        // biome-ignore lint/a11y/useSemanticElements: drawer rendered during SSR; <dialog> needs showModal()
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="cart-drawer-header">
          <h2 id="cart-drawer-title">{hasLines ? 'Added to cart ✓' : 'Your cart'}</h2>
          <button type="button" className="secondary-button" ref={closeButtonRef} onClick={onClose}>
            Close
          </button>
        </div>
        {hasLines && cart ? (
          <div className="cart-drawer-body">
            <div className="cart-progress"><span>① Protection</span><span>② Accessories</span><span>③ Cart</span></div><p>Your item is in your cart. Continue shopping or review your order.</p><div className="drawer-added-items">{cart.lines.nodes.map(line => <div className="drawer-added-item" key={line.id}><Link to={`/products/${line.merchandise.product.handle}`} className="drawer-item-image"><ImageFrame image={line.merchandise.image} altFallback={line.merchandise.product.title} /></Link><div><Link to={`/products/${line.merchandise.product.handle}`}>{line.merchandise.product.title}</Link><span>Qty: {line.quantity}</span></div></div>)}</div>
            <div className="drawer-actions"><button type="button" className="secondary-button" onClick={onClose}>Continue shopping</button><Link className="cart-page-link button-link" to="/cart">Go to cart →</Link></div>
          </div>
        ) : (
          <div className="stack">
            <p>Your cart is empty.</p>
            <Link to="/collections">Browse collections</Link>
          </div>
        )}
      </aside>
    </div>
  );
}

export function CartLineItem({
  line,
  redirectTo,
}: {
  readonly line: CartLine;
  readonly redirectTo?: string | undefined;
}) {
  const variant = variantTitle(line.merchandise.title);
  return (
    <li className="cart-line">
      <div className="cart-line-product">
        <Link className="cart-line-image" to={`/products/${line.merchandise.product.handle}`}><ImageFrame image={line.merchandise.image} altFallback={line.merchandise.product.title}/></Link>
        <Link to={`/products/${line.merchandise.product.handle}`}>
          {line.merchandise.product.title}
        </Link>
        {variant ? <p className="muted">{variant}</p> : null}
        <span className="cart-deal-badge">Great deal</span><p className="cart-fulfillment">✓ Free shipping available<br/>⌖ Pickup options at checkout</p>
      </div>
      <div className="cart-line-actions">
        <Form method="post" action="/cart" className="cart-line-update" reloadDocument>
          <CartRedirectInput redirectTo={redirectTo} />
          <input type="hidden" name="intent" value="update" />
          <input type="hidden" name="lineId" value={line.id} />
          <label>
            Quantity
            <input
              type="number"
              name="quantity"
              min="0"
              defaultValue={line.quantity}
              aria-label={`Quantity for ${line.merchandise.product.title}`}
            />
          </label>
          <button type="submit">Update</button>
        </Form>
        <Form method="post" action="/cart" reloadDocument>
          <CartRedirectInput redirectTo={redirectTo} />
          <input type="hidden" name="intent" value="remove" />
          <input type="hidden" name="lineId" value={line.id} />
          <button className="secondary-button" type="submit">
            Remove
          </button>
        </Form>
      </div>
      <p className="cart-line-price">
        <Price money={line.cost.totalAmount} />
      </p>
    </li>
  );
}

export function CartSummary({
  cart,
  layout,
  redirectTo,
  discountRejected = false,
}: {
  readonly cart: Cart;
  readonly layout: 'page' | 'drawer';
  readonly redirectTo?: string | undefined;
  /** True right after the cart action turned down a code. */
  readonly discountRejected?: boolean;
}) {
  const discount = appliedCartDiscount(cart);
  return (
    <section className={`cart-summary cart-summary-${layout}`} aria-label="Cart summary">
      <div className="cart-total-row">
        <span>Subtotal</span>
        <Price money={cart.cost.subtotalAmount} />
      </div>
      {discount ? <DiscountRow discount={discount} /> : null}
      {cart.cost.totalTaxAmount ? (
        <div className="cart-total-row">
          <span>Estimated tax</span>
          <Price money={cart.cost.totalTaxAmount} />
        </div>
      ) : null}
      <div className="cart-total-row cart-total-row-grand">
        <span>Total</span>
        <Price money={cart.cost.totalAmount} />
      </div>
      {layout === 'drawer' && <DiscountCodeForm
        action="/cart"
        cart={cart}
        rejected={discountRejected}
        reloadDocument
        redirectTo={redirectTo}
      />}
      <Link className="button-link" to="/checkout">
        Checkout
      </Link>
    </section>
  );
}

export function appliedCartDiscount(cart: Cart): AppliedDiscount | null {
  const allocation = cart.discountAllocations[0];
  if (allocation === undefined) return null;
  return {
    code: allocation.code,
    targetType: allocation.targetType,
    amount: allocation.discountedAmount,
  };
}

/** The "Discount" totals row: the code, then the amount as a negative or "Free shipping". */
export function DiscountRow({ discount }: { readonly discount: AppliedDiscount }) {
  return (
    <div className="cart-total-row">
      <span>Discount</span>
      <DiscountAmount discount={discount} />
    </div>
  );
}

/** The code, then the amount as a negative, or "Free shipping" for a free-shipping code. */
export function DiscountAmount({
  discount,
  currencyDisplay = 'symbol',
}: {
  readonly discount: AppliedDiscount;
  readonly currencyDisplay?: 'symbol' | 'narrowSymbol';
}) {
  return (
    <span>
      <span className="discount-row-code">{discount.code}</span>{' '}
      {discount.targetType === 'SHIPPING_LINE' ? (
        'Free shipping'
      ) : (
        <>
          -<Price money={discount.amount} currencyDisplay={currencyDisplay} />
        </>
      )}
    </span>
  );
}

/**
 * The "Discount code" field with "Apply", then the error, then a tag for the
 * code the cart holds. The tag stays when the code stops applying, and the
 * error then shows too.
 */
export function DiscountCodeForm({
  action,
  cart,
  rejected,
  reloadDocument = false,
  redirectTo,
}: {
  readonly action: '/cart' | '/checkout';
  readonly cart: Cart;
  /** True right after the action turned down a code. */
  readonly rejected: boolean;
  readonly reloadDocument?: boolean;
  readonly redirectTo?: string | undefined;
}) {
  const heldCode = cart.discountCodes[0];
  const showError = rejected || (heldCode !== undefined && !heldCode.applicable);
  return (
    <div className="discount-code">
      <Form
        method="post"
        action={action}
        className="discount-code-form"
        reloadDocument={reloadDocument}
      >
        <CartRedirectInput redirectTo={redirectTo} />
        <input type="hidden" name="intent" value="discount" />
        <label>
          Discount code
          <input
            // A new held code clears the field; a rejected code stays for the customer to fix.
            key={heldCode?.code ?? ''}
            name="discountCode"
            autoComplete="off"
            required
            aria-invalid={showError ? true : undefined}
          />
        </label>
        <button type="submit">Apply</button>
      </Form>
      {showError ? (
        <p className="field-error" role="alert">
          {INVALID_DISCOUNT_CODE_MESSAGE}
        </p>
      ) : null}
      {heldCode ? (
        <Form
          method="post"
          action={action}
          className="discount-tag"
          reloadDocument={reloadDocument}
        >
          <CartRedirectInput redirectTo={redirectTo} />
          <input type="hidden" name="intent" value="discount-remove" />
          <span>{heldCode.code}</span>
          <button
            type="submit"
            className="text-button"
            aria-label={`Remove discount code ${heldCode.code}`}
          >
            ×
          </button>
        </Form>
      ) : null}
    </div>
  );
}

function CartRedirectInput({
  redirectTo,
}: {
  readonly redirectTo?: string | undefined;
}) {
  if (!redirectTo) return null;
  return <input type="hidden" name="redirectTo" value={redirectTo} />;
}

function StorefrontLink({
  to,
  children,
}: {
  readonly to: string;
  readonly children: string;
}) {
  if (to.startsWith('/')) return <Link to={to}>{children}</Link>;
  return <a href={to}>{children}</a>;
}

function policyPath(policy: Policy): string {
  return `/policies/${policy.handle}`;
}

function formatMoney(money: Money): string {
  const amount = Number.parseFloat(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: money.currencyCode,
  }).format(amount);
}
