'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { STATUS_LABEL, downloadOrderPdf, downloadOrdersPdf } from '../../lib/orderPdf';
import { supabase } from '../../lib/supabase';

// Evora order flow: Pending → Confirmed → Packed → Dispatched → Delivered
// (Cancelled any time). The 'packed' status was added to the orders API
// whitelist for this page.
const STATUSES = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const STATUS_PILL = {
  pending: { bg: '#F3E7D3', fg: '#8A6A2F' },
  confirmed: { bg: '#E8EBDD', fg: '#5A6350' },
  packed: { bg: '#F6E8E8', fg: '#8A4A4A' },
  dispatched: { bg: '#E9E2F5', fg: '#5B3A8A' },
  delivered: { bg: '#E3EFE6', fg: '#2E7D4F' },
  cancelled: { bg: '#F0E4E4', fg: '#9A3B3B' },
};

const TITLES = {
  overview: { t: 'Overview', s: 'Your store at a glance.' },
  orders: { t: 'Orders', s: 'Newest first — click an order to see its details on the right.' },
  accounts: { t: 'Accounts', s: 'Customers who signed up with email and password.' },
  products: { t: 'Products', s: 'Add, edit or remove scents — changes go live without a redeploy.' },
  messages: { t: 'Messages', s: 'Messages from the contact form — reply on WhatsApp or call.' },
  reviews: { t: 'Reviews', s: 'What customers say about each scent — newest first.' },
};

const FAMILIES = ['Oriental', 'Woody', 'Fresh & Aquatic', 'Floral'];
const WHO = ['For Him', 'For Her', 'Unisex'];

const EMPTY_PRODUCT = {
  id: '', name: '', insp: '', fam: 'Oriental', who: 'Unisex', img: '',
  price_30: '', price_50: '', price_100: '', was: '', badge: '', tag: '',
  desc: '', top: '', heart: '', base: '', longevity: '80', sillage: '75',
};

function rs(n) {
  return 'Rs. ' + (Number(n) || 0).toLocaleString('en-PK');
}

function paymentLabel(pay) {
  if (pay === 'Cash on Delivery') return 'Cash on Delivery (COD)';
  return pay || '—';
}

function fmtDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return '—'; }
}

function fmtDateTime(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleString('en-PK'); } catch { return '—'; }
}

const iconProps = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0 } };
const ICONS = {
  overview: (<svg {...iconProps}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>),
  orders: (<svg {...iconProps}><path d="M6 7h12l1.2 13H4.8L6 7z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>),
  accounts: (<svg {...iconProps}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 15.2c2 .3 3.5 1.8 4 4.3" /></svg>),
  products: (<svg {...iconProps}><path d="M12 2.5 21 7.5v9l-9 5-9-5v-9l9-5z" /><path d="M3 7.5l9 5 9-5" /><path d="M12 12.5v9" /></svg>),
  messages: (<svg {...iconProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7.5 12 13l8.5-5.5" /></svg>),
  reviews: (<svg {...iconProps}><path d="M12 2.5l2.6 5.6 6.1.8-4.5 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.3 8.9l6.1-.8L12 2.5z" /></svg>),
};

export default function AdminPage() {
  // Passcode is saved to localStorage on a successful login, so the admin
  // stays signed in on this device until Sign Out (or a rejected passcode).
  const [passcode, setPasscode] = useState('');
  const [authed, setAuthed] = useState(false);
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [state, setState] = useState('gate'); // gate | loading | ready | notsetup | wrong
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null); // last successful live refresh
  const [updating, setUpdating] = useState(null);
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [hasMoreOrders, setHasMoreOrders] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // Orders queued for window.print() — rendered OUTSIDE the admin shell
  // (see the print-area below) so the print stylesheet can hide the
  // shell without hiding the slips.
  const [printingOrders, setPrintingOrders] = useState([]);

  // Open the browser print dialog for these orders: a connected printer
  // prints them, otherwise the dialog offers "Save as PDF".
  const printOrders = (list) => {
    if (!list || list.length === 0) return;
    setPrintingOrders(list);
    setTimeout(() => window.print(), 120);
  };
  // Products tab.
  const [productsState, setProductsState] = useState('idle'); // idle | loading | ready | unavailable
  const [productsNote, setProductsNote] = useState('');
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [productMsg, setProductMsg] = useState('');

  const adminHeaders = (code) => ({ 'x-admin-passcode': code });

  /* silent: poll refetch — refresh the list without touching the
     products tab state, so a poll never flashes a spinner or an
     error note over the product form. */
  const loadProducts = async (code, silent) => {
    if (!silent){ setProductsState('loading'); setProductsNote(''); }
    try {
      const res = await fetch('/api/admin/products', { headers: adminHeaders(code) });
      const data = await res.json().catch(() => ({}));
      if (data.configured === false) {
        if (!silent){
          setProductsState('unavailable');
          setProductsNote('Product management is not set up yet — the service key still needs to be set in Vercel first.');
        }
        return;
      }
      if (!res.ok || data.error) {
        if (!silent){
          setProductsState('unavailable');
          setProductsNote('Could not load products — please try again.');
        }
        return;
      }
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (!silent) setProductsState('ready');
    } catch {
      if (!silent){
        setProductsState('unavailable');
        setProductsNote('Could not reach the products API — please try again.');
      }
    }
  };

  const loadMessages = async (code) => {
    try {
      const res = await fetch('/api/admin/messages', { headers: adminHeaders(code) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.messages)) setMessages(data.messages);
    } catch {
      // Messages stay empty; orders below are the source of truth.
    }
  };

  const loadReviews = async (code) => {
    try {
      const res = await fetch('/api/admin/reviews', { headers: adminHeaders(code) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.reviews)) setReviews(data.reviews);
    } catch {
      // Reviews stay empty.
    }
  };

  const loadAccounts = async (code) => {
    try {
      const res = await fetch('/api/admin/accounts', { headers: adminHeaders(code) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.accounts)) setAccounts(data.accounts);
    } catch {
      // Accounts stay empty.
    }
  };

  const loadOrders = async (code, offset) => {
    const res = await fetch(`/api/admin/orders?offset=${offset || 0}`, { headers: adminHeaders(code) });
    const data = await res.json();
    if (data.configured === false) return { notsetup: true };
    if (res.status === 401) return { wrong: true };
    if (data.error) return { loadError: true };
    return { orders: Array.isArray(data.orders) ? data.orders : [] };
  };

  // Stay signed in: the passcode is saved on this device after a
  // successful login, cleared on Sign Out, and cleared if the server
  // ever rejects it. Anyone using this same browser/device can open
  // /admin while it is saved — that is the trade-off the store asked for.
  const savePasscode = (code) => { try { window.localStorage.setItem('evora-admin-passcode', code); } catch { /* Storage off. */ } };
  const clearSavedPasscode = () => { try { window.localStorage.removeItem('evora-admin-passcode'); } catch { /* ignore */ } };

  const load = async (code) => {
    setState('loading');
    setError('');
    try {
      const d = await loadOrders(code, 0);
      if (d.notsetup) { setState('notsetup'); return; }
      if (d.wrong) { clearSavedPasscode(); setState('wrong'); return; }
      if (d.loadError) {
        // Passcode is correct (not a 401) — the data itself failed to load,
        // usually a wrong/expired service key in Vercel. Open the panel and
        // say so plainly instead of blaming the passcode.
        setOrders([]);
        setHasMoreOrders(false);
        setAuthed(true);
        savePasscode(code);
        setState('ready');
        setError('Could not load orders — the Supabase service key in Vercel looks wrong or expired. Update SUPABASE_SERVICE_ROLE_KEY with the current secret key, redeploy, and sign in again.');
        loadAccounts(code);
        loadProducts(code);
        loadMessages(code);
        loadReviews(code);
        return;
      }
      setOrders(d.orders);
      setHasMoreOrders(d.orders.length === 50);
      setLastUpdated(new Date());
      if (d.orders.length) setSelectedOrderId(d.orders[0].id);
      setAuthed(true);
      savePasscode(code);
      setState('ready');
      loadAccounts(code);
      loadProducts(code);
      loadMessages(code);
      loadReviews(code);
    } catch {
      setState('gate');
      setError('Could not reach the server — please try again.');
    }
  };

  // Silent refresh (Dast-e-Hunar pattern): re-fetch the first page of
  // orders plus accounts, products and messages. Never touches the
  // passcode gate, the selected order, the status filter, the current
  // tab or the product form — a failed poll just keeps the last good
  // data and the next poll retries.
  const refreshAll = async (code) => {
    try {
      const d = await loadOrders(code, 0);
      if (d.orders){
        setOrders(d.orders);
        setHasMoreOrders(d.orders.length === 50);
        setLastUpdated(new Date());
      }
      // 401 / not-setup / load error: stay on the panel, say nothing.
    } catch {
      // Keep the last good orders; the next poll retries.
    }
    loadAccounts(code);
    loadProducts(code, true);
    loadMessages(code);
    loadReviews(code);
  };

  // Live updates: while the panel is open, re-check for new orders and
  // changes every 20 seconds (skipped while the tab is hidden).
  // On first mount, reuse a passcode saved by an earlier successful
  // login. If the server rejects it (401), load() clears it and the
  // gate shows again.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('evora-admin-passcode');
      if (saved) { setPasscode(saved); load(saved); }
    } catch { /* Storage off — the gate still works. */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authed) return undefined;
    const tick = () => { if (!document.hidden) refreshAll(passcode); };
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, passcode]);

  // Instant updates (Realtime Broadcast): the server broadcasts a short
  // signal on "evora-admin" whenever a customer places an order, signs
  // up, writes a review, or sends a message. Refresh the lists at once.
  // The 20s poll above stays as the fallback if Realtime drops.
  useEffect(() => {
    if (!authed || !supabase) return undefined;
    let ch = null;
    try {
      ch = supabase.channel('evora-admin');
      ch.on('broadcast', { event: 'admin' }, () => { refreshAll(passcode); }).subscribe();
    } catch { ch = null; }
    return () => { try { if (ch) ch.unsubscribe(); } catch { /* ignore */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, passcode]);

  const loadMoreOrders = async () => {
    setLoadingMore(true);
    try {
      const d = await loadOrders(passcode.trim(), orders.length);
      if (d.orders) {
        setOrders((list) => list.concat(d.orders));
        setHasMoreOrders(d.orders.length === 50);
      }
    } catch {
      // List stays as it was.
    } finally {
      setLoadingMore(false);
    }
  };

  const submitPasscode = (e) => {
    e.preventDefault();
    if (passcode.trim()) load(passcode.trim());
  };

  const signOut = () => {
    clearSavedPasscode();
    setPasscode('');
    setAuthed(false);
    setState('gate');
    setOrders([]);
    setAccounts([]);
    setProducts([]);
    setMessages([]);
    setReviews([]);
    setSelectedOrderId(null);
    setTab('overview');
    setStatusFilter('all');
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...adminHeaders(passcode.trim()) },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.updated) {
        setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
      }
    } catch {
      // Status stays as it was; the owner can retry.
    } finally {
      setUpdating(null);
    }
  };

  const markMessage = async (id, status) => {
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...adminHeaders(passcode.trim()) },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.updated) {
        setMessages((list) => list.map((m) => (m.id === id ? { ...m, status } : m)));
      }
    } catch {
      // Message stays as it was.
    }
  };

  const uploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    setProductMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', headers: adminHeaders(passcode.trim()), body: fd });
      const data = await res.json().catch(() => ({}));
      if (data.configured === false) { setProductMsg('Image upload is not set up yet — the service key still needs to be set in Vercel first.'); return; }
      if (res.ok && data.url) {
        setForm((f) => ({ ...f, img: data.url }));
        setProductMsg('Image uploaded.');
      } else {
        setProductMsg(data.error || 'Upload did not return an image URL — please try again or paste an image URL below.');
      }
    } catch {
      setProductMsg('Upload failed — please try again or paste an image URL below.');
    } finally {
      setUploading(false);
    }
  };

  const slugify = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

  const saveProduct = async (e) => {
    e.preventDefault();
    setProductMsg('');
    const price30 = Number(form.price_30) || 0;
    const price50 = Number(form.price_50) || 0;
    const price100 = Number(form.price_100) || 0;
    /* Tester set: price_50 is the PER-TESTER price and the only price
       that matters — 30/100 are saved equal to it so the row always
       satisfies the table's NOT NULL price columns. */
    const isTesterForm = editingId === 'tester-set' || slugify(form.name) === 'tester-set';
    if (form.name.trim().length < 3 || price50 <= 0 || (!isTesterForm && (price30 <= 0 || price100 <= 0))) {
      setProductMsg(isTesterForm
        ? 'Please enter a product name and the per-tester price above Rs. 0.'
        : 'Please enter a product name and all three prices (30 / 50 / 100 ml) above Rs. 0.');
      return;
    }
    const isEdit = Boolean(editingId);
    const id = isEdit ? editingId : slugify(form.name);
    if (!id) { setProductMsg('Please enter a product name first — the slug is made from it.'); return; }
    const payload = {
      id,
      name: form.name.trim(),
      insp: form.insp.trim(),
      fam: form.fam,
      who: form.who,
      img: form.img.trim(),
      price_30: isTesterForm ? price50 : price30,
      price_50: price50,
      price_100: isTesterForm ? price50 : price100,
      was: Number(form.was) || 0,
      badge: form.badge.trim(),
      tag: form.tag.trim(),
      desc: form.desc.trim(),
      top: form.top.trim(),
      heart: form.heart.trim(),
      base: form.base.trim(),
      longevity: Math.max(0, Math.min(100, Number(form.longevity) || 80)),
      sillage: Math.max(0, Math.min(100, Number(form.sillage) || 75)),
    };
    setSaving(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', ...adminHeaders(passcode.trim()) },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (data.configured === false) {
        setProductMsg('Product saving is not available yet — the service key still needs to be set in Vercel first.');
        return;
      }
      if (!res.ok || data.error) {
        setProductMsg(data.error || 'Could not save the product — please try again.');
        return;
      }
      setProductMsg(isEdit ? 'Product updated.' : 'Product added.');
      setForm(EMPTY_PRODUCT);
      setEditingId(null);
      loadProducts(passcode.trim());
    } catch {
      setProductMsg('Could not save the product — please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this scent from the shop?')) return;
    try {
      const res = await fetch('/api/admin/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...adminHeaders(passcode.trim()) },
        body: JSON.stringify({ id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) { setProductMsg(data.error || 'Could not delete the product.'); return; }
      setProducts((list) => list.filter((p) => p.id !== id));
      if (editingId === id) { setForm(EMPTY_PRODUCT); setEditingId(null); }
      setProductMsg('Product deleted.');
    } catch {
      setProductMsg('Could not delete the product.');
    }
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...adminHeaders(passcode.trim()) },
        body: JSON.stringify({ id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) return;
      setReviews((list) => list.filter((r) => r.id !== id));
    } catch {
      // Review stays; the owner can retry.
    }
  };

  const editProduct = (p) => {
    setForm({
      id: p.id || '', name: p.name || '', insp: p.insp || '', fam: p.fam || 'Oriental',
      who: p.who || 'Unisex', img: p.img || '',
      price_30: p.price_30 ?? '', price_50: p.price_50 ?? '', price_100: p.price_100 ?? '',
      was: p.was ?? '', badge: p.badge || '', tag: p.tag || '', desc: p.desc || '',
      top: p.top || '', heart: p.heart || '', base: p.base || '',
      longevity: p.longevity ?? 80, sillage: p.sillage ?? 75,
    });
    setEditingId(p.id);
    setProductMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Customer phone → wa.me number: 03xx → 92 3xx, +92 already fine.
  const waNumber = (phone) => {
    const d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('0')) return `92${d.slice(1)}`;
    if (d.startsWith('92')) return d;
    if (d.startsWith('3')) return `92${d}`;
    return d;
  };
  const waLink = (phone, text) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
  const orderWaText = (o) => `Assalam-o-Alaikum ${o.customer_name || ''}! Evora se aapke order ${o.order_no} (Total ${rs(o.total || 0)}) ki confirmation ke liye message kar rahe hain. Kya ye order confirm hai?`;

  // Order items are stored as { id, ml, qty } — resolve name/price here.
  // A tester bundle also carries { testerQty, testers: [names] }: its
  // unit price is testerQty x the per-tester price (price_50), and the
  // line lists exactly which fragrances the customer chose. This one
  // helper feeds the order detail AND the print slip.
  const productById = {};
  products.forEach((p) => { productById[p.id] = p; });
  const itemUnit = (it) => {
    const p = productById[it.id];
    if (!p) return null;
    if (it.id === 'tester-set') {
      const n = it.testerQty || (Array.isArray(it.testers) ? it.testers.length : 0);
      return p.price_50 != null ? p.price_50 * n : null;
    }
    if (it.ml === 30) return p.price_30;
    if (it.ml === 100) return p.price_100;
    return p.price_50;
  };
  const itemLine = (it) => {
    const p = productById[it.id];
    const unit = itemUnit(it);
    const total = unit != null ? ` — ${rs(unit * (it.qty || 0))}` : '';
    if (it.id === 'tester-set') {
      const names = Array.isArray(it.testers) ? it.testers : [];
      const n = it.testerQty || names.length;
      return `${it.qty} × ${p ? p.name : 'Build Your Tester Set'} (${n} testers)${names.length ? `: ${names.join(', ')}` : ''}${total}`;
    }
    return `${it.qty} × ${p ? p.name : (it.id || 'Perfume')} (${it.ml} ml)${total}`;
  };

  // Dashboard numbers, computed from the loaded lists.
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((n, o) => n + (o.status === 'cancelled' ? 0 : (o.total || 0)), 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const unreadMessages = messages.filter((m) => m.status === 'new').length;

  const STATUS_FILTERS = [
    { key: 'all', label: 'All Orders' },
    ...STATUSES.map((s) => ({ key: s.key, label: s.label })),
  ];
  const statusCount = (key) => (key === 'all' ? orders.length : orders.filter((o) => o.status === key).length);

  const q = search.trim().toLowerCase();
  const filteredByStatus = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);
  const confirmedOrders = orders.filter((o) => o.status === 'confirmed');
  const visibleOrders = q
    ? filteredByStatus.filter((o) => [o.order_no, o.phone, o.customer_name, o.email, ...(Array.isArray(o.items) ? o.items.flatMap((it) => (Array.isArray(it.testers) ? it.testers : [])) : [])].filter(Boolean).join(' ').toLowerCase().includes(q))
    : filteredByStatus;
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || visibleOrders[0] || null;

  const NAV = [
    { key: 'overview', label: 'Overview', badge: null },
    { key: 'orders', label: 'Orders', badge: pendingOrders || null },
    { key: 'accounts', label: 'Accounts', badge: accounts.length || null },
    { key: 'products', label: 'Products', badge: products.length || null },
    { key: 'reviews', label: 'Reviews', badge: reviews.length || null },
    { key: 'messages', label: 'Messages', badge: unreadMessages || null },
  ];

  if (!authed) {
    return (
      <div className="wrap">
        <div className="page-head">
          <span className="kicker">Store Only</span>
          <h1>ADMIN</h1>
        </div>
        <div style={{ maxWidth: 460, margin: '0 auto', padding: '20px 0 70px' }}>
          <div className="panel">
            <h3>Enter Admin Passcode</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14.5 }}>This page is for the store only. Once you sign in, you stay signed in on this device until you sign out.</p>
            <form onSubmit={submitPasscode} noValidate>
              <div className="field">
                <label htmlFor="aPass">Passcode</label>
                <input id="aPass" type="password" autoComplete="off" value={passcode} onChange={(e) => setPasscode(e.target.value)} placeholder="Admin passcode" />
              </div>
              {state === 'wrong' && <p style={{ color: '#F0A3A3', fontSize: 14 }}>Wrong passcode — please try again.</p>}
              {error && <p style={{ color: '#F0A3A3', fontSize: 14 }}>{error}</p>}
              <button className="btn block" type="submit" disabled={state === 'loading'} style={{ marginTop: 16, width: '100%' }}>
                {state === 'loading' ? 'Checking…' : 'Open Admin'}
              </button>
            </form>
            {state === 'notsetup' && (
              <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 16 }}>Admin is not set up yet — the passcode and service key still need to be added in Vercel first.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const title = TITLES[tab];

  return (
    <>
    <div className="admin-shell" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', alignItems: 'stretch' }}>
      <style>{`
        @media (max-width: 860px) {
          .admin-shell { flex-direction: column !important; }
          .admin-side { width: 100% !important; height: auto !important; position: static !important; padding: 16px 16px 12px !important; }
          .admin-nav { flex-direction: row !important; overflow-x: auto; padding: 0 !important; gap: 6px !important; }
          .admin-nav button { white-space: nowrap; }
          .admin-main { padding: 20px 16px 60px !important; margin-left: 0 !important; }
          .orders-grid { grid-template-columns: 1fr !important; }
          .order-detail { position: static !important; }
          .admin-stats { grid-template-columns: repeat(2, 1fr) !important; }
        }
        .print-area { display: none; }
        @media print {
          body * { visibility: hidden !important; }
          .print-area, .print-area * { visibility: visible !important; }
          .print-area { display: block !important; position: absolute; left: 0; top: 0; width: 100%; color: #000; padding: 8px 4px; }
          .print-page { page-break-after: always; }
          .print-page:last-child { page-break-after: auto; }
        }
      `}</style>

      {/* Left sidebar */}
      <aside className="admin-side" style={{ width: 264, flexShrink: 0, background: '#2A1537', color: 'var(--ink)', padding: '26px 18px', display: 'flex', flexDirection: 'column', gap: 4, position: 'fixed', left: 0, top: 0, height: '100vh', overflowY: 'auto', zIndex: 20 }}>
        <div style={{ padding: '2px 10px 18px', borderBottom: '1px solid var(--line)', marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--serif)', letterSpacing: '0.34em', fontSize: 22 }}>EVORA</div>
          <div style={{ fontFamily: 'var(--italic)', fontStyle: 'italic', fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>Elegance lingers</div>
          <div style={{ color: 'var(--butter)', fontSize: 11, letterSpacing: '0.22em', marginTop: 8 }}>STORE ADMIN</div>
        </div>
        <nav className="admin-nav" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 2px', flex: 1 }}>
          {NAV.map((n) => {
            const active = tab === n.key;
            return (
              <button
                key={n.key}
                type="button"
                onClick={() => setTab(n.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 11, width: '100%',
                  padding: '11px 13px', borderRadius: 8, border: 0, cursor: 'pointer',
                  background: active ? 'rgba(243,227,160,0.14)' : 'transparent',
                  color: active ? 'var(--cream)' : 'rgba(245,237,214,0.72)',
                  fontFamily: 'var(--sans)', fontSize: 14, fontWeight: active ? 600 : 300,
                  textAlign: 'left', borderLeft: active ? '3px solid var(--butter)' : '3px solid transparent',
                }}
              >
                {ICONS[n.key]}
                <span style={{ flex: 1 }}>{n.label}</span>
                {n.badge ? (
                  <span style={{ background: 'var(--butter)', color: '#2A1537', fontSize: 11.5, fontWeight: 600, minWidth: 22, height: 22, borderRadius: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px' }}>{n.badge}</span>
                ) : null}
              </button>
            );
          })}
        </nav>
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Link href="/" style={{ color: 'rgba(245,237,214,0.72)', fontSize: 13.5, textDecoration: 'none', padding: '8px 13px' }}>← View Shop</Link>
          <button type="button" onClick={signOut} style={{ background: 'none', border: 0, color: 'rgba(245,237,214,0.72)', fontSize: 13.5, textAlign: 'left', padding: '8px 13px', cursor: 'pointer', fontFamily: 'var(--sans)' }}>Sign Out</button>
        </div>
      </aside>

      {/* Right content */}
      <main className="admin-main" style={{ flex: 1, minWidth: 0, padding: '30px 34px 70px', marginLeft: 264 }}>
        {error && <p style={{ color: '#F0A3A3', fontSize: 14, marginBottom: 16 }}>{error}</p>}
        <div className="page-head" style={{ textAlign: 'left', marginBottom: 22 }}>
          <span className="kicker">{title.t}</span>
          <h1 style={{ fontSize: 34 }}>{title.t.toUpperCase()}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14.5, margin: '6px 0 0' }}>{title.s}</p>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 13, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#2E7D32' }} /> Live — new orders and status changes appear here automatically{lastUpdated ? ` • Last updated ${lastUpdated.toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}` : ''}
        </p>

        {tab === 'overview' && (
          <>
            <div className="admin-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 26 }}>
              {[
                { label: 'Total Orders', value: String(totalOrders) },
                { label: 'Total Revenue', value: rs(totalRevenue) },
                { label: 'Pending Orders', value: String(pendingOrders) },
                { label: 'Total Accounts', value: String(accounts.length) },
                { label: 'Total Products', value: String(products.length) },
                { label: 'Contact Messages', value: String(messages.length) },
              ].map((c) => (
                <div key={c.label} className="panel" style={{ padding: '18px 16px', textAlign: 'center' }}>
                  <b style={{ fontSize: 26, fontFamily: 'var(--serif)', fontWeight: 400, color: 'var(--butter)', display: 'block' }}>{c.value}</b>
                  <span style={{ fontSize: 12, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)' }}>{c.label}</span>
                </div>
              ))}
            </div>
            <h3 style={{ fontSize: 22, margin: '4px 0 12px' }}>Recent Orders</h3>
            {orders.length === 0 ? (
              <div className="empty" style={{ padding: '36px 20px' }}>
                <p className="big">No orders yet.</p>
                <p>New orders from the website will appear here.</p>
              </div>
            ) : (
              orders.slice(0, 5).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => { setSelectedOrderId(o.id); setTab('orders'); }}
                  style={{ display: 'block', width: '100%', textAlign: 'left', background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, padding: '14px 18px', marginBottom: 10, cursor: 'pointer', fontFamily: 'var(--sans)', color: 'var(--ink)' }}
                >
                  <span style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <b style={{ fontSize: 15 }}>{o.order_no}</b>
                    <span style={{ color: 'var(--muted)', fontSize: 13.5 }}>{fmtDate(o.created_at)}</span>
                  </span>
                  <span style={{ display: 'block', color: 'var(--muted)', fontSize: 13.5, marginTop: 4 }}>{o.customer_name} • {o.phone} • Total {rs(o.total || 0)}</span>
                </button>
              ))
            )}
          </>
        )}

        {tab === 'orders' && (
          <>
            {/* Status tabs — full-width single row above the list. */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(f.key)}
                  className={`btn small${statusFilter === f.key ? '' : ' ghost'}`}
                >
                  {f.label} ({statusCount(f.key)})
                </button>
              ))}
            </div>
            {statusFilter === 'confirmed' && confirmedOrders.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <button type="button" className="btn small" onClick={() => downloadOrdersPdf(confirmedOrders, products)}>Download PDF ({confirmedOrders.length})</button>
                <button type="button" className="btn small ghost" onClick={() => printOrders(confirmedOrders)}>Print Orders ({confirmedOrders.length})</button>
              </div>
            )}
            <div className="orders-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 360px) minmax(0, 1fr)', gap: 16, alignItems: 'start' }}>
              <div>
                <div className="field" style={{ marginBottom: 12 }}>
                  <label htmlFor="oSearch">Search orders</label>
                  <input id="oSearch" type="search" autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order number, phone, name or email…" />
                </div>
                <p style={{ color: 'var(--muted)', fontSize: 13.5, margin: '0 0 12px' }}>
                  {visibleOrders.length} order{visibleOrders.length === 1 ? '' : 's'}{q ? ` matching “${search.trim()}”` : ' — newest first.'}
                </p>
                {visibleOrders.length === 0 ? (
                  <div className="empty" style={{ padding: '36px 20px' }}>
                    <p className="big">{q ? 'No matching orders.' : 'No orders yet.'}</p>
                    <p>{q ? 'Try a different order number, phone or name.' : 'New orders from the website will appear here.'}</p>
                  </div>
                ) : (
                  visibleOrders.map((o) => {
                    const active = selectedOrder && o.id === selectedOrder.id;
                    const pill = STATUS_PILL[o.status] || STATUS_PILL.pending;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOrderId(o.id)}
                        style={{
                          display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer',
                          background: active ? 'rgba(243,227,160,0.07)' : 'var(--card)',
                          border: active ? '1.5px solid var(--butter)' : '1px solid var(--line)',
                          borderRadius: 10, padding: '13px 16px', marginBottom: 10, fontFamily: 'var(--sans)', color: 'var(--ink)',
                        }}
                      >
                        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                          <b style={{ fontSize: 14.5 }}>{o.order_no}</b>
                          <span style={{ background: pill.bg, color: pill.fg, fontSize: 11.5, fontWeight: 600, padding: '3px 9px', borderRadius: 20 }}>{STATUS_LABEL[o.status] || o.status}</span>
                        </span>
                        <span style={{ display: 'block', color: 'var(--muted)', fontSize: 13.5, marginTop: 5 }}>{o.customer_name} • Total {rs(o.total || 0)}</span>
                        <span style={{ display: 'block', color: 'var(--muted)', fontSize: 12.5, marginTop: 3 }}>{fmtDate(o.created_at)}</span>
                      </button>
                    );
                  })
                )}
                {hasMoreOrders && (
                  <button type="button" className="btn small ghost" onClick={loadMoreOrders} disabled={loadingMore} style={{ marginTop: 4 }}>
                    {loadingMore ? 'Loading…' : 'Load more orders'}
                  </button>
                )}
              </div>

              <div className="order-detail" style={{ position: 'sticky', top: 16 }}>
                {!selectedOrder ? (
                  <div className="empty" style={{ padding: '40px 20px' }}>
                    <p className="big">Select an order.</p>
                    <p>Click any order on the left to see its full details here.</p>
                  </div>
                ) : (
                  <div className="panel" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ marginBottom: 4 }}>{selectedOrder.order_no}</h3>
                        <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>{selectedOrder.customer_name}</p>
                      </div>
                      {(() => { const pill = STATUS_PILL[selectedOrder.status] || STATUS_PILL.pending; return (
                        <span style={{ background: pill.bg, color: pill.fg, fontSize: 12, fontWeight: 600, padding: '4px 11px', borderRadius: 20 }}>{STATUS_LABEL[selectedOrder.status] || selectedOrder.status}</span>
                      ); })()}
                    </div>
                    <div style={{ borderTop: '1px solid var(--line)', marginTop: 14, paddingTop: 12, fontSize: 14 }}>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Phone: <b style={{ color: 'var(--ink)' }}>{selectedOrder.phone}</b></p>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Email: <b style={{ color: 'var(--ink)' }}>{selectedOrder.email || '—'}</b></p>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>City: <b style={{ color: 'var(--ink)' }}>{selectedOrder.city || '—'}{selectedOrder.postcode ? ` ${selectedOrder.postcode}` : ''}</b></p>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Address: <b style={{ color: 'var(--ink)' }}>{selectedOrder.address || '—'}</b></p>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Payment: <b style={{ color: 'var(--ink)' }}>{paymentLabel(selectedOrder.payment_method)}</b></p>
                      <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Placed: <b style={{ color: 'var(--ink)' }}>{fmtDateTime(selectedOrder.created_at)}</b></p>
                      {selectedOrder.note && <p style={{ color: 'var(--muted)', margin: '5px 0' }}>Note: <b style={{ color: 'var(--ink)' }}>{selectedOrder.note}</b></p>}
                    </div>
                    {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 && (
                      <div style={{ borderTop: '1px solid var(--line)', marginTop: 12, paddingTop: 12 }}>
                        {selectedOrder.items.map((it, i) => (
                          <p key={i} style={{ color: 'var(--muted)', fontSize: 14, margin: '5px 0' }}>{itemLine(it)}</p>
                        ))}
                        <p style={{ color: 'var(--muted)', fontSize: 14, margin: '10px 0 0' }}>
                          Subtotal {rs(selectedOrder.subtotal || 0)} • Delivery {selectedOrder.delivery_fee === 0 ? 'FREE' : rs(selectedOrder.delivery_fee)} • <b style={{ color: 'var(--ink)' }}>Total {rs(selectedOrder.total || 0)}</b>
                        </p>
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
                      {STATUSES.map((s) => (
                        <button
                          key={s.key}
                          type="button"
                          className={`btn small${selectedOrder.status === s.key ? '' : ' ghost'}`}
                          disabled={updating === selectedOrder.id}
                          onClick={() => updateStatus(selectedOrder.id, s.key)}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                      <a className="btn small" href={waLink(selectedOrder.phone, orderWaText(selectedOrder))} target="_blank" rel="noopener noreferrer">WhatsApp to Confirm</a>
                      <a className="btn small ghost" href={`tel:${String(selectedOrder.phone || '').replace(/[\s-]/g, '')}`}>Call Customer</a>
                      <button type="button" className="btn small ghost" onClick={() => downloadOrderPdf(selectedOrder, products)}>Download PDF</button>
                      <button type="button" className="btn small ghost" onClick={() => printOrders([selectedOrder])}>Print Order</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'accounts' && (
          <>
            <p style={{ color: 'var(--muted)', fontSize: 14.5, marginBottom: 18 }}>
              {accounts.length} account{accounts.length === 1 ? '' : 's'} — newest first.
            </p>
            {accounts.length === 0 ? (
              <div className="empty" style={{ padding: '40px 20px' }}>
                <p className="big">No accounts yet.</p>
                <p>Customers who sign up with email and password will appear here.</p>
              </div>
            ) : (
              accounts.map((a) => (
                <div className="panel" key={a.id} style={{ marginBottom: 12, padding: '16px 20px' }}>
                  <h3 style={{ marginBottom: 4, fontSize: 19 }}>{a.name || '—'}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
                    {a.email || '—'}{a.phone ? ` • ${a.phone}` : ''}
                    {a.created_at ? ` • Joined ${fmtDate(a.created_at)}` : ''}
                  </p>
                </div>
              ))
            )}
          </>
        )}

        {tab === 'messages' && (
          <>
            <p style={{ color: 'var(--muted)', fontSize: 14.5, marginBottom: 18 }}>
              {messages.length} message{messages.length === 1 ? '' : 's'} — newest first{unreadMessages ? ` • ${unreadMessages} unread` : ''}.
            </p>
            {messages.length === 0 ? (
              <div className="empty" style={{ padding: '40px 20px' }}>
                <p className="big">No messages yet.</p>
                <p>Messages from the website contact form will appear here.</p>
              </div>
            ) : (
              messages.map((m) => (
                <div className="panel" key={m.id} style={{ marginBottom: 12, padding: '16px 20px', borderLeft: m.status === 'new' ? '3px solid var(--butter)' : '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ marginBottom: 4, fontSize: 19 }}>{m.name}</h3>
                      <p style={{ color: 'var(--muted)', fontSize: 13.5, margin: 0 }}>
                        {m.phone}{m.created_at ? ` • ${fmtDateTime(m.created_at)}` : ''}
                      </p>
                    </div>
                    {m.status === 'new' && (
                      <span style={{ background: '#F3E7D3', color: '#8A6A2F', fontSize: 11.5, fontWeight: 600, padding: '3px 9px', borderRadius: 20 }}>NEW</span>
                    )}
                  </div>
                  <p style={{ fontSize: 14.5, margin: '12px 0 0', whiteSpace: 'pre-wrap' }}>{m.message}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                    <a className="btn small" href={waLink(m.phone, `Assalam-o-Alaikum ${m.name || ''}! Evora — aapke message ke jawab mein likh rahe hain.`)} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>
                    <a className="btn small ghost" href={`tel:${String(m.phone || '').replace(/[\s-]/g, '')}`}>Call</a>
                    {m.status === 'new' ? (
                      <button type="button" className="btn small ghost" onClick={() => markMessage(m.id, 'read')}>Mark as Read</button>
                    ) : (
                      <button type="button" className="btn small ghost" onClick={() => markMessage(m.id, 'new')}>Mark as New</button>
                    )}
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {tab === 'reviews' && (
          <>
            <p style={{ color: 'var(--muted)', fontSize: 14.5, marginBottom: 18 }}>
              {reviews.length} review{reviews.length === 1 ? '' : 's'} — newest first.
            </p>
            {reviews.length === 0 ? (
              <div className="empty" style={{ padding: '40px 20px' }}>
                <p className="big">No reviews yet.</p>
                <p>Customer reviews from the product pages will appear here.</p>
              </div>
            ) : (
              reviews.map((r) => {
                const pname = r.product_name || (productById[r.product_id] ? productById[r.product_id].name : r.product_id);
                const stars = Math.max(0, Math.min(5, Number(r.rating) || 0));
                return (
                  <div className="panel" key={r.id} style={{ marginBottom: 12, padding: '16px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ marginBottom: 4, fontSize: 19 }}>{pname}</h3>
                        <p style={{ color: 'var(--muted)', fontSize: 13.5, margin: 0 }}>
                          {r.customer_name}{r.email ? ` • ${r.email}` : ''}{r.created_at ? ` • ${fmtDateTime(r.created_at)}` : ''}
                        </p>
                      </div>
                      <span style={{ color: 'var(--butter)', fontSize: 15, letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
                        {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                      </span>
                    </div>
                    <p style={{ fontSize: 14.5, margin: '12px 0 0', whiteSpace: 'pre-wrap' }}>{r.review}</p>
                    {Array.isArray(r.images) && r.images.length > 0 && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                        {r.images.slice(0, 3).map((u, i) => (
                          <img key={i} src={u} alt="Review photo" loading="lazy" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--line)' }} />
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                      <button type="button" className="btn small ghost" onClick={() => deleteReview(r.id)}>Delete Review</button>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {tab === 'products' && (
          <>
            <div className="panel">
              <h3>{editingId ? 'Edit Scent' : 'Add Scent'}</h3>
              {productsState === 'unavailable' ? (
                <p style={{ color: 'var(--muted)', fontSize: 14.5 }}>{productsNote || 'Product management is not available yet.'}</p>
              ) : (
                <form onSubmit={saveProduct} noValidate>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                    <div className="field"><label htmlFor="pName">Scent Name</label><input id="pName" value={form.name} onChange={(e) => { const v = e.target.value; setForm((f) => ({ ...f, name: v, id: editingId ? f.id : slugify(v) })); }} placeholder="e.g. Baccarat Rouge" /></div>
                    <div className="field"><label htmlFor="pSlug">Slug (URL id)</label><input id="pSlug" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} placeholder="baccarat-rouge" disabled={Boolean(editingId)} /></div>
                    <div className="field"><label htmlFor="pInsp">Inspired By</label><input id="pInsp" value={form.insp} onChange={(e) => setForm({ ...form, insp: e.target.value })} placeholder="e.g. Maison Francis Kurkdjian · Baccarat Rouge 540" /></div>
                    <div className="field"><label htmlFor="pFam">Family</label>
                      <select id="pFam" value={form.fam} onChange={(e) => setForm({ ...form, fam: e.target.value })}>
                        {FAMILIES.map((f) => (<option key={f} value={f}>{f}</option>))}
                      </select>
                    </div>
                    <div className="field"><label htmlFor="pWho">For</label>
                      <select id="pWho" value={form.who} onChange={(e) => setForm({ ...form, who: e.target.value })}>
                        {WHO.map((w) => (<option key={w} value={w}>{w}</option>))}
                      </select>
                    </div>
                    <div className="field"><label htmlFor="pBadge">Badge</label><input id="pBadge" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Bestseller, New (optional)" /></div>
                    <div className="field"><label htmlFor="pPrice30">{editingId === 'tester-set' ? '30 ml price (not used for tester set)' : 'Price 30 ml (Rs.)'}</label><input id="pPrice30" type="number" min="0" disabled={editingId === 'tester-set'} value={form.price_30} onChange={(e) => setForm({ ...form, price_30: e.target.value })} placeholder="2599" /></div>
                    <div className="field"><label htmlFor="pPrice50">{editingId === 'tester-set' ? 'Price per tester (Rs.)' : 'Price 50 ml (Rs.)'}</label><input id="pPrice50" type="number" min="0" value={form.price_50} onChange={(e) => setForm({ ...form, price_50: e.target.value })} placeholder="3499" /></div>
                    <div className="field"><label htmlFor="pPrice100">{editingId === 'tester-set' ? '100 ml price (not used for tester set)' : 'Price 100 ml (Rs.)'}</label><input id="pPrice100" type="number" min="0" disabled={editingId === 'tester-set'} value={form.price_100} onChange={(e) => setForm({ ...form, price_100: e.target.value })} placeholder="5599" /></div>
                    <div className="field"><label htmlFor="pWas">Compare-at Price (Rs.)</label><input id="pWas" type="number" min="0" value={form.was} onChange={(e) => setForm({ ...form, was: e.target.value })} placeholder="4499 (optional)" /></div>
                    <div className="field"><label htmlFor="pLong">Longevity (0–100)</label><input id="pLong" type="number" min="0" max="100" value={form.longevity} onChange={(e) => setForm({ ...form, longevity: e.target.value })} /></div>
                    <div className="field"><label htmlFor="pSil">Sillage (0–100)</label><input id="pSil" type="number" min="0" max="100" value={form.sillage} onChange={(e) => setForm({ ...form, sillage: e.target.value })} /></div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="pTag">Tagline</label><input id="pTag" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} placeholder="Short line shown on the card…" /></div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="pDesc">Description</label><textarea id="pDesc" rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="What makes this scent special…" /></div>
                    <div className="field"><label htmlFor="pTop">Top Notes</label><input id="pTop" value={form.top} onChange={(e) => setForm({ ...form, top: e.target.value })} placeholder="Saffron · Jasmine" /></div>
                    <div className="field"><label htmlFor="pHeart">Heart Notes</label><input id="pHeart" value={form.heart} onChange={(e) => setForm({ ...form, heart: e.target.value })} placeholder="Amberwood · Ambergris" /></div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="pBase">Base Notes</label><input id="pBase" value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value })} placeholder="Fir Resin · Cedar" /></div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="pImg">Image URL</label><input id="pImg" value={form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} placeholder="/images/baccarat.jpg" /></div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="pUpload">Upload Image</label><input id="pUpload" type="file" accept="image/*" onChange={(e) => { uploadImage(e.target.files && e.target.files[0]); e.target.value = ''; }} disabled={uploading} /><small style={{ color: 'var(--muted)' }}>{uploading ? 'Uploading…' : 'Uploaded image is set as the product image above.'}</small></div>
                  </div>
                  {productMsg && <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 12 }}>{productMsg}</p>}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                    <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Scent'}</button>
                    {editingId && <button className="btn ghost" type="button" onClick={() => { setForm(EMPTY_PRODUCT); setEditingId(null); setProductMsg(''); }}>Cancel Edit</button>}
                  </div>
                </form>
              )}
            </div>

            <h3 style={{ fontSize: 24, margin: '8px 0 12px' }}>Scents {productsState === 'ready' ? `(${products.length})` : ''}</h3>
            {productsState === 'loading' && <p style={{ color: 'var(--muted)' }}>Loading scents…</p>}
            {productsState === 'unavailable' && <p style={{ color: 'var(--muted)' }}>{productsNote || 'Scent list is not available yet.'}</p>}
            {productsState === 'ready' && products.length === 0 && <p style={{ color: 'var(--muted)' }}>No scents in the catalogue yet — add the first one above.</p>}
            {productsState === 'ready' && products.map((p) => (
              <div className="panel" key={p.id || p.name} style={{ marginBottom: 12, padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', minWidth: 0 }}>
                    {p.img && <img src={p.img} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 10, flex: '0 0 52px' }} />}
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ marginBottom: 4, fontSize: 19 }}>{p.name}</h3>
                      <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
                        {p.fam} • {p.who} • {rs(p.price_50)} {p.id === 'tester-set' ? 'per tester' : '(50 ml)'}
                        {Number(p.was) > 0 ? ` (was ${rs(Number(p.was))})` : ''}{p.badge ? ` • ${p.badge}` : ''}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn small ghost" onClick={() => editProduct(p)}>Edit</button>
                    <button type="button" className="btn small ghost" onClick={() => deleteProduct(p.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </main>
    </div>

      {/* Print-only order slips — rendered OUTSIDE the admin shell and
          hidden on screen; window.print() shows only these (one order
          per page). The browser dialog offers a connected printer,
          or "Save as PDF". */}
      {printingOrders.length > 0 && (
        <div className="print-area">
          {printingOrders.map((o) => (
            <div key={o.id} className="print-page">
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 22, letterSpacing: '0.28em', fontWeight: 700 }}>EVORA</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Elegance lingers.</div>
              </div>
              <hr />
              <h2 style={{ fontSize: 18, margin: '14px 0 4px' }}>Order {o.order_no}</h2>
              <p style={{ fontSize: 13, margin: '2px 0' }}>Placed: {fmtDateTime(o.created_at)}</p>
              <p style={{ fontSize: 13, margin: '2px 0' }}>Status: {STATUS_LABEL[o.status] || o.status}</p>
              <p style={{ fontSize: 13, margin: '2px 0' }}>Payment: {paymentLabel(o.payment_method)}</p>
              <h3 style={{ fontSize: 14, margin: '16px 0 4px' }}>Customer</h3>
              <p style={{ fontSize: 13, margin: '2px 0' }}>{o.customer_name}<br />{o.phone}<br />{o.email || ''}</p>
              <h3 style={{ fontSize: 14, margin: '16px 0 4px' }}>Deliver To</h3>
              <p style={{ fontSize: 13, margin: '2px 0' }}>{o.address || ''}<br />{o.city || ''}{o.postcode ? ` ${o.postcode}` : ''}<br />Pakistan</p>
              <h3 style={{ fontSize: 14, margin: '16px 0 4px' }}>Items</h3>
              {Array.isArray(o.items) && o.items.map((it, i) => (
                <p key={i} style={{ fontSize: 13, margin: '2px 0' }}>{itemLine(it)}</p>
              ))}
              <hr />
              <p style={{ fontSize: 13, margin: '2px 0' }}>Subtotal: {rs(o.subtotal || 0)}</p>
              <p style={{ fontSize: 13, margin: '2px 0' }}>Delivery: {o.delivery_fee === 0 ? 'FREE' : rs(o.delivery_fee)}</p>
              <p style={{ fontSize: 15, fontWeight: 700, margin: '6px 0' }}>Total: {rs(o.total || 0)}</p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
