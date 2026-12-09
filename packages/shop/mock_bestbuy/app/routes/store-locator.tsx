import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import locatorStyles from '~/styles/locator.css?url';

export function links() { return [{ rel: 'stylesheet', href: locatorStyles }]; }

export function meta() { return [{ title: 'Find a store' }]; }

const stores = [
  { name: 'Central Store', area: 'Central District', distance: '1.8', hours: 'Open until 8 PM', number: '101' },
  { name: 'Northside Store', area: 'North District', distance: '3.4', hours: 'Open until 9 PM', number: '102' },
  { name: 'West End Store', area: 'West District', distance: '5.2', hours: 'Open until 8 PM', number: '103' },
  { name: 'Eastside Store', area: 'East District', distance: '7.1', hours: 'Open until 9 PM', number: '104' },
  { name: 'Southgate Store', area: 'South District', distance: '8.6', hours: 'Open until 8 PM', number: '105' },
  { name: 'Lakeside Store', area: 'Lakeside District', distance: '10.3', hours: 'Open until 8 PM', number: '106' },
  { name: 'Hillcrest Store', area: 'Hill District', distance: '12.7', hours: 'Open until 9 PM', number: '107' },
  { name: 'Parkway Store', area: 'Park District', distance: '14.2', hours: 'Open until 8 PM', number: '108' },
  { name: 'Riverside Store', area: 'River District', distance: '16.5', hours: 'Open until 8 PM', number: '109' },
  { name: 'Midtown Store', area: 'Midtown District', distance: '18.1', hours: 'Open until 9 PM', number: '110' },
  { name: 'Southwest Store', area: 'Southwest District', distance: '20.4', hours: 'Open until 8 PM', number: '111' },
  { name: 'Northeast Store', area: 'Northeast District', distance: '22.0', hours: 'Open until 8 PM', number: '112' },
  { name: 'Valley Store', area: 'Valley District', distance: '24.7', hours: 'Open until 9 PM', number: '113' },
  { name: 'Harbor Store', area: 'Harbor District', distance: '26.2', hours: 'Open until 8 PM', number: '114' },
  { name: 'Uptown Store', area: 'Uptown District', distance: '28.3', hours: 'Open until 8 PM', number: '115' },
];
const categories = ['Computers & tablets', 'Computer accessories', 'Headphones', 'Home theater', 'Televisions', 'Video games', 'Small appliances', 'Cameras', 'Smart home'];
const services = ['Device repair & support', 'Installation services', 'Trade-in available', 'Product demos', 'Outlet deals', 'Premium home theater', 'Partner experience shops', 'Authorized device service'];

export default function StoreLocator() {
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('your area');
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('');
  const [chosenCategory, setChosenCategory] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftServices, setDraftServices] = useState<string[]>([]);
  const [activeServices, setActiveServices] = useState<string[]>([]);
  const [details, setDetails] = useState<string | null>(null);
  useEffect(() => { setSelected(window.sessionStorage.getItem('selectedStore')); }, []);
  const ordered = [...stores].sort((a, b) => (a.name === selected ? -1 : b.name === selected ? 1 : 0));
  const suggestions = category && category !== chosenCategory ? categories.filter(item => item.toLowerCase().includes(category.toLowerCase())).slice(0, 5) : [];
  function selectStore(name: string) {
    setSelected(name);
    setMessage(`${name} is now your store.`);
    window.sessionStorage.setItem('selectedStore', name);
    window.dispatchEvent(new Event('storage'));
  }
  return <div className="page-width locator-page">
    <nav className="locator-back" aria-label="Breadcrumb"><Link to="/">Home</Link><span> / </span> Find a store</nav>
    <div className="locator-intro"><p className="eyebrow">Shop nearby</p><h1>Find a store</h1><p>Discover nearby stores, pickup options and services. Choose a location to make it your store.</p></div>
    <div className="locator-layout">
      <div className="locator-main">
        <section className="locator-search-panel" aria-label="Search for stores">
          <h2>Find stores near {area}</h2>
          <form className="locator-form" onSubmit={event => { event.preventDefault(); if (location.trim()) { setArea(location.trim()); setMessage(`Showing stores near ${location.trim()}.`); } else setMessage('Enter a city, state, or ZIP code.'); }}>
            <label htmlFor="locator-location">City, state or ZIP code<input id="locator-location" placeholder="Enter city, state or ZIP code" value={location} onChange={event => setLocation(event.target.value)} /></label>
            <button type="submit">Update</button>
          </form>
          <button type="button" className="text-button locator-current" onClick={() => { if (!navigator.geolocation) { setMessage('Current location is unavailable. Enter a city, state, or ZIP code instead.'); return; } navigator.geolocation.getCurrentPosition(() => setMessage('Showing stores near your current location.'), () => setMessage('Current location is unavailable. Enter a city, state, or ZIP code instead.'), { timeout: 4000 }); }}>⌖ Use my current location</button>
          {message && <p className="locator-message" role="status">{message}</p>}
        </section>
        <section className="locator-availability" aria-label="Search by category">
          <h2>Find stores with what you need <span title="Search categories to find nearby shopping options" aria-label="Information about category availability">ⓘ</span></h2>
          <p>Search for a category to explore shopping options at local stores.</p>
          <div className="locator-category-wrap"><label htmlFor="locator-category">Product category</label><div className="locator-category-input"><span aria-hidden="true">⌕</span><input id="locator-category" autoComplete="off" placeholder="Search a category" value={category} onChange={event => { setCategory(event.target.value); setChosenCategory(''); }} /></div>{suggestions.length > 0 && <ul className="locator-suggestions" aria-label="Category suggestions">{suggestions.map(item => <li key={item}><button type="button" onClick={() => { setCategory(item); setChosenCategory(item); }}>{item}</button></li>)}</ul>}</div>
        </section>
        <section className="locator-list" aria-label="Store locations">
          <div className="locator-list-head"><div><h2>Nearby stores</h2><p>{stores.length} locations near {area}{chosenCategory ? ` · ${chosenCategory}` : ''}</p></div><button type="button" className="secondary-button" onClick={() => { setDraftServices(activeServices); setFilterOpen(true); }}>⚙ Filter by services{activeServices.length ? ` (${activeServices.length})` : ''}</button></div>
          {activeServices.length > 0 && <p className="locator-filter-note">Showing stores with selected services: {activeServices.join(', ')}. <button type="button" className="text-button" onClick={() => setActiveServices([])}>Clear filters</button></p>}
          <div className="locator-results">{ordered.map((store, index) => <article className={`locator-card${selected === store.name ? ' is-selected' : ''}`} key={store.number}>
            <div className="locator-rank">{index + 1}</div><div className="locator-card-body">{selected === store.name && <span className="locator-selected">✓ Your store</span>}<div className="locator-card-top"><h3><button type="button" className="text-button" onClick={() => setDetails(details === store.number ? null : store.number)} aria-expanded={details === store.number}>{store.name}</button></h3><span>{store.distance} mi</span></div>
            <p className="locator-address">Store #{store.number}<br />{Number(store.number) * 10} Market Street<br />{store.area}, Region 00000</p>
            <p className="locator-hours"><span aria-hidden="true">●</span> {store.hours}</p>
            <div className="locator-card-actions"><button type="button" className="text-button" onClick={() => setDetails(details === store.number ? null : store.number)}>{details === store.number ? 'Hide details' : 'Store details →'}</button>{selected === store.name ? <strong>Your store</strong> : <button type="button" className="secondary-button" onClick={() => selectStore(store.name)}>Make This Your Store</button>}</div>
            {details === store.number && <div className="locator-detail"><strong>At this location</strong><p>Shop in store, pick up eligible orders and get help with your devices. Services and hours may vary.</p><Link to="/pages/support">Explore services →</Link></div>}
            </div></article>)}</div>
        </section>
      </div>
      <aside className="locator-map" aria-label="Map of nearby stores"><div className="locator-map-head"><strong>Stores near {area}</strong><span>{stores.length} locations</span></div><div className="locator-map-art"><div className="locator-road road-one"/><div className="locator-road road-two"/><div className="locator-road road-three"/>{stores.slice(0, 5).map((store, i) => <button type="button" key={store.number} className={`locator-map-pin pin-${i + 1}`} onClick={() => setDetails(store.number)} aria-label={`Show ${store.name} details`}>{i + 1}</button>)}</div><p>Map preview · Select a store from the list to see details.</p></aside>
    </div>
    {filterOpen && <div className="locator-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setFilterOpen(false); }}><section className="locator-modal" role="dialog" aria-modal="true" aria-labelledby="locator-filter-title"><div className="locator-modal-head"><h2 id="locator-filter-title">Filter by services</h2><button type="button" className="text-button" aria-label="Close filters" onClick={() => setFilterOpen(false)}>✕</button></div><p>Find stores with the services you need.</p><div className="locator-service-grid">{services.map(service => <label key={service}><input type="checkbox" checked={draftServices.includes(service)} onChange={event => setDraftServices(event.target.checked ? [...draftServices, service] : draftServices.filter(item => item !== service))}/>{service}</label>)}</div><div className="locator-modal-actions"><button type="button" className="text-button" onClick={() => setDraftServices([])}>Clear all</button><button type="button" className="secondary-button" onClick={() => setFilterOpen(false)}>Cancel</button><button type="button" onClick={() => { setActiveServices(draftServices); setFilterOpen(false); }}>Show results</button></div></section></div>}
  </div>;
}
