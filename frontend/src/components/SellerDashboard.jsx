import React, { useState } from 'react';
import {
  Radio,
  Sparkles,
  Trash2,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Edit3,
  Minus,
  AlertTriangle,
  EyeOff,
  VolumeX
} from 'lucide-react';
import { api } from '../api';
import { formatCountdown, formatRelativeTime } from '../i18n';
import { getEffectiveItems } from '../../../shared/stallUtils';

const CATEGORIES = ['Food Stall', 'Pop-up Booth', 'Store', 'Individual Seller', 'Second-hand', 'Handmade'];

export default function SellerDashboard({
  user,
  landmarks,
  listings,
  reservations,
  onRefresh,
  onUserUpdate,
  onToast,
  t
}) {
  const [showForm, setShowForm] = useState(null); // null | 'live' | 'passive' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Food Stall');
  const [price, setPrice] = useState('5.00');
  const [landmarkId, setLandmarkId] = useState('anjung');
  const [locationName, setLocationName] = useState('');
  const [locationNotes, setLocationNotes] = useState('');
  const [operatingHours, setOperatingHours] = useState('12:00 PM – 3:30 PM');
  const [durationMinutes, setDurationMinutes] = useState(180);
  const [stockStatus, setStockStatus] = useState('Available');
  const [busy, setBusy] = useState(false);

  const [boostTarget, setBoostTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [moveLandmarkId, setMoveLandmarkId] = useState('fki');

  // Item Editor state (FR-ITEM-02..05)
  const [newItemForListing, setNewItemForListing] = useState(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('5.00');
  const [newItemStock, setNewItemStock] = useState(10);
  const [editingItem, setEditingItem] = useState(null); // { listingId, itemId, name, price }

  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="text-base font-bold text-ink">Sign in to access Seller Studio</h3>
        <p className="mt-1 text-xs text-slate-500">
          List for free with 0% commission and no SSM registration required.
        </p>
      </div>
    );
  }

  if (user.role === 'buyer') {
    return (
      <div className="rounded-3xl border border-lagoon-200 bg-lagoon-50/50 p-8 text-center">
        <h3 className="text-base font-extrabold text-ink">Want to sell on campus?</h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
          Switch your profile to a Campus Seller account in one click. Free listings, no SSM required, and instant stock updates.
        </p>
        <button
          type="button"
          onClick={async () => {
            const res = await api.updateProfile({ role: 'seller' });
            onUserUpdate(res.user);
            onToast('You are now a Campus Seller!');
          }}
          className="mt-4 rounded-xl bg-lagoon-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-lagoon-700"
        >
          Activate Seller Mode (Free)
        </button>
      </div>
    );
  }

  const myListings = listings.filter((l) => l.sellerId === user.id);
  const myReservations = reservations.filter((r) => r.sellerId === user.id);

  const openCreate = (mode) => {
    setShowForm(mode);
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory(mode === 'live' ? 'Food Stall' : 'Second-hand');
    setPrice('5.00');
    setLandmarkId('anjung');
    setLocationName('');
    setLocationNotes('');
    setOperatingHours(mode === 'live' ? '12:00 PM – 3:30 PM' : 'Weekdays 2:00 PM – 5:00 PM');
    setDurationMinutes(180);
    setStockStatus('Available');
  };

  const openEdit = (l) => {
    setShowForm('edit');
    setEditingId(l.id);
    setTitle(l.title);
    setDescription(l.description);
    setCategory(l.category);
    setPrice(String(l.price));
    setLandmarkId(l.landmarkId || 'anjung');
    setLocationName(l.locationName);
    setLocationNotes(l.locationNotes || '');
    setOperatingHours(l.operatingHours || '');
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const lm = landmarks.find((x) => x.id === landmarkId);
      if (showForm === 'edit') {
        await api.updateListing(editingId, {
          title,
          description,
          category,
          price: parseFloat(price),
          locationName: locationName || lm?.name,
          locationNotes,
          operatingHours
        });
        onToast('Listing updated!');
      } else {
        await api.createListing({
          mode: showForm,
          title,
          description,
          category,
          price: parseFloat(price),
          landmarkId,
          locationName: locationName || lm?.name,
          locationNotes,
          operatingHours,
          durationMinutes: showForm === 'live' ? Number(durationMinutes) : null,
          stockStatus
        });
        onToast(showForm === 'live' ? 'Live pin published on UMS map!' : 'Passive listing published!');
      }
      setShowForm(null);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddItem = async (e, listingId) => {
    e.preventDefault();
    try {
      await api.addItem(listingId, {
        name: newItemName,
        price: parseFloat(newItemPrice),
        stock: parseInt(newItemStock, 10)
      });
      onToast(`Added item "${newItemName}"`);
      setNewItemForListing(null);
      setNewItemName('');
      setNewItemPrice('5.00');
      setNewItemStock(10);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleAdjustStock = async (listingId, itemId, delta) => {
    try {
      const res = await api.adjustItemStock(listingId, itemId, delta);
      if (res.warning) onToast(res.warning, 'error');
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleToggleItemAvailability = async (listingId, item) => {
    try {
      await api.updateItem(listingId, item.id, { isAvailable: !item.isAvailable });
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleDeleteItem = async (listingId, item) => {
    if (!window.confirm(`Remove "${item.name}" from this stall?`)) return;
    try {
      await api.deleteItem(listingId, item.id);
      onToast(`Removed "${item.name}"`);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleSaveItemEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      await api.updateItem(editingItem.listingId, editingItem.itemId, {
        name: editingItem.name,
        price: parseFloat(editingItem.price)
      });
      onToast('Item updated!');
      setEditingItem(null);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleBoost = async (tier) => {
    if (!boostTarget) return;
    try {
      const res = await api.boostListing(boostTarget.id, tier);
      onToast(res.message);
      setBoostTarget(null);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleMove = async () => {
    if (!moveTarget) return;
    const lm = landmarks.find((x) => x.id === moveLandmarkId);
    if (!lm) return;
    try {
      await api.updateLocation(moveTarget.id, {
        landmarkId: lm.id,
        locationName: lm.name,
        lat: lm.lat,
        lng: lm.lng
      });
      onToast(`Pin moved to ${lm.short}!`);
      setMoveTarget(null);
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
            0% Commission · No SSM Required
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-ink">Seller Studio — {user.name}</h2>
          <p className="text-xs text-slate-500">
            Manage itemised stalls, update per-item stock in real time, and handle pre-orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openCreate('live')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Radio className="h-4 w-4" />
            Check In & Go Live
          </button>
          <button
            type="button"
            onClick={() => openCreate('passive')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Post Passive Item
          </button>
        </div>
      </div>

      {/* Create / Edit Listing Form */}
      {showForm && (
        <form onSubmit={handleSubmitForm} className="space-y-4 rounded-3xl border border-lagoon-200 bg-white p-5 shadow-md">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-ink">
              {showForm === 'live'
                ? 'Check In & Publish Live Map Pin'
                : showForm === 'passive'
                  ? 'Create Persistent Passive Listing'
                  : 'Edit Listing'}
            </h3>
            <button type="button" onClick={() => setShowForm(null)} className="text-xs font-semibold text-slate-500">
              Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Stall / Listing Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pandan Kaya Waffle & Iced Milo"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Starting Item Price (RM)</label>
              <input
                type="number"
                step="0.50"
                min="0.50"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {showForm === 'live' ? 'UMS Check-in Landmark' : 'UMS Meetup Point'}
              </label>
              <select
                value={landmarkId}
                onChange={(e) => setLandmarkId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {landmarks.map((lm) => (
                  <option key={lm.id} value={lm.id}>
                    {lm.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Specific Spot / Notes</label>
              <input
                type="text"
                value={locationNotes}
                onChange={(e) => setLocationNotes(e.target.value)}
                placeholder="e.g. Near FKI staircase, blue table"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            {showForm === 'live' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Operating Duration</label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value={60}>1 Hour</option>
                    <option value={120}>2 Hours</option>
                    <option value={180}>3 Hours</option>
                    <option value={240}>4 Hours</option>
                    <option value={360}>6 Hours</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Initial Stock Status</label>
                  <select
                    value={stockStatus}
                    onChange={(e) => setStockStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="Available">Available</option>
                    <option value="Low Stock">Low Stock</option>
                  </select>
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe flavours, condition, or meetup instructions..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-lagoon-600 px-5 py-2 text-xs font-bold text-white hover:bg-lagoon-700"
            >
              {busy ? 'Publishing...' : showForm === 'edit' ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      )}

      {/* My Active & Moderated Listings */}
      <section className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Your Stalls ({myListings.length}/8 limit)
        </h3>

        {myListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
            You have no active listings yet. Click &quot;Check In &amp; Go Live&quot; above to drop a pin!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myListings.map((l) => {
              const modState = l.moderation?.state || 'Active';
              const isSuspended = modState === 'Suspended';
              const items = getEffectiveItems(l);

              return (
                <div key={l.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              l.mode === 'live' ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {l.mode}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {l.stockStatus}
                          </span>
                          {l.isBoosted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-ink">
                              <Sparkles className="h-2.5 w-2.5" /> {l.boostTier}
                            </span>
                          )}
                          {modState === 'Hidden' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                              <EyeOff className="h-2.5 w-2.5" /> Hidden
                            </span>
                          )}
                          {modState === 'Muted' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                              <VolumeX className="h-2.5 w-2.5" /> Muted
                            </span>
                          )}
                          {isSuspended && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                              <AlertTriangle className="h-2.5 w-2.5" /> Suspended
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-ink">{l.title}</h4>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-lagoon-600" />
                          <span>{l.locationName}</span>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-ink">{l.priceLabel}</span>
                    </div>

                    {l.moderation?.reason && modState !== 'Active' && (
                      <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900">
                        <b>Moderator note:</b> {l.moderation.reason}
                      </div>
                    )}

                    {/* Item Editor (FR-ITEM-02..05, UI-11) */}
                    <div className="mt-3 space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          {t?.itemsEditorTitle || 'Stall Items'} ({items.length}/20)
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-400">
                            {formatRelativeTime(l.lastUpdatedAt)}
                          </span>
                          {!isSuspended && (
                            <button
                              type="button"
                              onClick={() => setNewItemForListing(newItemForListing === l.id ? null : l.id)}
                              className="inline-flex items-center gap-0.5 rounded-lg bg-lagoon-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-lagoon-700"
                            >
                              <Plus className="h-3 w-3" /> Add Item
                            </button>
                          )}
                        </div>
                      </div>

                      {newItemForListing === l.id && (
                        <form onSubmit={(e) => handleAddItem(e, l.id)} className="grid grid-cols-12 gap-1.5 rounded-xl border border-lagoon-200 bg-white p-2">
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={60}
                            placeholder="Item name"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            className="col-span-6 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="0.50"
                            min="0.10"
                            required
                            placeholder="RM"
                            value={newItemPrice}
                            onChange={(e) => setNewItemPrice(e.target.value)}
                            className="col-span-3 rounded-lg border border-slate-300 px-2 py-1 font-mono text-xs"
                          />
                          <input
                            type="number"
                            min="0"
                            max="999"
                            required
                            placeholder="Qty"
                            value={newItemStock}
                            onChange={(e) => setNewItemStock(e.target.value)}
                            className="col-span-3 rounded-lg border border-slate-300 px-2 py-1 font-mono text-xs"
                          />
                          <div className="col-span-12 flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setNewItemForListing(null)}
                              className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-500"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="rounded-lg bg-lagoon-600 px-3 py-1 text-[11px] font-bold text-white"
                            >
                              Save Item
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-1.5">
                        {items.map((item) => (
                          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs">
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-bold text-ink">{item.name}</div>
                              <div className="font-mono text-[11px] text-slate-500">
                                RM {Number(item.price).toFixed(2)} ·{' '}
                                <span className={item.isAvailable && item.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}>
                                  {item.isAvailable && item.stock > 0 ? `${item.stock} in stock` : 'Unavailable'}
                                </span>
                              </div>
                            </div>

                            {!item.legacy && !isSuspended && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(l.id, item.id, -1)}
                                  aria-label={`Decrease ${item.name} stock`}
                                  className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-6 text-center font-mono text-xs font-bold">{item.stock}</span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(l.id, item.id, 1)}
                                  aria-label={`Increase ${item.name} stock`}
                                  className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleItemAvailability(l.id, item)}
                                  className={`ml-1 rounded px-2 py-1 text-[10px] font-bold ${
                                    item.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                  }`}
                                >
                                  {item.isAvailable ? 'On' : 'Off'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingItem({
                                      listingId: l.id,
                                      itemId: item.id,
                                      name: item.name,
                                      price: String(item.price)
                                    })
                                  }
                                  title="Edit item"
                                  className="rounded p-1 text-slate-400 hover:text-ink"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(l.id, item)}
                                  title="Remove item"
                                  className="rounded p-1 text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {!l.isBoosted && !isSuspended && (
                        <button
                          type="button"
                          onClick={() => setBoostTarget(l)}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200"
                        >
                          <Sparkles className="h-3 w-3" /> Boost RM 1–2
                        </button>
                      )}
                      {l.mode === 'live' && !isSuspended && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoveTarget(l);
                            setMoveLandmarkId(l.landmarkId || 'anjung');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <MapPin className="h-3 w-3" /> Move Pin
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(l)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3 w-3" /> Edit Stall
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {l.mode === 'live' && l.expiresAt && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <Clock className="h-3 w-3" /> {formatCountdown(l.expiresAt)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteListing(l.id);
                          onToast('Listing removed.');
                          onRefresh();
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete listing"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Incoming Reservations */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Incoming Pre-Orders ({myReservations.length})
        </h3>
        <div className="mt-3 grid gap-2.5 md:grid-cols-2">
          {myReservations.length === 0 ? (
            <p className="text-xs text-slate-400">No reservations yet.</p>
          ) : (
            myReservations.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">
                    {r.quantity}x {r.listingTitle}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-sm">
                    {r.status}
                  </span>
                </div>
                {Array.isArray(r.items) && r.items.length > 0 && (
                  <div className="mt-1 text-[11px] font-medium text-lagoon-800">
                    Items: {r.items.map((it) => `${it.qty}x ${it.name}`).join(', ')}
                  </div>
                )}
                <div className="mt-1 text-slate-600">
                  Buyer: <b>{r.buyerName}</b> · Slot: <span className="font-mono">{r.pickupSlot}</span>
                </div>
                {r.note && <div className="mt-1 italic text-slate-500">&quot;{r.note}&quot;</div>}
                {r.status === 'Pending' && (
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.updateReservation(r.id, 'Accepted');
                        onToast('Reservation accepted & stock updated!');
                        onRefresh();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.updateReservation(r.id, 'Declined');
                        onToast('Reservation declined.');
                        onRefresh();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                    >
                      <XCircle className="h-3 w-3" /> Decline
                    </button>
                  </div>
                )}
                {r.status === 'Accepted' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.updateReservation(r.id, 'Fulfilled');
                      onToast('Marked as fulfilled!');
                      onRefresh();
                    }}
                    className="mt-2 rounded-lg bg-lagoon-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Mark Fulfilled
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink/40 p-4">
          <form onSubmit={handleSaveItemEdit} className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-5 shadow-2xl">
            <h3 className="text-sm font-extrabold text-ink">Edit Stall Item</h3>
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={editingItem.name}
              onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="number"
              step="0.50"
              min="0.10"
              required
              value={editingItem.price}
              onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-lagoon-600 px-4 py-2 text-xs font-bold text-white">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Peak-Hour Boost Modal */}
      {boostTarget && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-600">
              <Sparkles className="h-5 w-5" />
              <h3 className="text-base font-extrabold text-ink">Peak-Hour Pin Boost</h3>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Highlight <b>{boostTarget.title}</b> with a golden map halo and top feed placement during busy hours.
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => handleBoost('rm1')}
                className="flex w-full items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-left hover:bg-amber-100"
              >
                <div>
                  <div className="text-xs font-extrabold text-ink">1-Hour Lunch Rush Boost</div>
                  <div className="text-[11px] text-slate-600">Priority map pin + top of feed for 60 mins</div>
                </div>
                <span className="font-mono text-sm font-extrabold text-amber-900">RM 1.00</span>
              </button>
              <button
                type="button"
                onClick={() => handleBoost('rm2')}
                className="flex w-full items-center justify-between rounded-2xl border border-amber-400 bg-amber-100/70 p-3.5 text-left hover:bg-amber-200/70"
              >
                <div>
                  <div className="text-xs font-extrabold text-ink">3-Hour Event Peak Boost</div>
                  <div className="text-[11px] text-slate-600">Best value for Dewan Canselor / faculty events</div>
                </div>
                <span className="font-mono text-sm font-extrabold text-amber-900">RM 2.00</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setBoostTarget(null)}
              className="mt-3 w-full rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Move Live Pin Modal */}
      {moveTarget && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
            <h3 className="text-sm font-extrabold text-ink">Update Live Stall Location</h3>
            <p className="mt-1 text-xs text-slate-500">Moved to another faculty or walkway? Update your pin in 1 tap.</p>
            <select
              value={moveLandmarkId}
              onChange={(e) => setMoveLandmarkId(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              {landmarks.map((lm) => (
                <option key={lm.id} value={lm.id}>
                  {lm.name}
                </option>
              ))}
            </select>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleMove}
                className="rounded-xl bg-lagoon-600 px-4 py-2 text-xs font-bold text-white"
              >
                Update Pin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
