'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Bell, CheckCircle2, Heart, LogOut, MapPin, Package, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import type { Order, ShippingAddress } from '@/types/order';
import type { Product } from '@/types/product';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';

type Tab = 'profile' | 'orders' | 'addresses' | 'wishlist' | 'notifications';

function getCleanDisplayName(fullName?: string, username?: string): string {
  const raw = (fullName && fullName.trim()) ? fullName.trim() : (username || '');
  const cleaned = raw
    .replace(/_\d+$/g, '')
    .replace(/\d+/g, '')
    .replace(/[._-]+/g, ' ')
    .trim();
  if (!cleaned) return 'Member';
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export default function AccountPage() {
  const router = useRouter();
  const { user, logout, updateLocalProfile } = useAuth();
  const { wishlist } = useCart();

  const handleLogout = () => {
    logout();
    router.push('/login?loggedOut=1');
  };
  const [tab, setTab] = useState<Tab>('profile');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [flashSales, setFlashSales] = useState(true);
  const [newsletter, setNewsletter] = useState(false);

  // Full editable Profile Details state
  const existingAddr = user?.savedAddresses?.[0];
  const displayName = user ? getCleanDisplayName(user.fullName, user.username) : '';
  const [fullName, setFullName] = useState(displayName);
  const [phone, setPhone] = useState(user?.phone || existingAddr?.phone || '');
  const [address, setAddress] = useState(existingAddr?.line1 || '');
  const [city, setCity] = useState(existingAddr?.city || '');
  const [stateName, setStateName] = useState(existingAddr?.state || '');
  const [postalCode, setPostalCode] = useState(existingAddr?.postalCode || '');
  const [country, setCountry] = useState(existingAddr?.country || 'India');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    const addr = user.savedAddresses?.[0];
    setFullName(getCleanDisplayName(user.fullName, user.username));
    setPhone(user.phone || addr?.phone || '');
    setAddress(addr?.line1 || '');
    setCity(addr?.city || '');
    setStateName(addr?.state || '');
    setPostalCode(addr?.postalCode || '');
    setCountry(addr?.country || 'India');
  }, [user]);

  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`atelier_orders_user_${user.id}`);
      setOrders(raw ? (JSON.parse(raw) as Order[]) : []);
    } catch {
      setOrders([]);
    }
  }, [user?.id]);

  useEffect(() => {
    if (wishlist.length === 0) {
      setWishlistProducts([]);
      return;
    }
    const base = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
    fetch(`${base}/api/products?populate[images]=true&populate[category]=true&pagination[pageSize]=100`)
      .then((res) => res.json())
      .then((json) => {
        const list = (json?.data || []) as Product[];
        setWishlistProducts(list.filter((p) => wishlist.includes(p.slug)));
      })
      .catch(() => setWishlistProducts([]));
  }, [wishlist]);

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const updatedAddress: ShippingAddress = {
      fullName: fullName.trim(),
      email: user.email,
      phone: phone.trim(),
      line1: address.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
    };
    const otherAddresses = (user.savedAddresses || []).slice(1);
    updateLocalProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      savedAddresses: address.trim() ? [updatedAddress, ...otherAddresses] : user.savedAddresses,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  };

  if (!user) {
    return (
      <>
        <PageHeroBanner
          eyebrow="Member Dashboard"
          title="My Account"
          subtitle="Manage your profile, saved addresses, wishlist, and live order tracking."
          imageUrl="/images/blog-ceramics.webp"
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Account' }]}
        />
        <div className="container auth-shell">
          <div className="auth-split-card">
            <div className="auth-media-pane">
              <Image
                src="/images/blog-lighting.webp"
                alt="Minimalist architectural interior with warm brass desk lamp"
                width={960}
                height={1080}
                priority
                sizes="(max-width: 860px) 100vw, 520px"
              />
              <div className="auth-media-scrim" aria-hidden="true" />
              <div className="auth-media-caption">
                <span className="auth-media-eyebrow">Private Member Space</span>
                <p className="auth-media-title">Calm living, effortlessly organized.</p>
                <p className="auth-media-copy">
                  Your private wishlist, delivery addresses, and live order updates stay synced to your account.
                </p>
              </div>
            </div>

            <div className="auth-card">
              <div>
                <span className="eyebrow">Account Access</span>
                <h2 className="auth-card-title">Sign in to your dashboard</h2>
              </div>
              <p className="category-desc">
                Access your personal cart, saved wishlist cards, address book, and real-time order tracking.
              </p>
              <ul className="auth-perks">
                <li><CheckCircle2 size={15} /> Private cart &amp; wishlist isolated per account</li>
                <li><CheckCircle2 size={15} /> Live WebSocket order status &amp; email updates</li>
                <li><CheckCircle2 size={15} /> Express checkout with saved delivery details</li>
              </ul>
              <Button href="/login" variant="primary" size="lg" fullWidth>
                Sign In
              </Button>
              <Button href="/register" variant="outline" size="lg" fullWidth>
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeroBanner
        eyebrow="Member Dashboard"
        title={`Welcome, ${displayName}`}
        subtitle="Manage your profile details, delivery addresses, saved wishlist, and live order tracking."
        imageUrl="/images/blog-ceramics.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Account' }]}
      />

      <div className="container account-layout">
        <nav className="account-nav" aria-label="Account sections">
          <button
            type="button"
            className={`account-nav-btn ${tab === 'profile' ? 'account-nav-btn-active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <User size={16} /> Profile Details
          </button>
          <button
            type="button"
            className={`account-nav-btn ${tab === 'orders' ? 'account-nav-btn-active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <Package size={16} /> Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`account-nav-btn ${tab === 'addresses' ? 'account-nav-btn-active' : ''}`}
            onClick={() => setTab('addresses')}
          >
            <MapPin size={16} /> Saved Addresses
          </button>
          <button
            type="button"
            className={`account-nav-btn ${tab === 'wishlist' ? 'account-nav-btn-active' : ''}`}
            onClick={() => setTab('wishlist')}
          >
            <Heart size={16} /> Wishlist ({wishlist.length})
          </button>
          <button
            type="button"
            className={`account-nav-btn ${tab === 'notifications' ? 'account-nav-btn-active' : ''}`}
            onClick={() => setTab('notifications')}
          >
            <Bell size={16} /> Notifications
          </button>
          <button type="button" className="account-nav-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </nav>

        <section className="account-panel">
          {tab === 'profile' ? (
            <>
              <h2 className="account-panel-title">Profile Details</h2>
              {profileSaved ? (
                <div className="notice-banner notice-banner-success" role="status">
                  Your profile and delivery address details have been saved.
                </div>
              ) : null}

              <form onSubmit={handleProfileSave} className="auth-form">
                <div className="form-grid-2">
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-name">
                      Full Name
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      required
                      className="form-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-email">
                      Email Address
                    </label>
                    <input
                      id="acc-email"
                      type="email"
                      readOnly
                      className="form-input"
                      value={user.email}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-phone">
                      Phone Number
                    </label>
                    <input
                      id="acc-phone"
                      type="tel"
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-country">
                      Country
                    </label>
                    <input
                      id="acc-country"
                      type="text"
                      className="form-input"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="India"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="acc-address">
                    Street Address
                  </label>
                  <input
                    id="acc-address"
                    type="text"
                    className="form-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat No., Street, Landmark"
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-city">
                      City
                    </label>
                    <input
                      id="acc-city"
                      type="text"
                      className="form-input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter your city"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-state">
                      State
                    </label>
                    <input
                      id="acc-state"
                      type="text"
                      className="form-input"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Enter your state"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="acc-pincode">
                      Pin Code / Postal Code
                    </label>
                    <input
                      id="acc-pincode"
                      type="text"
                      className="form-input"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="e.g. 400001"
                    />
                  </div>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary">
                    Save Profile Details
                  </button>
                </div>
              </form>
            </>
          ) : null}

          {tab === 'wishlist' ? (
            <>
              <h2 className="account-panel-title">Saved Wishlist</h2>
              {wishlist.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">No saved items yet</p>
                  <p className="empty-state-copy">
                    Tap the heart icon on any product to view your favorites right here.
                  </p>
                  <Button href="/shop" variant="primary" size="sm">
                    Browse Shop
                  </Button>
                </div>
              ) : wishlistProducts.length === 0 ? (
                <p className="category-desc">Loading your saved wishlist items…</p>
              ) : (
                <div className="catalog-product-grid">
                  {wishlistProducts.map((product) => (
                    <ProductCard key={product.slug} product={product} />
                  ))}
                </div>
              )}
            </>
          ) : null}

          {tab === 'orders' ? (
            <>
              <h2 className="account-panel-title">Order History</h2>
              {orders.length === 0 ? (
                <p className="category-desc">You have not placed any orders yet.</p>
              ) : (
                orders.map((order) => (
                  <div key={order.orderNumber} className="account-order-row">
                    <div>
                      <p className="drawer-item-title">{order.orderNumber}</p>
                      <p className="drawer-item-sub">
                        {order.items.length} item(s) · {order.orderStatus}
                      </p>
                    </div>
                    <div className="toolbar-controls">
                      <span className="price-current">{formatPrice(order.totalAmount)}</span>
                      <Button href={`/order/${order.orderNumber}`} variant="outline" size="sm">
                        Track Live
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </>
          ) : null}

          {tab === 'addresses' ? (
            <>
              <h2 className="account-panel-title">Saved Addresses</h2>
              <div className="address-grid">
                {(user.savedAddresses || []).length === 0 ? (
                  <p className="category-desc">
                    Save your address inside Profile Details and it will appear here for fast checkout.
                  </p>
                ) : (
                  user.savedAddresses?.map((addr, idx) => (
                    <div key={`${addr.line1}-${idx}`} className="address-card">
                      <strong>{addr.fullName}</strong>
                      <p>{addr.line1}</p>
                      <p>
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p>{addr.country}</p>
                      {addr.phone ? <p>{addr.phone}</p> : null}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : null}

          {tab === 'notifications' ? (
            <>
              <h2 className="account-panel-title">Notification Preferences</h2>
              <div className="auth-form">
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={orderUpdates}
                    onChange={(e) => setOrderUpdates(e.target.checked)}
                  />
                  <span>Real-time order milestone alerts</span>
                </label>
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={flashSales}
                    onChange={(e) => setFlashSales(e.target.checked)}
                  />
                  <span>Flash sale &amp; low-stock alerts</span>
                </label>
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                  />
                  <span>Monthly studio editorial dispatch</span>
                </label>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
