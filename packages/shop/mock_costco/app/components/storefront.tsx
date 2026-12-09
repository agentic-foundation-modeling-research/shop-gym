import { infoLinks, legalLinks } from './info';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Form, Link } from 'react-router';
import type {
  AppliedDiscount,
  Cart,
  CartLine,
  CollectionSummary,
  Customer,
  Country,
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

function HeaderSearch() {
  const [term, setTerm] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const current = new URLSearchParams(window.location.search).get('q');
    if (window.location.pathname === '/search' && current) setTerm(current);
  }, []);
  useEffect(() => {
    if (!term.trim() || !open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/search/suggestions?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((data: { suggestions: string[] }) => setSuggestions(data.suggestions))
        .catch(() => {});
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, open]);
  return <form className="header-search" action="/search" method="get" role="search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <label className="visually-hidden" htmlFor="header-search-field">Search the store</label>
    <input id="header-search-field" type="search" name="q" value={term} onFocus={() => setOpen(true)} onChange={(event) => {setTerm(event.target.value);setActive(-1);setOpen(true);}} role="combobox" aria-expanded={open && !!term.trim()} aria-controls="trending-suggestions" aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined} aria-autocomplete="list" autoComplete="off" placeholder="Search products, brands and more" title="Type a search term and press the down arrow to browse suggestions" onKeyDown={(event) => {if (event.key === 'ArrowDown' && suggestions.length) {event.preventDefault();setActive((index) => (index + 1) % suggestions.length);setOpen(true);} if (event.key === 'Enter' && active >= 0 && suggestions[active]) setTerm(suggestions[active]); if (event.key === 'Escape') setOpen(false);}} />
    {term && <button className="search-clear" type="button" aria-label="Clear search" onClick={() => {setTerm('');setSuggestions([]);setOpen(false);document.getElementById('header-search-field')?.focus();}}>×</button>}
    <button type="submit" aria-label="Search">⌕ <span>Search</span></button>
    {open && !!term.trim() && suggestions.length > 0 && <div className="search-suggestions" id="trending-suggestions" role="listbox" aria-label="Suggestions"><strong>Trending searches</strong>{suggestions.map((item,index) => <button id={`suggestion-${index}`} className={active === index ? 'active' : ''} type="button" role="option" aria-selected={active === index} key={`${item}-${index}`} onMouseDown={(event) => event.preventDefault()} onClick={() => {window.location.href = `/search?q=${encodeURIComponent(item)}`;}}>{item}</button>)}</div>}
  </form>;
}

/** The warehouse shell is intentionally link-led: the menu data controls the destinations. */
export function Header({
  shop,
  menu,
  footerMenu,
  countries,
  cart,
  customer,
  isCartOpen,
  onCartOpen,
}: {
  readonly shop: Shop;
  readonly menu: Menu | null;
  readonly footerMenu?: Menu | null;
  readonly countries?: readonly Country[];
  readonly cart: Cart | null;
  readonly customer: Customer | null;
  readonly isCartOpen: boolean;
  readonly onCartOpen: () => void;
}) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [activeDepartment, setActiveDepartment] = useState<string | null>(null);
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const department = menu?.items.find((item) => item.items.length > 0);
  const selectedDepartment = department?.items.find((item) => item.id === activeDepartment);
  const selectedSubcategory = selectedDepartment?.items.find((item) => item.id === activeSubcategory);
  const serviceItems = footerMenu?.items ?? [];
  const toggleMenu = (name: string) => setActiveMenu((old) => old === name ? null : name);
  return (
    <header className="site-header warehouse-header">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="header-utility shell-inner">
        <div className="utility-links">
          <Link to="/collections">Shop savings</Link>
          <Link to="/collections">Online-only</Link>
          <Link to="/collections">New arrivals</Link>
          <Link to="/collections">Recommended</Link>
          <button type="button" className="utility-offers" onClick={() => window.dispatchEvent(new Event('open-email-offers'))}>Email offers</button>
          <Link to="/pages/faq">Help center</Link>
        </div>
        <div className="region-control">
          <button type="button" className="header-text-button" aria-expanded={regionOpen} onClick={() => setRegionOpen(!regionOpen)}>⌄ &nbsp;{countries?.[0]?.isoCode ?? 'Region'}</button>
          {regionOpen && <div className="region-panel"><strong>Select your country/region</strong>{countries?.map((country) => <button type="button" className="region-option" key={country.isoCode} onClick={() => setRegionOpen(false)}>{country.name}</button>)}</div>}
        </div>
      </div>
      <div className="header-main shell-inner">
        <Link className="brand" to="/" aria-label={`${shop.name} home`}><span className="brand-mark">▰</span><span>{shop.name}</span></Link>
        <HeaderSearch />
        <div className="header-actions">
          <Link className="header-action" to={customer ? '/account' : '/account/login'} aria-label={customer ? 'Account' : 'Log in'}><span aria-hidden="true">♙</span><span>{customer ? 'Account' : 'Sign in / Register'}</span></Link>
          <Link className="header-action orders-action" to="/account/orders"><span aria-hidden="true">▤</span><span>Orders &amp; Returns</span></Link>
          <Link className="header-action" to="/cart"><span aria-hidden="true">▣</span><span>Cart{cart?.totalQuantity ? ` (${cart.totalQuantity})` : ""}</span></Link>
        </div>
        <button className="mobile-menu-toggle header-text-button" type="button" aria-label="Menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>☰ <span>Menu</span></button>
      </div>
      <div className={`nav-wrap ${mobileOpen ? 'mobile-open' : ''}`}>
        <nav className="header-nav shell-inner" aria-label="Main navigation">
          {department && <div className="nav-entry"><Link to="/collections">Shop Departments</Link><button className="nav-chevron" aria-label="Open departments menu" type="button" aria-expanded={activeMenu === 'departments'} onClick={() => toggleMenu('departments')}>⌄</button></div>}
          <Link to="/collections">What's New</Link><Link to="/collections">Deals</Link><Link to="/collections">Shop All</Link>
          <div className="nav-entry"><Link to="/pages/membership-information">Membership</Link></div>
          <div className="nav-entry"><Link to="/pages/contact">Locations &amp; Services</Link><button className="nav-chevron" aria-label="Open services menu" type="button" aria-expanded={activeMenu === 'services'} onClick={() => toggleMenu('services')}>⌄</button></div>
          <Link to="/pages/contact">Customer Service</Link>
        </nav>
        {activeMenu === 'departments' && department && <div className="mega-panel shell-inner department-panel">
          <div className="mega-column"><h2>Shop Departments</h2><ul>{department.items.map((item) => <li key={item.id} className="mega-row"><StorefrontLink to={item.url}>{item.title}</StorefrontLink>{item.items.length > 0 && <button className="nav-chevron" type="button" aria-label={`Explore ${item.title}`} aria-expanded={activeDepartment === item.id} onClick={() => { setActiveDepartment(item.id); setActiveSubcategory(null); }}>›</button>}</li>)}</ul></div>
          {selectedDepartment && <div className="mega-column"><h2><StorefrontLink to={selectedDepartment.url}>All {selectedDepartment.title}</StorefrontLink></h2><ul>{selectedDepartment.items.map((item) => <li key={item.id} className="mega-row"><StorefrontLink to={item.url}>{item.title}</StorefrontLink>{item.items.length > 0 && <button className="nav-chevron" type="button" aria-label={`Explore ${item.title}`} aria-expanded={activeSubcategory === item.id} onClick={() => setActiveSubcategory(item.id)}>›</button>}</li>)}</ul></div>}
          {selectedSubcategory && <div className="mega-column"><h2><StorefrontLink to={selectedSubcategory.url}>All {selectedSubcategory.title}</StorefrontLink></h2><ul>{selectedSubcategory.items.map((item) => <li key={item.id}><StorefrontLink to={item.url}>{item.title}</StorefrontLink></li>)}</ul></div>}
          <div className="mega-feature"><strong>Discover more for less</strong><p>Find everyday essentials and more across every department.</p><Link to="/collections">Browse all collections →</Link></div>
        </div>}
        {activeMenu === 'services' && <div className="mega-panel shell-inner services-panel"><div className="mega-column"><h2>Explore services</h2><ul>{serviceItems.map((item) => <li key={item.id}><StorefrontLink to={item.url}>{item.title}</StorefrontLink></li>)}</ul></div><div className="mega-feature"><strong>Here to help</strong><p>Find answers, shipping information and member resources.</p><Link to="/pages/faq">Visit the help center →</Link></div></div>}
      </div>
      <div className="location-row shell-inner"><Link to="/pages/contact">⌖ &nbsp;Find a warehouse <span className="location-detail">· Open today</span> <span>›</span></Link><Link to="/pages/shipping">▦ &nbsp;Delivery to your area <span className="location-detail">· Set ZIP</span> <span>›</span></Link><Link to="/account/login">My lists</Link><Link to="/account/orders">Buy again</Link></div>
    </header>
  );
}

export function Footer({
  menu,
  policies,
  departments,
}: {
  readonly menu: Menu | null;
  readonly policies: readonly Policy[];
  readonly departments?: Menu | null;
}) {
  const menuUrls = new Set(flattenMenuUrls(menu?.items ?? []));
  const policyLinks = policies.filter((policy) => !menuUrls.has(policyPath(policy)));
  const links = menu?.items ?? [];
  const groups = [
    { title: 'About us', items: links.slice(0, 2) },
    { title: 'Membership', items: links.slice(2, 4) },
    { title: 'Customer service', items: links.slice(4, 6) },
    { title: 'Shop departments', items: departments?.items.flatMap(item => item.items) ?? [] },
    { title: 'Information', items: links.slice(6) },
  ];
  return <footer className="site-footer warehouse-footer">
    <div className="footer-utility shell-inner"><div><span className="footer-icon">?</span><div><strong>Need help?</strong><Link to="/pages/contact">Contact customer service →</Link></div></div><div><span className="footer-icon">⌖</span><div><strong>Find your nearest warehouse</strong><Link to="/pages/locations">Explore locations →</Link></div></div><div><span className="footer-icon">✉</span><div><strong>Stay in the loop</strong><button type="button" className="footer-inline-button" onClick={() => window.dispatchEvent(new Event('open-email-offers'))}>Sign up for email offers →</button></div></div></div>
    <nav className="footer-directory shell-inner" aria-label="Footer navigation">{groups.map(group => <div className="footer-group" key={group.title}><h2>{group.title}</h2><ul>{group.items.map(item => <li key={item.id}><StorefrontLink to={item.url}>{item.title}</StorefrontLink></li>)}</ul></div>)}</nav>
    <nav className="footer-extra shell-inner" aria-label="More customer information">{infoLinks.map(link => <Link key={link.url} to={link.url}>{link.title}</Link>)}</nav>
    <div className="footer-bottom shell-inner"><nav aria-label="Legal links"><Link to="/pages/site-map">Site map</Link>{policyLinks.map(policy => <Link key={policy.id} to={policyPath(policy)}>{policy.title}</Link>)}{legalLinks.filter(link => !["Site map", "Privacy policy", "Terms and conditions", "Returns policy", "Shipping policy"].includes(link.title)).map(link => <Link key={link.url} to={link.url}>{link.title}</Link>)}<button type="button" className="footer-inline-button" onClick={() => window.dispatchEvent(new Event('open-cookie-preferences'))}>Cookie settings</button></nav><p>© {new Date().getFullYear()} &nbsp; All rights reserved.</p></div>
  </footer>;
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
          <h2 id="cart-drawer-title">Cart</h2>
          <button type="button" className="secondary-button" ref={closeButtonRef} onClick={onClose}>
            Close
          </button>
        </div>
        {hasLines && cart ? (
          <div className="cart-drawer-body">
            <ul className="cart-lines">
              {cart.lines.nodes.map((line) => (
                <CartLineItem key={line.id} line={line} redirectTo={redirectTo} />
              ))}
            </ul>
            <CartSummary cart={cart} layout="drawer" redirectTo={redirectTo} />
            <Link className="cart-page-link" to="/cart">
              View cart page
            </Link>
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
        {line.merchandise.image && <Link className="cart-line-image" to={`/products/${line.merchandise.product.handle}`} aria-label={`View ${line.merchandise.product.title}`}><ImageFrame image={line.merchandise.image} altFallback={line.merchandise.product.title} /></Link>}
        <div className="cart-line-product-copy"><Link to={`/products/${line.merchandise.product.handle}`}>
          {line.merchandise.product.title}
        </Link>
        {variant ? <p className="muted">{variant}</p> : null}</div>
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
      <Link className="button-link" to="/checkout">
        Continue to checkout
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
  readonly children: ReactNode;
}) {
  if (to.startsWith('/')) return <Link to={to}>{children}</Link>;
  return <a href={to}>{children}</a>;
}

function flattenMenuUrls(items: readonly Menu['items'][number][]): string[] {
  return items.flatMap((item) => [item.url, ...flattenMenuUrls(item.items)]);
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
