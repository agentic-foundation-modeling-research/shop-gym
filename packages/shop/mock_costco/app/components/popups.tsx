import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Policy, Shop } from '~/lib/types';

const COOKIE_CONSENT_STORAGE_KEY = 'shopGymCookieConsentV1';
const SUBSCRIBE_POPUP_STORAGE_KEY = 'shopGymSubscribePopupDismissedV1';

type ActivePopup = 'checking' | 'cookie' | 'subscribe' | 'none';
type CookieChoice = 'accepted' | 'declined';

export function CustomerPopups({
  shop,
  policies,
}: {
  readonly shop: Shop;
  readonly policies: readonly Policy[];
}) {
  const [activePopup, setActivePopup] = useState<ActivePopup>('none');
  const location = useLocation();
  useEffect(() => {
    if (location.pathname !== '/') return;
    let dismissed = false;
    try { dismissed = Boolean(window.localStorage.getItem(SUBSCRIBE_POPUP_STORAGE_KEY)); } catch { /* storage is optional */ }
    if (dismissed) return;
    const timer = window.setTimeout(() => setActivePopup(current => current === 'none' ? 'subscribe' : current), 3500);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);
  const privacyPolicy = policies.find((policy) => policy.handle === 'privacy-policy') ?? null;

  useEffect(() => {
    // Privacy controls are available on demand from the footer, rather than
    // covering the shopping surface on the first visit.
    const openCookie = () => setActivePopup('cookie');
    const openSubscribe = () => setActivePopup('subscribe');
    window.addEventListener('open-cookie-preferences', openCookie);
    window.addEventListener('open-email-offers', openSubscribe);
    return () => {
      window.removeEventListener('open-cookie-preferences', openCookie);
      window.removeEventListener('open-email-offers', openSubscribe);
    };
  }, []);

  function chooseCookie(choice: CookieChoice) {
    writeStoredValue(COOKIE_CONSENT_STORAGE_KEY, choice);
    setActivePopup('none');
  }

  function dismissSubscribe(value = 'dismissed') {
    writeStoredValue(SUBSCRIBE_POPUP_STORAGE_KEY, value);
    setActivePopup('none');
  }

  if (activePopup === 'cookie') {
    return <CookieConsentPopup privacyPolicy={privacyPolicy} onChoice={chooseCookie} />;
  }

  if (activePopup === 'subscribe') {
    return <SubscribePopup shop={shop} onDismiss={dismissSubscribe} />;
  }

  return null;
}

function CookieConsentPopup({
  privacyPolicy,
  onChoice,
}: {
  readonly privacyPolicy: Policy | null;
  readonly onChoice: (choice: CookieChoice) => void;
}) {
  return (
    <section
      className="cookie-popup"
      // biome-ignore lint/a11y/useSemanticElements: non-modal popup rendered during SSR; <dialog> needs showModal()
      role="dialog"
      aria-labelledby="cookie-popup-title"
      aria-describedby="cookie-popup-description"
    >
      <div className="stack">
        <div>
          <h2 id="cookie-popup-title">Cookie preferences</h2>
          <p id="cookie-popup-description">
            We use essential cookies to keep cart and session features working. Optional cookies
            help remember storefront preferences.
          </p>
        </div>
        {privacyPolicy ? (
          <Link to={`/policies/${privacyPolicy.handle}`}>Privacy policy</Link>
        ) : null}
      </div>
      <div className="popup-actions">
        <button type="button" className="secondary-button" onClick={() => onChoice('declined')}>
          Decline optional
        </button>
        <button type="button" onClick={() => onChoice('accepted')}>
          Accept
        </button>
      </div>
    </section>
  );
}

function SubscribePopup({
  shop,
  onDismiss,
}: {
  readonly shop: Shop;
  readonly onDismiss: (value?: string) => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onDismiss('subscribed');
  }

  useEffect(() => {
    const activeElement = document.activeElement;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onDismiss();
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
  }, [onDismiss]);

  return (
    <div className="subscribe-popup">
      <button
        type="button"
        className="subscribe-backdrop"
        aria-label="Close subscribe popup"
        onClick={() => onDismiss()}
      />
      <section
        className="subscribe-dialog"
        // biome-ignore lint/a11y/useSemanticElements: popup rendered during SSR; <dialog> needs showModal()
        role="dialog"
        aria-modal="false"
        aria-labelledby="subscribe-popup-title"
        aria-describedby="subscribe-popup-description"
      >
        <div className="subscribe-dialog-header">
          <p className="eyebrow">{shop.name}</p>
          <button
            type="button"
            className="secondary-button"
            ref={closeButtonRef}
            onClick={() => onDismiss()}
          >
            Close
          </button>
        </div>
        <div className="stack">
          <h2 id="subscribe-popup-title">Sign up for email offers</h2>
          <p id="subscribe-popup-description">
            Get the latest offers and savings delivered to your inbox from
            {` ${shop.name}`}.
          </p>
        </div>
        <form className="subscribe-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email address"
              required
            />
          </label>
          <label>Membership number (optional)<input name="membershipNumber" type="text" placeholder="Membership number" /></label>
          <Link to="/pages/membership-information">Where can I find my membership number?</Link>
          <div className="popup-actions">
            <button type="submit">Sign up</button>
            <Link
              className="button-link secondary-button"
              to="/collections"
              onClick={() => onDismiss()}
            >
              No thanks
            </Link>
          </div>
        </form>
        <Link to="/policies/privacy-policy">Privacy policy</Link>
        <div className="popup-actions">
          <button type="button" className="text-button" onClick={() => onDismiss()}>
            No thanks
          </button>
        </div>
      </section>
    </div>
  );
}

function writeStoredValue(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The popup can still be dismissed for the current page view.
  }
}
