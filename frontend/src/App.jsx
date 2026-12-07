import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Store,
  Compass,
  Bell,
  Shield,
  LogOut,
  LogIn,
  Languages,
  Radio,
  Package
} from 'lucide-react';
import { api, getToken, setToken } from './api';
import { translations } from './i18n';
import CampusMap from './components/CampusMap';
import ListingCard from './components/ListingCard';
import ListingDetailModal from './components/ListingDetailModal';
import SellerDashboard from './components/SellerDashboard';
import AdminConsole from './components/AdminConsole';
import MyActivityView from './components/MyActivityView';
import AuthModal from './components/AuthModal';

const CATEGORIES = ['all', 'Food Stall', 'Pop-up Booth', 'Store', 'Individual Seller', 'Second-hand', 'Handmade'];

export default function App() {
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  const [activeTab, setActiveTab] = useState('discover'); // 'discover' | 'seller' | 'activity' | 'admin'
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  const [landmarks, setLandmarks] = useState([]);
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [radiusMeters, setRadiusMeters] = useState(0); // 0 = All UMS
  const [buyerLocation, setBuyerLocation] = useState({
    lat: 6.0367,
    lng: 116.1186,
    label: 'Dewan Canselor'
  });
  const [gpsStatus, setGpsStatus] = useState('idle');

  const [selectedListing, setSelectedListing] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Load landmarks & restore session
  useEffect(() => {
    api.getLandmarks().then((r) => setLandmarks(r.landmarks || [])).catch(() => {});
    if (getToken()) {
      api
        .me()
        .then((r) => setUser(r.user))
        .catch(() => setToken(null));
    }
  }, []);

  const fetchListings = useCallback(async () => {
    try {
      const res = await api.getListings({
        mode: modeFilter,
        category: categoryFilter,
        q: searchQ,
        lat: buyerLocation.lat,
        lng: buyerLocation.lng,
        radiusMeters: radiusMeters > 0 ? radiusMeters : ''
      });
      setListings(res.listings || []);
      setSelectedListing((prev) =>
        prev ? (res.listings || []).find((x) => x.id === prev.id) || null : null
      );
    } catch {
      // ignore transient errors during polling
    }
  }, [modeFilter, categoryFilter, searchQ, buyerLocation, radiusMeters]);

  const fetchUserActivity = useCallback(async () => {
    if (!user) {
      setReservations([]);
      setEnquiries([]);
      setNotifications([]);
      return;
    }
    try {
      const [r1, r2, r3] = await Promise.all([
        api.getReservations(),
        api.getEnquiries(),
        api.getNotifications()
      ]);
      setReservations(r1.reservations || []);
      setEnquiries(r2.enquiries || []);
      setNotifications(r3.notifications || []);
    } catch {
      // ignore
    }
  }, [user]);

  const refreshAll = useCallback(() => {
    fetchListings();
    fetchUserActivity();
  }, [fetchListings, fetchUserActivity]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Near-real-time stock & expiry polling (FR-STOCK-02 / NFR-PERF-04)
  useEffect(() => {
    const timer = setInterval(refreshAll, 8000);
    return () => clearInterval(timer);
  }, [refreshAll]);

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS not supported by this browser. Pick a UMS landmark instead.', 'error');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBuyerLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Live GPS'
        });
        setGpsStatus('ready');
        showToast('Updated to your live GPS coordinates!');
      },
      () => {
        setGpsStatus('denied');
        showToast('Location permission denied — using UMS Campus center.', 'error');
      },
      { timeout: 6000 }
    );
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
    showToast('Signed out.');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-[500] border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lagoon-600 font-extrabold text-white shadow-sm">
              V2U
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-ink">Vendor2U</span>
                <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 sm:inline-block">
                  {t.noSsmBadge}
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">{t.appTagline}</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full bg-slate-100 p-1 md:flex">
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'discover' ? 'bg-white text-ink shadow-sm' : 'text-slate-600 hover:text-ink'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-lagoon-600" />
              {t.discover}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seller')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'seller' ? 'bg-white text-ink shadow-sm' : 'text-slate-600 hover:text-ink'
              }`}
            >
              <Store className="h-3.5 w-3.5 text-emerald-600" />
              {t.sellerStudio}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'activity' ? 'bg-white text-ink shadow-sm' : 'text-slate-600 hover:text-ink'
              }`}
            >
              <Bell className="h-3.5 w-3.5 text-amber-600" />
              {t.orders}
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'admin' ? 'bg-white text-ink shadow-sm' : 'text-slate-600 hover:text-ink'
              }`}
            >
              <Shield className="h-3.5 w-3.5 text-slate-600" />
              {t.admin}
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ms' : 'en')}
              title="Switch EN / BM"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Languages className="h-3.5 w-3.5 text-lagoon-600" />
              <span>{lang.toUpperCase()}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden text-right sm:block">
                  <div className="text-xs font-bold text-ink">{user.name}</div>
                  <div className="text-[10px] font-semibold uppercase text-lagoon-700">{user.role}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t.signOut}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-lagoon-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-lagoon-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 pb-24 md:pb-6">
        {activeTab === 'discover' && (
          <div className="space-y-4">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium text-ink placeholder:text-slate-400 focus:border-lagoon-600 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Mode Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: t.allModes, icon: null },
                  { id: 'live', label: t.liveMarket, icon: Radio },
                  { id: 'passive', label: t.passiveMarket, icon: Package }
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModeFilter(m.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        modeFilter === m.id
                          ? 'bg-ink text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5" />}
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* Category, Location & Radius */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === 'all' ? t.allCategories : c}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-lagoon-600" />
                  <select
                    value={buyerLocation.label}
                    onChange={(e) => {
                      const lm = landmarks.find((x) => x.short === e.target.value);
                      if (lm) setBuyerLocation({ lat: lm.lat, lng: lm.lng, label: lm.short });
                    }}
                    className="bg-transparent font-semibold text-ink focus:outline-none"
                  >
                    {landmarks.map((lm) => (
                      <option key={lm.id} value={lm.short}>
                        Near {lm.short}
                      </option>
                    ))}
                  </select>
                </div>

                <select
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700"
                >
                  <option value={0}>{t.radiusAll}</option>
                  <option value={300}>≤ 300m</option>
                  <option value={500}>≤ 500m</option>
                  <option value={1000}>≤ 1km</option>
                </select>
              </div>
            </div>

            {/* Split Map + Feed */}
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Interactive UMS Map */}
              <div className="h-[340px] lg:sticky lg:top-20 lg:col-span-7 lg:h-[calc(100vh-11rem)]">
                <CampusMap
                  listings={listings}
                  buyerLocation={buyerLocation}
                  radiusMeters={radiusMeters}
                  selectedListingId={selectedListing?.id}
                  onSelectListing={(l) => setSelectedListing(l)}
                  onRequestGps={handleRequestGps}
                  gpsStatus={gpsStatus}
                />
              </div>

              {/* Dual-Mode Listing Feed */}
              <div className="space-y-3 lg:col-span-5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {listings.length} Active Campus Listings
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700">● Live sync 8s</span>
                </div>

                {listings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="text-sm font-bold text-ink">No listings match your filter</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try expanding your radius or clearing the search keyword.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQ('');
                        setModeFilter('all');
                        setCategoryFilter('all');
                        setRadiusMeters(0);
                      }}
                      className="mt-3 rounded-xl bg-lagoon-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  listings.map((l) => (
                    <ListingCard
                      key={l.id}
                      listing={l}
                      isSelected={selectedListing?.id === l.id}
                      onSelect={(item) => setSelectedListing(item)}
                      t={t}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'seller' && (
          <SellerDashboard
            user={user}
            landmarks={landmarks}
            listings={listings}
            reservations={reservations}
            enquiries={enquiries}
            onRefresh={refreshAll}
            onUserUpdate={setUser}
            onToast={showToast}
          />
        )}

        {activeTab === 'activity' && (
          <MyActivityView
            user={user}
            reservations={reservations}
            enquiries={enquiries}
            notifications={notifications}
            onRefresh={refreshAll}
          />
        )}

        {activeTab === 'admin' && (
          <AdminConsole user={user} listings={listings} onRefresh={refreshAll} onToast={showToast} />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-[500] flex items-center justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur md:hidden">
        {[
          { id: 'discover', label: t.discover, icon: Compass },
          { id: 'seller', label: t.sellerStudio, icon: Store },
          { id: 'activity', label: t.orders, icon: Bell, badge: unreadCount },
          { id: 'admin', label: t.admin, icon: Shield }
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-bold ${
                active ? 'text-lagoon-700' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute right-1 top-0 rounded-full bg-rose-600 px-1.5 text-[9px] font-extrabold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Listing Detail Modal */}
      <ListingDetailModal
        listing={selectedListing}
        user={user}
        onClose={() => setSelectedListing(null)}
        onRequireAuth={() => setAuthOpen(true)}
        onRefresh={refreshAll}
        onToast={showToast}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          setUser(u);
          refreshAll();
        }}
        onToast={showToast}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 z-[1200] -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-xl md:bottom-6 ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-ink'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
