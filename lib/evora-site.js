/* Evora site behaviour — original script from the single-file build,
   unchanged except product images now load from /images/.
   Runs once, client-side, after the page markup mounts. */
import { supabase } from "./supabase";
import { initAnalytics } from "./analytics";

export function initEvoraSite() {

"use strict";
/* ---------------- Catalogue ---------------- */
var TESTER_ID = "tester-set";
var PRODUCTS = [
 { id:"baccarat", name:"Baccarat Rouge", insp:"Maison Francis Kurkdjian · Baccarat Rouge 540", fam:"Oriental", who:"Unisex",
   img:"/images/baccarat.jpg", price:3499, was:4499, badge:"Bestseller",
   tag:"Saffron, ambergris and a whisper of jasmine — the glow everyone asks about.",
   desc:"The icon. Airy jasmine and fiery saffron melt into warm amberwood and fir resin, leaving the famous luminous trail that strangers stop you to ask about.",
   top:"Saffron · Jasmine", heart:"Amberwood · Ambergris", base:"Fir Resin · Cedar", longevity:90, sillage:85 },
 { id:"aventus", name:"Creed Aventus", insp:"Creed · Aventus", fam:"Woody", who:"For Him",
   img:"/images/aventus.webp", price:3299, was:4199, badge:"Bestseller",
   tag:"Smoky pineapple and birch — the scent of success.",
   desc:"A bold opening of pineapple, blackcurrant and bergamot over smoky birch and patchouli, drying down to musk, oakmoss and vanilla. Power, bottled.",
   top:"Pineapple · Bergamot · Blackcurrant · Apple", heart:"Birch · Patchouli · Jasmine · Rose", base:"Musk · Oakmoss · Ambergris · Vanilla", longevity:88, sillage:82 },
 { id:"cherry", name:"Lost Cherry", insp:"Tom Ford · Lost Cherry", fam:"Oriental", who:"Unisex",
   img:"/images/cherry.webp", price:3199, was:3999, badge:"New",
   tag:"Black cherry liqueur and bitter almond — sweet, dark, addictive.",
   desc:"Ripe black cherry soaked in liqueur with a bite of bitter almond, softened by Turkish rose and plum, and warmed through with tonka bean and sandalwood.",
   top:"Black Cherry · Cherry Liqueur · Bitter Almond", heart:"Turkish Rose · Jasmine · Plum", base:"Tonka Bean · Vanilla · Peru Balsam · Sandalwood", longevity:80, sillage:78 },
 { id:"desire", name:"Dunhill Desire", insp:"Dunhill · Desire Red", fam:"Woody", who:"For Him",
   img:"/images/desire.webp", price:2499, was:3199, badge:"",
   tag:"Warm apple, rose and vanilla — pure evening magnetism.",
   desc:"A warm, confident classic: crisp apple and citrus over rose and teak wood, settling into smooth vanilla and musk. Made for dinners that run late.",
   top:"Apple · Lemon · Neroli · Bergamot", heart:"Rose · Teak Wood · Patchouli", base:"Vanilla · Musk · Labdanum", longevity:76, sillage:72 },
 { id:"coolwater", name:"Cool Water", insp:"Davidoff · Cool Water", fam:"Fresh & Aquatic", who:"For Him",
   img:"/images/coolwater.webp", price:2299, was:2899, badge:"",
   tag:"Sea water, mint and lavender — a cold wave on hot skin.",
   desc:"The original aquatic: sea water, mint and lavender crashing over sandalwood and neroli, with a clean musky base. Fresh enough for the gym, sharp enough for the office.",
   top:"Sea Water · Lavender · Mint · Rosemary · Coriander", heart:"Sandalwood · Jasmine · Neroli · Geranium", base:"Musk · Oakmoss · Cedar · Amber", longevity:70, sillage:66 },
 { id:"office", name:"Office for Men", insp:"Fragrance One · Office for Men", fam:"Woody", who:"For Him",
   img:"/images/office.webp", price:2899, was:3599, badge:"Office Pick",
   tag:"Crisp bergamot and ambroxan — compliments between meetings.",
   desc:"Engineered for the workplace: bright bergamot and ambrette over iris and patchouli, powered by a clean ambroxan-musk base that projects politely all day.",
   top:"Bergamot · Ambrette · Citrus", heart:"Iris · Patchouli", base:"Ambroxan · Musk · Amber", longevity:84, sillage:75 },
 { id:"poison", name:"Dior Poison", insp:"Dior · Poison", fam:"Oriental", who:"For Her",
   img:"/images/poison.webp", price:2799, was:3499, badge:"",
   tag:"Dark plum, tuberose and incense — dangerously beautiful.",
   desc:"A hypnotic oriental: dark plum and wild berries spiced with coriander, a heart of tuberose, honey and incense, and a base of vanilla and amber that smoulders for hours.",
   top:"Plum · Wild Berries · Coriander · Anise", heart:"Tuberose · Incense · White Honey · Cinnamon · Rose", base:"Vanilla · Amber · Sandalwood · Musk · Vetiver", longevity:92, sillage:88 },
 { id:"crystal", name:"Bright Crystal", insp:"Versace · Bright Crystal", fam:"Floral", who:"For Her",
   img:"/images/crystal.webp", price:2599, was:3299, badge:"",
   tag:"Yuzu, peony and lotus — light you can wear.",
   desc:"Sparkling yuzu and pomegranate over a bouquet of peony, lotus and magnolia, resting on soft musk and amber. Bright, feminine, effortlessly pretty.",
   top:"Yuzu · Pomegranate · Ice Accord", heart:"Peony · Lotus · Magnolia", base:"Musk · Mahogany · Amber", longevity:68, sillage:62 },
 { id:"tester-set", name:"Build Your Tester Set", insp:"Choose 5–10 fragrances · 5 ml testers", fam:"Tester Set", who:"Unisex",
   img:"/images/story-baccarat-silk.jpg", price:500, was:0, badge:"Build Your Set",
   tag:"Pick 5, 6, 7, 8, 9 or 10 different Evora fragrances — each tester is 5 ml — and build your own tester set.",
   desc:"Not sure which Evora scent is yours yet? Build a tester set of 5 to 10 different fragrances, wear each one properly, then come back for the full bottle you love most. Each tester is a 5 ml vial. The price shown is per tester — choose how many testers you want and select your fragrances below.",
   top:"Your choice", heart:"5–10 different 5 ml testers", base:"Your personal discovery set", longevity:80, sillage:75 }
];
/* Kept so the tester set still appears if the Supabase catalogue has not
   had supabase/tester_product.sql run yet (see loadProducts). Once the
   row exists in the database, the database version (and its admin-edited
   per-tester price) is the one used. */
var FALLBACK_TESTER = PRODUCTS.filter(function(p){ return p.id === TESTER_ID; })[0];
var FAMS = [
 { name:"Fresh & Aquatic", blurb:"Sea air, citrus and mint — clean energy for hot days.", n:"01" },
 { name:"Woody", blurb:"Birch, cedar and patchouli — quiet power, boardroom-ready.", n:"02" },
 { name:"Oriental", blurb:"Amber, saffron and spice — warm, rich, unforgettable.", n:"03" },
 { name:"Floral", blurb:"Peony, rose and tuberose — romance in full bloom.", n:"04" }
];
var SIZES = [ {ml:30, mult:0.75, label:"30 ml"}, {ml:50, mult:1, label:"50 ml"}, {ml:100, mult:1.6, label:"100 ml"} ];
var DELIVERY = 250, FREE_OVER = 5000;

/* ---------------- State (this session only) ---------------- */
var cart = [];        // {id, ml, qty}
var wishlist = [];    // [id]
var stageIdx = 0, stageSize = 50;
var shopFam = "All", shopWho = "Everyone", shopQuery = "", shopSort = "featured";
var currentProduct = null, pdSize = 50, pdQty = 1;
var lastOrder = null;
var currentView = "home";
/* Tester-set builder state (product page only): chosen quantity
   (0 = not chosen yet), selected fragrance ids, current search text. */
var testerQty = 0, testerSelections = [], testerQuery = "";

/* Live updates (Dast-e-Hunar pattern): silent 20-second refetch while
   the account view is open, so an admin status change shows without a
   refresh. Both intervals stop the moment the view changes (see show())
   or the customer signs out. */
var livePollId = null;
var myOrdersUpdatedAt = null;
var lastTrackNo = "", lastTrackPhone = "";
var trackPollStart = function(){}, trackPollStop = function(){};
var ordersChannelStart = function(){}, ordersChannelStop = function(){};
function stopLivePolls(){
  if (livePollId){ clearInterval(livePollId); livePollId = null; }
  trackPollStop();
  ordersChannelStop();
}
function startAccountPoll(){
  if (livePollId || !currentUser) return;
  livePollId = setInterval(function(){
    if (document.hidden) return;
    loadMyOrders(true);
  }, 20000);
}

function byId(id){ return document.getElementById(id); }
function prod(id){ for (var i=0;i<PRODUCTS.length;i++) if (PRODUCTS[i].id===id) return PRODUCTS[i]; return null; }
function money(n){ return "Rs. " + n.toLocaleString("en-PK"); }
function priceFor(p, ml){
  /* Step 3: products loaded from Supabase carry explicit per-size prices
     (price30/price100). Hardcoded fallback products have none, so the
     old multiplier maths still applies to them. */
  if (ml === 30 && p.price30 != null) return p.price30;
  if (ml === 100 && p.price100 != null) return p.price100;
  var s = SIZES.filter(function(x){return x.ml===ml;})[0] || SIZES[1]; if (s.mult === 1) return p.price; return Math.round(p.price * s.mult / 50) * 50 - 1; }
function wasFor(p, ml){ var s = SIZES.filter(function(x){return x.ml===ml;})[0] || SIZES[1]; if (s.mult === 1) return p.was; return Math.round(p.was * s.mult / 50) * 50 - 1; }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
function isTesterId(id){ return id === TESTER_ID; }
/* Cart line pricing. A tester bundle is ONE cart item:
   { id:"tester-set", ml:50, qty:<bundles>, testerQty:5..10,
     testers:["Baccarat Rouge", ...] }
   Its unit price is testerQty x the per-tester price (the product's
   price_50 / price field, editable in Admin → Products). Regular
   items keep the exact old size pricing. */
function cartItemUnit(i){
  var p = prod(i.id); if (!p) return 0;
  if (isTesterId(i.id)) return p.price * (i.testerQty || (Array.isArray(i.testers) ? i.testers.length : 0) || 0);
  return priceFor(p, i.ml);
}
function cartItemTotal(i){ return cartItemUnit(i) * i.qty; }
function cartItemDetail(i, summary){
  if (isTesterId(i.id)){
    var names = Array.isArray(i.testers) ? i.testers : [];
    return (i.testerQty || names.length) + " testers" + (names.length ? ": " + names.join(", ") : "");
  }
  return summary ? (i.ml + " ml × " + i.qty) : (i.ml + " ml · Eau de Parfum");
}
function orderItemText(i){
  var p = prod(i.id);
  var name = p ? p.name : (i.id || "Perfume");
  if (isTesterId(i.id)){
    var names = Array.isArray(i.testers) ? i.testers : [];
    return name + " (" + (i.testerQty || names.length) + " testers)" + (names.length ? ": " + names.join(", ") : "") + " × " + i.qty;
  }
  return name + " (" + i.ml + " ml) × " + i.qty;
}

/* ---------------- Hash routing + cart persistence ----------------
   The shop is a single-page app, so in-site navigation must create
   browser history entries itself — otherwise Back leaves the site
   entirely (the customer lands back on Google). Every view therefore
   has a URL hash (#shop, #product/<id>, #wishlist, #checkout, ...):
   - Forward navigation (show()/openProduct(), every data-nav path)
     pushState()s the new hash, creating a history entry.
   - Back/Forward changes the hash and fires hashchange;
     routeFromHash() then restores that view WITHOUT pushing a new
     entry (history.pushState does not fire hashchange, so code-driven
     changes can never loop into the listener).
   - On load the hash is read first, so a refresh reopens the same
     page and shared links land on the right view. The hash is the
     single source of truth for the view (the old session-storage
     view restore is gone, so the two can never conflict).
   - The confirmation view REPLACES the checkout history entry
     (#confirm replaces #checkout), so Back from the thank-you page
     returns to wherever the customer was before checkout — never to
     an empty checkout. A refresh on #confirm lands on Home instead:
     lastOrder lives in memory only, so there is nothing honest to
     re-render (the order itself is saved and trackable).
   - localStorage "evora-cart": the bag. Local on purpose — the bag
     survives refresh, closing and reopening the browser. */
var CART_KEY = "evora-cart";
var VIEWS = ["home","shop","product","about","contact","wishlist","account","signup","login","checkout","confirm","returns","privacy","terms"];
function hashFor(view){
  if (view === "product" && currentProduct) return "#product/" + encodeURIComponent(currentProduct);
  return "#" + view;
}
function parseHash(){
  var h = "";
  try { h = decodeURIComponent((window.location.hash || "").replace(/^#\/?/, "")); } catch (e) { h = (window.location.hash || "").replace(/^#\/?/, ""); }
  if (!h) return { view: "home" };
  if (h.indexOf("product/") === 0) return { view: "product", product: h.slice("product/".length) };
  if (VIEWS.indexOf(h) !== -1) return { view: h };
  return { view: "home", invalid: true };
}
function writeHash(view, replace){
  var h = hashFor(view);
  try {
    if (window.location.hash === h) return;
    if (replace) window.history.replaceState(null, "", h);
    else window.history.pushState(null, "", h);
  } catch (e) { /* History unavailable — the SPA still works. */ }
}
function saveCart(){
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* Storage off — the bag still works in memory. */ }
}
function restoreCart(){
  try {
    var raw = localStorage.getItem(CART_KEY);
    if (!raw) return;
    var data = JSON.parse(raw);
    if (!Array.isArray(data)) return;
    cart = data.filter(function(i){
      if (!i || typeof i.id !== "string" || !prod(i.id)) return false;
      if (typeof i.qty !== "number" || i.qty < 1 || i.qty > 10) return false;
      if (isTesterId(i.id)){
        /* A tester bundle is only valid complete: 5–10 chosen, that
           many different fragrance names recorded. */
        if (!Number.isInteger(i.testerQty) || i.testerQty < 5 || i.testerQty > 10) return false;
        if (!Array.isArray(i.testers) || i.testers.length !== i.testerQty) return false;
        var seen = {};
        for (var k = 0; k < i.testers.length; k++){
          if (typeof i.testers[k] !== "string" || !i.testers[k].trim() || seen[i.testers[k]]) return false;
          seen[i.testers[k]] = true;
        }
        return true;
      }
      return i.ml === 30 || i.ml === 50 || i.ml === 100;
    }).map(function(i){
      if (isTesterId(i.id)) return { id: i.id, ml: 50, qty: i.qty, testerQty: i.testerQty, testers: i.testers.slice() };
      return { id: i.id, ml: i.ml, qty: i.qty };
    });
  } catch (e) { cart = []; }
}

/* ---------------- Navigation ---------------- */
function show(view, opts){
  opts = opts || {};
  if (VIEWS.indexOf(view) === -1) view = "home";
  currentView = view;
  var views = document.querySelectorAll(".view");
  views.forEach(function(v){ v.classList.remove("active"); });
  var el = byId("view-" + view);
  if (el) el.classList.add("active");
  document.querySelectorAll("nav.main button, #navDrawer button[data-nav]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  document.querySelectorAll(".mobnav button[data-nav]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  document.querySelectorAll("[data-tester-nav]").forEach(function(b){
    b.classList.toggle("on", view === "product" && currentProduct === "tester-set");
  });
  closeNavDrawer();
  syncOrbitLoop();
  /* Jump straight to the top of the new page — no scroll animation.
     The global CSS scroll-behavior:smooth would otherwise animate
     this scrollTo on every page change (clicks and Back/Forward). */
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  /* Live updates: while the account view is open, silently re-check the
     customer's orders and any loaded track lookup every 20 seconds.
     Leaving the view stops both intervals. This runs for hashchange
     (Back/Forward) arrivals exactly as for clicks. */
  stopLivePolls();
  if (view === "account"){
    if (currentUser) startAccountPoll();
    trackPollStart();
    ordersChannelStart();
  }
  /* History: forward navigation pushes an entry; arrivals via
     Back/Forward (opts.fromHash) must NOT push. Confirmation replaces
     the checkout entry so Back never lands on an empty checkout. */
  if (!opts.fromHash) writeHash(view, !!opts.replace || view === "confirm");
}
/* Restore the view named by the URL hash — on first load (refresh /
   shared link) and on every Back/Forward (hashchange). Runs the same
   per-view rendering + lifecycle as click navigation, via show(). */
function routeFromHash(opts){
  opts = opts || {};
  var r = parseHash();
  if (r.view === "product"){
    if (r.product && prod(r.product)){
      if (currentProduct === r.product && currentView === "product"){
        renderProduct(r.product); show("product", { fromHash: true }); return;
      }
      openProduct(r.product, { fromHash: true }); return;
    }
    /* First paint: the product may exist only in the Supabase
       catalogue, which has not loaded yet — keep the hash and let
       the catalogue-load handler re-route once it arrives. */
    if (opts.deferUnknownProduct){ show("home", { fromHash: true }); return; }
    show("home", { replace: true }); return;
  }
  if (r.view === "checkout"){
    if (!cart.length){ show("home", { replace: true }); return; }
    renderSummary(); show("checkout", { fromHash: true }); return;
  }
  if (r.view === "confirm"){
    if (lastOrder){ show("confirm", { fromHash: true }); return; }
    show("home", { replace: true }); return;
  }
  if (r.view === "wishlist") renderWishlist();
  if (r.view === "shop") renderShop();
  if (r.invalid){ show("home", { replace: true }); return; }
  /* First load with no hash: normalise the entry to #home (replace, so
     no extra history entry) — Back from the next page then lands here
     instead of leaving the site. */
  if (!window.location.hash){ show("home", { replace: true }); return; }
  show(r.view, { fromHash: true });
}
window.addEventListener("hashchange", routeFromHash);
/* Menu shop links: open the shop with the audience filter set (family reset
   to All, search cleared) — the same state + renderShop() path the shop
   toolbar dropdowns use, so the dropdowns always reflect the menu choice. */
document.addEventListener("click", function(e){
  var who = e.target.closest("[data-shop-who]");
  var all = !who && e.target.closest("[data-shop-all]");
  if (!who && !all) return;
  shopFam = "All"; shopWho = all ? "Everyone" : who.getAttribute("data-shop-who");
  shopQuery = ""; var sq = byId("shopSearch"); if (sq) sq.value = "";
  renderShop(); show("shop");
});
document.addEventListener("click", function(e){
  var testerNav = e.target.closest("[data-tester-nav]");
  if (testerNav){ e.preventDefault(); openProduct("tester-set"); return; }
  var nav = e.target.closest("[data-nav]");
  if (nav){ e.preventDefault(); show(nav.getAttribute("data-nav")); }
  var gf = e.target.closest("[data-goto-fam]");
  if (gf){ shopFam = gf.getAttribute("data-goto-fam").replace("&amp;","&"); renderShop(); show("shop"); }
});
/* Left slide-in menu (mobile): the burger toggles the drawer; it closes on
   the scrim, the X button, any link inside it (via show()), Escape, or a
   tap anywhere outside it. The burger itself is skipped (closest("#burger")
   covers the icon inside the button), so the toggle is never undone by
   the document handler; taps inside the drawer don't close it either. */
function openNavDrawer(){ byId("navDrawer").classList.add("open"); byId("navScrim").classList.add("show"); document.body.style.overflow = "hidden"; }
function closeNavDrawer(){ var d = byId("navDrawer"); if (!d) return; d.classList.remove("open"); byId("navScrim").classList.remove("show"); document.body.style.overflow = ""; }
byId("burger").addEventListener("click", function(){ if (byId("navDrawer").classList.contains("open")) closeNavDrawer(); else openNavDrawer(); });
byId("navClose").addEventListener("click", closeNavDrawer);
byId("navScrim").addEventListener("click", closeNavDrawer);
document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeNavDrawer(); });
document.addEventListener("click", function(e){
  var d = byId("navDrawer");
  if (!d.classList.contains("open")) return;
  if (e.target.closest("#burger")) return;
  if (e.target.closest("#navDrawer")) return;
  closeNavDrawer();
});
/* Mobile search popup: on phones the shop search box is hidden, so the header
   search icon opens this popup with live recommendations instead of going to
   Shop. Desktop keeps the old go-to-Shop + focus behaviour. */
function searchPopHay(p){
  return (p.name + " " + p.insp + " " + p.fam + " " + p.top + " " + p.heart + " " + p.base + " " + p.tag).toLowerCase();
}
function searchPopItem(p){
  var priceText = isTesterId(p.id) ? "from " + money(p.price * 5) + " · " + money(p.price) + " per 5 ml tester" : money(p.price);
  return '<button class="search-pop-item" data-pop-open="' + p.id + '"><img src="' + p.img + '" alt="" loading="lazy" decoding="async" /><span class="search-pop-item-t"><b>' + esc(p.name) + '</b>' +
    (p.insp && p.insp.trim() ? '<span class="search-pop-item-i">' + (isTesterId(p.id) ? esc(p.insp) : "inspired by " + esc(p.insp.split("·")[0].trim())) + '</span>' : '') +
    '<span class="search-pop-item-p">' + priceText + '</span></span></button>';
}
function renderSearchPop(){
  var list = byId("searchPopList"); if (!list) return;
  var q = byId("searchPopInput").value.trim().toLowerCase();
  var html = "";
  if (!q){
    html = '<p class="search-pop-label">Popular</p>' + bestProducts().map(searchPopItem).join("");
  } else {
    var matches = PRODUCTS.filter(function(p){ return searchPopHay(p).indexOf(q) !== -1; }).slice(0, 8);
    html = matches.length
      ? matches.map(searchPopItem).join("")
      : '<p class="search-pop-empty">No results for &ldquo;' + esc(byId("searchPopInput").value.trim()) + '&rdquo;</p>';
  }
  list.innerHTML = html;
}
function openSearchPop(){
  var pop = byId("searchPop"); if (!pop) return;
  closeNavDrawer();
  pop.classList.add("open"); pop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  renderSearchPop();
  setTimeout(function(){ byId("searchPopInput").focus(); }, 60);
}
function closeSearchPop(){
  var pop = byId("searchPop"); if (!pop) return;
  pop.classList.remove("open"); pop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  byId("searchPopInput").value = "";
}
byId("searchBtn").addEventListener("click", function(){
  if (window.matchMedia && window.matchMedia("(max-width: 820px)").matches){ openSearchPop(); return; }
  show("shop"); setTimeout(function(){ byId("shopSearch").focus(); }, 60);
});
byId("searchPopInput").addEventListener("input", renderSearchPop);
byId("searchPopClose").addEventListener("click", closeSearchPop);
byId("searchPopBackdrop").addEventListener("click", closeSearchPop);
byId("searchPopList").addEventListener("click", function(e){
  var item = e.target.closest("[data-pop-open]");
  if (!item) return;
  var id = item.getAttribute("data-pop-open");
  closeSearchPop();
  openProduct(id);
});
document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeSearchPop(); });
byId("wishBtn").addEventListener("click", function(){ renderWishlist(); show("wishlist"); });
byId("acctBtn").addEventListener("click", function(){ show(currentUser ? "account" : "signup"); });
/* Mobile-only: the Bestsellers header button reads "View all" on phones;
   desktop keeps "View all eight". */
var bestAllBtn = byId("bestAllBtn");
var bestAllLabel = bestAllBtn ? bestAllBtn.textContent : "";
function syncBestAllBtn(){
  if (!bestAllBtn || !window.matchMedia) return;
  bestAllBtn.textContent = window.matchMedia("(max-width: 820px)").matches ? "View all" : bestAllLabel;
}
syncBestAllBtn();
if (window.matchMedia) window.matchMedia("(max-width: 820px)").addEventListener("change", syncBestAllBtn);
byId("footBag").addEventListener("click", openDrawer);
if (byId("mobCartBtn")) byId("mobCartBtn").addEventListener("click", openDrawer);

/* ---------------- Toast ---------------- */
var toastT = null;
function toast(msg){
  var t = byId("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("show"); }, 2500);
}

/* ---------------- Marquee ---------------- */
function renderMarquee(){
  var words = PRODUCTS.filter(function(p){ return !isTesterId(p.id); }).map(function(p){ return p.name; });
  var seq = words.concat(words).map(function(w){ return "<span>" + esc(w) + " ✦</span>"; }).join("");
  byId("mqTrack").innerHTML = seq + seq;
}

/* ---------------- Cards ---------------- */
function heartSVG(){ return "♥"; }
function bagSVG(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.6H8a1.8 1.8 0 0 1-1.8-1.6L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>'; }
function cardHTML(p){
  var wished = wishlist.indexOf(p.id) > -1;
  var tester = isTesterId(p.id);
  /* Tester card price: the 5-tester starting price (5 x per-tester
     price), labelled as such — never a bare per-tester figure that
     looks like the whole set costs Rs. 500. Its bag / Buy Now buttons
     open the builder page instead of adding an unconfigured bundle
     (see bindCards). */
  return '<article class="card" data-open="' + p.id + '">' +
    '<div class="ph"><img src="' + p.img + '" alt="Evora ' + esc(p.name) + ' perfume bottle" loading="lazy" decoding="async" />' +
    (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') +
    '<button class="heart' + (wished ? " on" : "") + '" data-wish="' + p.id + '" aria-label="Save ' + esc(p.name) + ' to wishlist">' + heartSVG() + '</button>' +
    '<button class="bag-ico" data-add="' + p.id + '" aria-label="' + (tester ? "Build your tester set" : "Add " + esc(p.name) + " to bag") + '">' + bagSVG() + '</button></div>' +
    '<div class="bd"><span class="fam">' + esc(p.fam) + ' · ' + esc(p.who) + '</span>' +
    '<h3>' + esc(p.name) + '</h3>' +
    (p.insp && p.insp.trim() ? '<span class="insp">' + (tester ? esc(p.insp) : "inspired by " + esc(p.insp.split("·")[0].trim())) + '</span>' : '') +
    (tester
      ? '<div class="cprice"><b>' + money(p.price * 5) + '</b><span style="color:var(--muted2);font-size:.8rem">from · 5 testers</span></div>'
      : '<div class="cprice"><b>' + money(p.price) + '</b>' + (p.was ? '<s>' + money(p.was) + '</s>' : '') + '<span style="color:var(--muted2);font-size:.8rem">50 ml</span></div>') +
    '<button class="btn buy-now" data-buy="' + p.id + '">' + (tester ? "Build Your Set" : "Buy Now") + '</button>' +
    '<div class="cbtns"><button class="btn small" data-add="' + p.id + '">' + (tester ? "Build Your Set" : "Add to Bag") + '</button></div></div></article>';
}
function bindCards(root){
  root.querySelectorAll("[data-open]").forEach(function(el){
    el.addEventListener("click", function(ev){
      if (ev.target.closest("[data-wish],[data-add],[data-buy]")) return;
      openProduct(el.getAttribute("data-open"));
    });
  });
  root.querySelectorAll("[data-add]").forEach(function(el){
    el.addEventListener("click", function(){
      var id = el.getAttribute("data-add");
      /* A tester bundle must be configured first (quantity + chosen
         fragrances) — its card buttons open the builder page. */
      if (isTesterId(id)){ openProduct(id); return; }
      addToCart(id, 50, 1);
    });
  });
  root.querySelectorAll("[data-buy]").forEach(function(el){
    el.addEventListener("click", function(ev){
      ev.stopPropagation();
      var id = el.getAttribute("data-buy");
      if (isTesterId(id)){ openProduct(id); return; }
      buyNow(id);
    });
  });
  root.querySelectorAll("[data-wish]").forEach(function(el){
    el.addEventListener("click", function(ev){ ev.stopPropagation(); toggleWish(el.getAttribute("data-wish")); });
  });
}
function bestProducts(){
  return PRODUCTS.filter(function(p){ return p.badge === "Bestseller" || p.id === "cherry" || p.id === "poison"; }).slice(0,4);
}
function renderBest(){
  var list = bestProducts();
  var tester = prod(TESTER_ID);
  if (tester && list.indexOf(tester) === -1) list = list.concat([tester]);
  byId("bestGrid").innerHTML = list.map(cardHTML).join("");
  bindCards(byId("bestGrid"));
}

/* ---------------- Families ---------------- */
function renderFams(){
  byId("famGrid").innerHTML = FAMS.map(function(f){
    var count = PRODUCTS.filter(function(p){ return p.fam === f.name; }).length;
    var slug = f.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    return '<button class="fam-card fam-' + slug + '" data-fam="' + esc(f.name) + '"><span class="n">' + f.n + '</span><h3>' + esc(f.name) + '</h3><p>' + esc(f.blurb) + '</p><p style="margin-top:.7rem;color:var(--butter);font-size:.82rem;letter-spacing:.14em;text-transform:uppercase">' + count + ' scent' + (count>1?"s":"") + ' →</p></button>';
  }).join("");
  byId("famGrid").querySelectorAll("[data-fam]").forEach(function(el){
    el.addEventListener("click", function(){ shopFam = el.getAttribute("data-fam"); renderShop(); show("shop"); });
  });
}

/* ---------------- Stage (the turning table) ---------------- */
var orbitBtns = [], orbitProducts = [], orbitAngle = -Math.PI / 2, orbitLast = 0, orbitHover = false, selectedBottle = -1, orbitRunning = false;
var orbitVisible = false, orbitObserver = null;
var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function buildOrbit(){
  var wrap = byId("discWrap");
  /* Step 3: rebuildable — clear any bottles from a previous build so a
     product added/removed in the admin does not duplicate them, and
     close the detail panel so it never shows a stale product. */
  wrap.querySelectorAll(".orbit-btn").forEach(function(b){ b.remove(); });
  orbitBtns = [];
  orbitHover = false;
  selectedBottle = -1;
  byId("stage").classList.remove("open");
  byId("stagePanel").hidden = true;
  orbitProducts = PRODUCTS.filter(function(p){ return !isTesterId(p.id); });
  orbitProducts.forEach(function(p, i){
    var b = document.createElement("button");
    b.className = "orbit-btn";
    b.setAttribute("aria-label", "Open details of " + p.name);
    b.innerHTML = '<span class="bname">' + esc(p.name) + '<small>' + esc(p.fam) + ' · ' + money(p.price) + '</small></span>' +
                  '<span class="bimg"><img src="' + p.img + '" alt="" loading="lazy" decoding="async" /></span>';
    b.addEventListener("click", function(){ selectBottle(i); });
    b.addEventListener("mouseenter", function(){ orbitHover = true; syncOrbitLoop(); });
    b.addEventListener("mouseleave", function(){ orbitHover = false; syncOrbitLoop(); });
    b.addEventListener("focus", function(){ orbitHover = true; syncOrbitLoop(); });
    b.addEventListener("blur", function(){ orbitHover = false; syncOrbitLoop(); });
    wrap.appendChild(b);
    orbitBtns.push(b);
  });
  layoutOrbit();
  setupOrbitObserver(wrap);
  syncOrbitLoop();
}
function layoutOrbit(){
  var wrap = byId("discWrap");
  if (!wrap || !orbitBtns.length) return;
  var w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  var cx = w / 2, cy = h * 0.54, rx = w * 0.36, ry = h * 0.32;
  var base = Math.max(48, Math.min(110, w * 0.16));
  orbitBtns.forEach(function(b, i){
    var a = orbitAngle + (i / orbitProducts.length) * Math.PI * 2;
    var s = Math.sin(a), depth = (s + 1) / 2;   // 0 = back of the table, 1 = front
    var size = base * (0.6 + 0.58 * depth);
    b.style.width = size.toFixed(1) + "px";
    b.style.height = size.toFixed(1) + "px";
    b.style.left = (cx + rx * Math.cos(a)).toFixed(1) + "px";
    b.style.top = (cy + ry * s).toFixed(1) + "px";
    b.style.zIndex = String(3 + Math.round(depth * 20));
    b.style.opacity = (0.7 + 0.3 * depth).toFixed(2);
    b.classList.toggle("tip-below", s < -0.1);
    var c = Math.cos(a);
    b.style.setProperty("--tipx", c < -0.7 ? "-16%" : (c > 0.7 ? "-84%" : "-50%"));
  });
}
function orbitShouldRun(){
  return !reduceMotion && orbitVisible && currentView === "home" && !document.hidden &&
    !orbitHover && selectedBottle < 0 && orbitBtns.length > 0;
}
function syncOrbitLoop(){
  if (orbitShouldRun()){
    if (!orbitRunning){ orbitRunning = true; orbitLast = 0; requestAnimationFrame(orbitFrame); }
  } else {
    orbitLast = 0;
  }
}
function setupOrbitObserver(wrap){
  if (orbitObserver || !wrap) return;
  if (!("IntersectionObserver" in window)){ orbitVisible = true; syncOrbitLoop(); return; }
  orbitObserver = new IntersectionObserver(function(entries){
    orbitVisible = !!(entries[0] && entries[0].isIntersecting);
    if (orbitVisible) layoutOrbit();
    syncOrbitLoop();
  }, { threshold: 0 });
  orbitObserver.observe(wrap);
}
function setupMotionObservers(){
  if (!("IntersectionObserver" in window)) return;
  var tracks = document.querySelectorAll(".announce-track,.marquee .track");
  if (!tracks.length) return;
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      entry.target.classList.toggle("motion-paused", !entry.isIntersecting);
    });
  }, { threshold: 0 });
  tracks.forEach(function(track){
    track.classList.add("motion-paused");
    observer.observe(track);
  });
}
function orbitFrame(t){
  if (!orbitShouldRun()){ orbitRunning = false; orbitLast = 0; return; }
  if (orbitLast){
    orbitAngle += (t - orbitLast) * 0.00014;   // one full turn ≈ 45 seconds
  }
  orbitLast = t;
  layoutOrbit();
  requestAnimationFrame(orbitFrame);
}
function selectBottle(i){
  selectedBottle = i; stageIdx = i;
  orbitBtns.forEach(function(b, j){ b.classList.toggle("on", j === i); });
  byId("stage").classList.add("open");
  byId("stagePanel").hidden = false;
  renderStagePanel();
  syncOrbitLoop();
  requestAnimationFrame(layoutOrbit);
  if (window.innerWidth <= 1020){
    setTimeout(function(){ byId("stagePanel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" }); }, 60);
  }
}
function closeStagePanel(){
  selectedBottle = -1;
  orbitBtns.forEach(function(b){ b.classList.remove("on"); });
  byId("stage").classList.remove("open");
  byId("stagePanel").hidden = true;
  requestAnimationFrame(layoutOrbit);
  syncOrbitLoop();
}
function renderStagePanel(){
  var p = orbitProducts[stageIdx] || PRODUCTS[stageIdx];
  var price = priceFor(p, stageSize), was = wasFor(p, stageSize);
  var save = Math.round((1 - price/was) * 100);
  byId("stagePanel").innerHTML =
    '<button class="panel-close" id="stageClose" aria-label="Close details and return to the table">✕</button>' +
    '<span class="fam">' + esc(p.fam) + ' · ' + esc(p.who) + '</span>' +
    '<h3>' + esc(p.name) + '</h3>' +
    '<span class="insp">inspired by ' + esc(p.insp) + '</span>' +
    '<p class="desc">' + esc(p.tag) + '</p>' +
    '<div class="notes-line"><b>Notes</b> &nbsp;' + esc(p.top) + ' · ' + esc(p.heart) + ' · ' + esc(p.base) + '</div>' +
    '<div class="price-row"><span class="price">' + money(price) + '</span><span class="price-was">' + money(was) + '</span><span class="save">Save ' + save + '%</span></div>' +
    '<div class="size-row">' + SIZES.map(function(s){
        return '<button class="size-pill' + (s.ml===stageSize ? " on" : "") + '" data-stage-size="' + s.ml + '">' + s.label + '</button>';
      }).join("") + '</div>' +
    '<div class="spacer"></div>' +
    '<div class="panel-actions"><button class="btn" id="stageAdd">Add to Bag</button></div>' +
    '<button class="mini-link" id="stageView">View full details →</button>';
  byId("stagePanel").querySelectorAll("[data-stage-size]").forEach(function(b){
    b.addEventListener("click", function(){ stageSize = parseInt(b.getAttribute("data-stage-size"), 10); renderStagePanel(); });
  });
  byId("stageAdd").addEventListener("click", function(){ addToCart(p.id, stageSize, 1); });
  byId("stageView").addEventListener("click", function(){ openProduct(p.id); });
  byId("stageClose").addEventListener("click", closeStagePanel);
}
window.addEventListener("resize", layoutOrbit);
document.addEventListener("visibilitychange", syncOrbitLoop);

/* ---------------- Shop ---------------- */
function renderChips(){
  var fams = ["All"].concat(FAMS.map(function(f){ return f.name; }));
  byId("famChips").innerHTML = fams.map(function(f){
    return '<button class="chip' + (shopFam===f ? " on" : "") + '" data-famchip="' + esc(f) + '">' + esc(f) + '</button>';
  }).join("");
  byId("famChips").querySelectorAll("[data-famchip]").forEach(function(b){
    b.addEventListener("click", function(){ shopFam = b.getAttribute("data-famchip"); renderShop(); });
  });
  var whos = ["Everyone", "For Him", "For Her", "Unisex"];
  byId("whoChips").innerHTML = whos.map(function(w){
    return '<button class="chip' + (shopWho===w ? " on" : "") + '" data-whochip="' + w + '">' + w + '</button>';
  }).join("");
  byId("whoChips").querySelectorAll("[data-whochip]").forEach(function(b){
    b.addEventListener("click", function(){ shopWho = b.getAttribute("data-whochip"); renderShop(); });
  });
  /* Mobile dropdowns (same state as the chips): keep their displayed values in
     sync whenever the shop renders (fam-card click, footer link, clear, etc.). */
  var fs = byId("shopFamSel"), ws = byId("shopWhoSel");
  if (fs) fs.value = shopFam;
  if (ws) ws.value = shopWho;
}
function renderShop(){
  renderChips();
  var q = shopQuery.trim().toLowerCase();
  var list = PRODUCTS.filter(function(p){
    if (shopFam !== "All" && p.fam !== shopFam) return false;
    if (shopWho !== "Everyone" && p.who !== shopWho && p.who !== "Unisex") return false;
    if (shopWho === "Unisex" && p.who !== "Unisex") return false;
    if (q){
      var hay = (p.name + " " + p.insp + " " + p.fam + " " + p.top + " " + p.heart + " " + p.base + " " + p.tag).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  /* Sort by the price the card shows (tester set = 5-tester start). */
  var shownPrice = function(p){ return isTesterId(p.id) ? p.price * 5 : p.price; };
  if (shopSort === "low") list.sort(function(a,b){ return shownPrice(a) - shownPrice(b); });
  if (shopSort === "high") list.sort(function(a,b){ return shownPrice(b) - shownPrice(a); });
  if (shopSort === "name") list.sort(function(a,b){ return a.name.localeCompare(b.name); });
  byId("shopGrid").innerHTML = list.map(cardHTML).join("");
  byId("shopEmpty").hidden = list.length > 0;
  byId("shopGrid").style.display = list.length ? "" : "none";
  bindCards(byId("shopGrid"));
}
byId("shopSearch").addEventListener("input", function(e){ shopQuery = e.target.value; renderShop(); });
byId("shopSort").addEventListener("change", function(e){ shopSort = e.target.value; renderShop(); });
/* Mobile-only dropdowns: same filter state + render path as the chips. */
byId("shopFamSel").addEventListener("change", function(e){ shopFam = e.target.value; renderShop(); });
byId("shopWhoSel").addEventListener("change", function(e){ shopWho = e.target.value; renderShop(); });
byId("clearFilters").addEventListener("click", function(){
  shopFam = "All"; shopWho = "Everyone"; shopQuery = ""; byId("shopSearch").value = ""; renderShop();
});

/* ---------------- Wishlist ---------------- */
function toggleWish(id){
  var i = wishlist.indexOf(id);
  if (i > -1){ wishlist.splice(i,1); toast(prod(id).name + " removed from wishlist"); }
  else { wishlist.push(id); toast(prod(id).name + " saved to your wishlist ♥"); }
  updateCounts(); renderBest(); renderShop(); renderWishlist();
  if (currentProduct) renderProduct(currentProduct);
}
function renderWishlist(){
  var list = wishlist.map(prod).filter(Boolean);
  byId("wishGrid").innerHTML = list.map(cardHTML).join("");
  byId("wishEmpty").hidden = list.length > 0;
  bindCards(byId("wishGrid"));
}

/* ---------------- Tester-set builder ----------------
   The tester product page lets the customer choose HOW MANY testers
   (5–10), then search the available perfumes and select that many
   DIFFERENT fragrances. Selected fragrances collect in a list above
   the search bar (each removable); the moment the chosen quantity is
   reached the search bar disappears, and removing one brings it back.
   Add to Bag / Buy Now stay disabled until the set is complete. */
function testerComplete(){
  return testerQty >= 5 && testerQty <= 10 && testerSelections.length === testerQty;
}
function paintTesterResults(){
  var box = byId("testerResults");
  if (!box) return;
  var q = testerQuery.trim().toLowerCase();
  var matches = PRODUCTS.filter(function(p){
    if (isTesterId(p.id)) return false;
    if (testerSelections.indexOf(p.id) !== -1) return false;
    if (!q) return true;
    var hay = (p.name + " " + p.insp + " " + p.fam + " " + p.top + " " + p.heart + " " + p.base + " " + p.tag).toLowerCase();
    return hay.indexOf(q) !== -1;
  });
  box.innerHTML = matches.length ? matches.map(function(p){
    return '<button type="button" class="tester-result" data-tester-pick="' + p.id + '">' +
      '<img src="' + p.img + '" alt="" loading="lazy" decoding="async" />' +
      '<span class="tester-result-t"><b>' + esc(p.name) + '</b><span>' + esc(p.fam) + ' · ' + esc(p.who) + '</span></span>' +
      '<span class="tester-add">Add +</span></button>';
  }).join("") : '<p class="tester-empty">No fragrance matches that search.</p>';
  box.querySelectorAll("[data-tester-pick]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = b.getAttribute("data-tester-pick");
      if (!testerQty || testerSelections.length >= testerQty) return;
      if (testerSelections.indexOf(id) !== -1) return;
      testerSelections.push(id);
      testerQuery = "";
      paintTesterBuilder(!testerComplete());
    });
  });
}
function paintTesterBuilder(focusSearch){
  var box = byId("testerBuilder");
  var p = prod(TESTER_ID);
  if (!box || !p) return;
  /* Prune anything no longer in the catalogue / duplicated, and never
     keep more selections than the chosen quantity. */
  testerSelections = testerSelections.filter(function(id, idx){
    return prod(id) && !isTesterId(id) && testerSelections.indexOf(id) === idx;
  });
  if (testerQty && testerSelections.length > testerQty) testerSelections.length = testerQty;
  var complete = testerComplete();
  var total = (testerQty || 5) * p.price;
  var wished = wishlist.indexOf(p.id) > -1;
  var html =
    '<span class="fam" style="color:var(--butter);letter-spacing:.22em;text-transform:uppercase;font-size:.7rem;font-weight:500">How many testers? (5 ml each)</span>' +
    '<div class="tester-qty-add">' +
      '<select id="testerQtySel" class="sort tester-qty-sel" aria-label="How many testers">' +
        '<option value="" disabled hidden' + (testerQty ? "" : " selected") + '>Quantity</option>' +
        [5,6,7,8,9,10].map(function(n){
          return '<option value="' + n + '"' + (n === testerQty ? " selected" : "") + '>' + n + ' testers</option>';
        }).join("") +
      '</select>' +
      '<button class="btn" id="testerAdd"' + (complete ? "" : " disabled") + '>Add to Bag<span class="tester-add-total"> — ' + money(total) + '</span></button>' +
    '</div>' +
    '<p class="tester-progress">' + (testerQty
      ? testerSelections.length + " of " + testerQty + " selected" + (complete ? " — your set is complete." : " — search below and tap a fragrance to add it.")
      : "Choose 5, 6, 7, 8, 9 or 10 testers to begin.") + '</p>';
  if (testerSelections.length){
    html += '<div class="tester-selected"><p class="tester-selected-head">Your testers</p>' +
      testerSelections.map(function(id){
        var fp = prod(id);
        return '<div class="tester-chip"><img src="' + fp.img + '" alt="" loading="lazy" decoding="async" /><span>' + esc(fp.name) + '</span>' +
          '<button type="button" data-tester-remove="' + id + '" aria-label="Remove ' + esc(fp.name) + ' from your tester set">×</button></div>';
      }).join("") + '</div>';
  }
  if (testerQty && !complete){
    html += '<div class="field tester-search"><label for="testerSearch">Search fragrances</label>' +
      '<input id="testerSearch" type="search" placeholder="Search a scent or a note…" autocomplete="off" value="' + esc(testerQuery).replace(/"/g, "&quot;") + '" /></div>' +
      '<div id="testerResults" class="tester-results"></div>';
  }
  html += '<div class="price-row tester-total"><span class="price">' + money(total) + '</span>' +
    '<span style="color:var(--muted2);font-size:.9rem">' + (testerQty ? testerQty + " × " + money(p.price) + " per 5 ml tester" : "from · " + money(p.price) + " per 5 ml tester") + '</span></div>' +
    '<div class="pd-actions">' +
      '<button class="btn ghost" id="testerBuy"' + (complete ? "" : " disabled") + '>Buy Now</button>' +
      '<button class="btn ghost" id="testerWish">' + (wished ? "♥ Saved" : "♡ Save for later") + '</button>' +
    '</div>';
  box.innerHTML = html;
  var qtySel = byId("testerQtySel");
  if (qtySel) qtySel.addEventListener("change", function(){
    testerQty = parseInt(qtySel.value, 10) || 0;
    paintTesterBuilder(!testerComplete());
  });
  box.querySelectorAll("[data-tester-remove]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = b.getAttribute("data-tester-remove");
      testerSelections = testerSelections.filter(function(x){ return x !== id; });
      paintTesterBuilder(true);
    });
  });
  var input = byId("testerSearch");
  if (input){
    input.addEventListener("input", function(e){ testerQuery = e.target.value; paintTesterResults(); });
    paintTesterResults();
    /* Deliberately NO auto-focus on the search input: the mobile
       keyboard must only open when the customer taps the search bar
       themselves — not on choosing a quantity, and not again after
       tapping Add on a fragrance. */
  }
  var addBtn = byId("testerAdd");
  if (addBtn) addBtn.addEventListener("click", function(){ addTesterBundle(false); });
  var buyBtn = byId("testerBuy");
  if (buyBtn) buyBtn.addEventListener("click", function(){ addTesterBundle(true); });
  var wishBtn = byId("testerWish");
  if (wishBtn) wishBtn.addEventListener("click", function(){ toggleWish(TESTER_ID); });
}
function renderTesterProduct(p){
  byId("productDetail").innerHTML =
   '<div class="pd-grid"><div class="pd-img"><img src="' + p.img + '" alt="Evora ' + esc(p.name) + '" decoding="async" /></div>' +
   '<div class="pd-info"><p class="kicker">Tester Set · ' + esc(p.who) + ' · Discovery set</p>' +
   '<h1>' + esc(p.name) + '</h1><p class="insp">' + esc(p.insp) + '</p>' +
   '<div class="price-row"><span class="price">' + money(p.price * 5) + '</span>' +
   '<span style="color:var(--muted2);font-size:.95rem">from · ' + money(p.price) + ' per 5 ml tester</span></div>' +
   '<p class="desc">' + esc(p.desc) + '</p>' +
   '<div id="testerBuilder"></div>' +
   '<div class="assure">' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h11v9H3zM14 11h4l3 3v3h-7z"/><circle cx="7" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/></svg>2–4 day delivery</span>' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>Bank Transfer</span>' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6l7-3z"/><path d="m9 12 2 2 4-4"/></svg>Sealed &amp; authentic Evora</span></div>' +
   '</div></div>';
  paintTesterBuilder(false);
  var also = bestProducts();
  byId("alsoGrid").innerHTML = also.map(cardHTML).join("");
  bindCards(byId("alsoGrid"));
  loadReviews(p.id);
}

/* ---------------- Product page ---------------- */
function openProduct(id, opts){
  var same = currentProduct === id;
  currentProduct = id; pdSize = 50; pdQty = 1;
  /* A fresh visit to the tester page starts a fresh set; returning to
     it via Back/Forward (same product) keeps the selections made. */
  if (isTesterId(id) && !same){ testerQty = 0; testerSelections = []; testerQuery = ""; }
  renderProduct(id);
  show("product", opts);
}
function renderProduct(id){
  var p = prod(id); if (!p) return;
  if (isTesterId(id)){ renderTesterProduct(p); return; }
  var price = priceFor(p, pdSize), was = wasFor(p, pdSize);
  var save = Math.round((1 - price/was) * 100);
  var wished = wishlist.indexOf(p.id) > -1;
  byId("productDetail").innerHTML =
   '<div class="pd-grid"><div class="pd-img"><img src="' + p.img + '" alt="Evora ' + esc(p.name) + ' perfume bottle" decoding="async" /></div>' +
   '<div class="pd-info"><p class="kicker">' + esc(p.fam) + ' · ' + esc(p.who) + ' · Eau de Parfum</p>' +
   '<h1>' + esc(p.name) + '</h1><p class="insp">Evora impression, inspired by ' + esc(p.insp) + '</p>' +
   '<div class="price-row"><span class="price">' + money(price) + '</span><span class="price-was">' + money(was) + '</span><span class="save">Save ' + save + '%</span></div>' +
   '<p class="desc">' + esc(p.desc) + '</p>' +
   '<span class="fam" style="color:var(--butter);letter-spacing:.22em;text-transform:uppercase;font-size:.7rem;font-weight:500">Bottle size</span>' +
   '<div class="size-row" style="margin-top:.6rem">' + SIZES.map(function(s){
      return '<button class="size-pill' + (s.ml===pdSize ? " on" : "") + '" data-pd-size="' + s.ml + '">' + s.label + ' — ' + money(priceFor(p, s.ml)) + '</button>';
    }).join("") + '</div>' +
   '<div class="pyramid">' +
     '<div class="row"><b>Top</b><span>' + esc(p.top) + '</span></div>' +
     '<div class="row"><b>Heart</b><span>' + esc(p.heart) + '</span></div>' +
     '<div class="row"><b>Base</b><span>' + esc(p.base) + '</span></div></div>' +
   '<div class="meters">' +
     '<div class="meter"><label>Longevity · 8–12 hrs</label><div class="bar"><i style="width:' + p.longevity + '%"></i></div></div>' +
     '<div class="meter"><label>Sillage · Projection</label><div class="bar"><i style="width:' + p.sillage + '%"></i></div></div></div>' +
   '<div class="qty-row"><span style="color:var(--muted);font-size:.85rem;letter-spacing:.14em;text-transform:uppercase">Quantity</span>' +
     '<span class="qty"><button id="qMinus" aria-label="Decrease quantity">−</button><span id="qVal">1</span><button id="qPlus" aria-label="Increase quantity">+</button></span></div>' +
   '<div class="pd-actions"><button class="btn" id="pdAdd">Add to Bag — ' + money(price) + '</button>' +
   '<button class="btn ghost" id="pdWish">' + (wished ? "♥ Saved" : "♡ Save for later") + '</button></div>' +
   '<div class="assure">' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h11v9H3zM14 11h4l3 3v3h-7z"/><circle cx="7" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/></svg>2–4 day delivery</span>' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>Bank Transfer</span>' +
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6l7-3z"/><path d="m9 12 2 2 4-4"/></svg>Sealed &amp; authentic Evora</span></div>' +
   '<p style="color:var(--muted2);font-size:.82rem;margin-top:1.4rem">An Evora impression inspired by a designer original — crafted and bottled by Evora, not affiliated with the original brand.</p>' +
   '</div></div>';
  byId("productDetail").querySelectorAll("[data-pd-size]").forEach(function(b){
    b.addEventListener("click", function(){ pdSize = parseInt(b.getAttribute("data-pd-size"), 10); renderProduct(id); });
  });
  byId("qMinus").addEventListener("click", function(){ if (pdQty > 1){ pdQty--; byId("qVal").textContent = pdQty; } });
  byId("qPlus").addEventListener("click", function(){ if (pdQty < 10){ pdQty++; byId("qVal").textContent = pdQty; } });
  byId("pdAdd").addEventListener("click", function(){ addToCart(id, pdSize, pdQty); });
  byId("pdWish").addEventListener("click", function(){ toggleWish(id); });
  var also = PRODUCTS.filter(function(x){ return x.id !== id && !isTesterId(x.id) && (x.fam === p.fam || x.who === p.who); }).slice(0,4);
  if (also.length < 4) also = also.concat(PRODUCTS.filter(function(x){ return x.id !== id && !isTesterId(x.id) && also.indexOf(x) === -1; })).slice(0,4);
  byId("alsoGrid").innerHTML = also.map(cardHTML).join("");
  bindCards(byId("alsoGrid"));
  loadReviews(id);
}

/* ---------------- Reviews ---------------- */
/* Guest reviews on the product page — no login needed. The section
   lives in #reviewsSection (page.jsx, between the product detail and
   the also-like cards) so re-rendering the product detail on a size
   change never wipes it. loadReviews only fetches when the product
   changes (or after a successful submit); otherwise it re-renders
   from the cached list. */
var reviewsFor = null, productReviews = [], reviewRating = 5;
function starsHTML(rating){
  var out = "";
  for (var i = 1; i <= 5; i++) out += i <= rating ? "★" : "☆";
  return out;
}
function fmtReviewDate(d){
  if (!d) return "";
  try { return new Date(d).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; }
}
function renderReviews(){
  var box = byId("reviewsSection");
  if (!box || !currentProduct) return;
  var p = prod(currentProduct);
  var list = productReviews;
  var avg = 0;
  if (list.length) avg = list.reduce(function(n, r){ return n + (Number(r.rating) || 0); }, 0) / list.length;
  var html = '<div class="rv-sec"><div class="sec-head"><div><p class="kicker">Customer reviews</p><h2>Reviews</h2></div>' +
    '<div class="rv-avg">' + (list.length ? '<span class="rv-stars">' + starsHTML(Math.round(avg)) + '</span><span>' + avg.toFixed(1) + ' · ' + list.length + ' review' + (list.length === 1 ? '' : 's') + '</span>' : '<span>No reviews yet — be the first to review</span>') + '</div></div>';
  if (!list.length) {
    html += '<p style="color:var(--muted)">No one has reviewed ' + esc(p ? p.name : 'this scent') + ' yet.</p>';
  } else {
    html += list.map(function(r){
      var imgs = Array.isArray(r.images) ? r.images.filter(function(u){ return typeof u === "string" && u.indexOf("http") === 0; }).slice(0, 3) : [];
      return '<div class="rv-item"><div class="rv-item-head"><b>' + esc(r.customer_name) + '</b><span class="rv-stars">' + starsHTML(Number(r.rating) || 0) + '</span><span class="rv-date">' + esc(fmtReviewDate(r.created_at)) + '</span></div>' +
        '<p>' + esc(r.review) + '</p>' +
        (imgs.length ? '<div class="rv-imgs">' + imgs.map(function(u){ return '<img src="' + esc(u) + '" alt="Review photo" loading="lazy" decoding="async" />'; }).join("") + '</div>' : '') +
        '</div>';
    }).join("");
  }
  html += '<div class="rv-form panel"><h3>Write a Review</h3>' +
    '<div class="field"><label for="rvName">Your name</label><input id="rvName" type="text" autocomplete="off" placeholder="Your name" maxlength="120" /></div>' +
    '<div class="field"><label for="rvEmail">Email (optional)</label><input id="rvEmail" type="email" autocomplete="off" placeholder="you@example.com (optional)" maxlength="200" /></div>' +
    '<div class="field"><label>Your rating</label><div class="rv-stars-pick" id="rvStars">' +
      [1,2,3,4,5].map(function(n){ return '<button type="button" class="rv-star-btn' + (n <= reviewRating ? ' on' : '') + '" data-rate="' + n + '" aria-label="' + n + ' star' + (n === 1 ? '' : 's') + '">' + (n <= reviewRating ? '★' : '☆') + '</button>'; }).join("") +
    '</div></div>' +
    '<div class="field"><label for="rvText">Your review</label><textarea id="rvText" rows="4" placeholder="What did you think of this scent?" maxlength="2000"></textarea></div>' +
    '<div class="field"><label for="rvPhotos">Photos (optional, up to 3)</label><input id="rvPhotos" type="file" accept="image/*" multiple /><div id="rvPhotoPrev" class="rv-photos-prev"></div></div>' +
    '<button class="btn" type="button" id="rvSubmit">Submit Review</button></div></div>';
  box.innerHTML = html;
  box.querySelectorAll(".rv-star-btn").forEach(function(b){
    b.addEventListener("click", function(){ reviewRating = parseInt(b.getAttribute("data-rate"), 10) || 5; paintReviewStars(); });
  });
  var photoInput = byId("rvPhotos");
  if (photoInput) photoInput.addEventListener("change", paintReviewPhotos);
  byId("rvSubmit").addEventListener("click", submitReview);
}
function paintReviewStars(){
  var row = byId("rvStars");
  if (!row) return;
  row.querySelectorAll(".rv-star-btn").forEach(function(b){
    var n = parseInt(b.getAttribute("data-rate"), 10);
    b.textContent = n <= reviewRating ? "★" : "☆";
    b.classList.toggle("on", n <= reviewRating);
  });
}
var MAX_RV_PHOTO_BYTES = 5 * 1024 * 1024;
/* The photos attached to the review being written (max 3, images only,
   5 MB each). Read from the file input at submit time — the form is
   re-rendered on product change / after a submit, which clears it. */
function reviewPhotoFiles(){
  var input = byId("rvPhotos");
  if (!input || !input.files) return [];
  var files = [];
  for (var i = 0; i < input.files.length && files.length < 3; i++){
    var f = input.files[i];
    if (!f || typeof f.type !== "string" || f.type.indexOf("image/") !== 0) continue;
    if (f.size > MAX_RV_PHOTO_BYTES) continue;
    files.push(f);
  }
  return files;
}
function paintReviewPhotos(){
  var prev = byId("rvPhotoPrev");
  if (!prev) return;
  var input = byId("rvPhotos");
  var files = reviewPhotoFiles();
  if (input && input.files){
    if (input.files.length > 3) toast("Up to 3 photos — only the first 3 will be attached.");
    var skipped = 0;
    for (var i = 0; i < input.files.length; i++){
      var f = input.files[i];
      if (!f || typeof f.type !== "string" || f.type.indexOf("image/") !== 0 || f.size > MAX_RV_PHOTO_BYTES) skipped++;
    }
    if (skipped) toast("Some photos were skipped — only images under 5 MB are accepted.");
  }
  prev.innerHTML = files.map(function(f){
    var url = "";
    try { url = URL.createObjectURL(f); } catch (e) {}
    return url ? '<img src="' + esc(url) + '" alt="Photo preview" loading="lazy" decoding="async" />' : "";
  }).join("");
}
function loadReviews(id, force){
  if (!force && reviewsFor === id) { renderReviews(); return; }
  reviewsFor = id; reviewRating = 5;
  var box = byId("reviewsSection");
  if (box) box.innerHTML = '<div class="rv-sec"><p style="color:var(--muted)">Loading reviews…</p></div>';
  fetch("/api/reviews?product_id=" + encodeURIComponent(id))
    .then(function(r){ return r.json().catch(function(){ return {}; }); })
    .then(function(d){
      if (reviewsFor !== id) return; /* user moved to another product */
      productReviews = Array.isArray(d.reviews) ? d.reviews : [];
      renderReviews();
    })
    .catch(function(){
      if (reviewsFor !== id) return;
      productReviews = [];
      renderReviews();
    });
}
function submitReview(){
  var name = byId("rvName").value.trim();
  var email = byId("rvEmail").value.trim();
  var text = byId("rvText").value.trim();
  if (name.length < 2){ toast("Please enter your name."); return; }
  if (text.length < 2){ toast("Please write your review."); return; }
  if (!reviewRating || reviewRating < 1 || reviewRating > 5){ toast("Please choose a star rating from 1 to 5."); return; }
  var btn = byId("rvSubmit");
  if (btn) btn.disabled = true;
  /* Photos are optional: upload them first (in parallel), then submit
     the review with the returned URLs. A review without photos works
     exactly as before — no upload calls at all. */
  function sendReview(imageUrls){
    fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: currentProduct, customer_name: name, email: email, rating: reviewRating, review: text, images: imageUrls })
    }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
      if (btn) btn.disabled = false;
      if (d && d.saved){
        toast("Thank you — your review is live!");
        reviewRating = 5;
        loadReviews(currentProduct, true);
      } else {
        toast((d && d.error) || "Could not save your review — please try again.");
      }
    }).catch(function(){
      if (btn) btn.disabled = false;
      toast("Could not save your review — please try again.");
    });
  }
  var photos = reviewPhotoFiles();
  if (!photos.length){ sendReview([]); return; }
  var uploads = photos.map(function(f){
    var fd = new FormData();
    fd.append("file", f);
    return fetch("/api/reviews/upload", { method: "POST", body: fd })
      .then(function(r){ return r.json().catch(function(){ return {}; }); })
      .then(function(d){ return (d && d.uploaded && d.url) ? String(d.url) : null; })
      .catch(function(){ return null; });
  });
  Promise.all(uploads).then(function(urls){
    var good = urls.filter(function(u){ return !!u; });
    if (good.length < photos.length) toast("Some photos could not be uploaded — your review will be posted with the ones that worked.");
    sendReview(good);
  });
}

/* ---------------- Cart ---------------- */
function cartCount(){ return cart.reduce(function(n, i){ return n + i.qty; }, 0); }
function cartSubtotal(){ return cart.reduce(function(n, i){ return n + cartItemTotal(i); }, 0); }
function updateCounts(){
  var n = cartCount();
  byId("bagCount").hidden = n === 0; byId("bagCount").textContent = n;
  byId("drawerCount").textContent = n ? "(" + n + ")" : "";
  byId("wishCount").hidden = wishlist.length === 0; byId("wishCount").textContent = wishlist.length;
  if (byId("mobBagCount")){ byId("mobBagCount").hidden = n === 0; byId("mobBagCount").textContent = n; }
  if (byId("mobWishCount")){ byId("mobWishCount").hidden = wishlist.length === 0; byId("mobWishCount").textContent = wishlist.length; }
}
function addToCart(id, ml, qty, skipToast){
  /* A tester bundle can only enter the bag complete, via the builder. */
  if (isTesterId(id)){ openProduct(id); return; }
  var found = null;
  cart.forEach(function(i){ if (i.id === id && i.ml === ml) found = i; });
  if (found) found.qty = Math.min(10, found.qty + qty); else cart.push({ id:id, ml:ml, qty:qty });
  updateCounts(); renderDrawer(); saveCart();
  /* Adding never auto-opens the bag drawer — a toast confirms the add
     and the badge updates; the drawer opens only from the bag icon.
     Buy Now passes skipToast and goes straight to checkout. */
  if (skipToast) return;
  toast(prod(id).name + " (" + ml + " ml) added to your bag");
}
/* Buy Now: same 50 ml / qty 1 add as the card's Add to Bag, but straight to
   checkout — the drawer never opens. Same three calls as #goCheckout. */
function buyNow(id){
  if (isTesterId(id)){ openProduct(id); return; }
  addToCart(id, 50, 1, true);
  closeDrawer(); renderSummary(); show("checkout");
}
/* Add the configured tester set as ONE cart item recording the chosen
   fragrance NAMES (that is what the order JSON and the admin panel
   show). Identical sets merge into one line; different selections
   stay separate lines. buyNow=true goes straight to checkout. */
function addTesterBundle(buyNowFlag){
  if (!testerComplete()){ toast("Please select all " + (testerQty || 5) + " testers first."); return; }
  var names = testerSelections.map(function(id){ return prod(id).name; });
  var key = names.slice().sort().join("|");
  var found = null;
  cart.forEach(function(i){
    if (isTesterId(i.id) && i.testerQty === testerQty && Array.isArray(i.testers) && i.testers.slice().sort().join("|") === key) found = i;
  });
  if (found) found.qty = Math.min(10, found.qty + 1);
  else cart.push({ id: TESTER_ID, ml: 50, qty: 1, testerQty: testerQty, testers: names });
  updateCounts(); renderDrawer(); saveCart();
  if (buyNowFlag){ closeDrawer(); renderSummary(); show("checkout"); return; }
  /* Same as addToCart: toast + badge only, the drawer stays closed. */
  toast("Your " + testerQty + "-tester set was added to your bag");
}
function renderDrawer(){
  var box = byId("drawerItems");
  if (!cart.length){
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:2.6rem 1rem"><p style="font-family:var(--serif);font-size:1.3rem;color:var(--cream)">Your bag is empty</p><p>Add a scent you love and it will appear here.</p></div>';
  } else {
    box.innerHTML = cart.map(function(i, idx){
      var p = prod(i.id);
      return '<div class="citem"><img src="' + p.img + '" alt="" />' +
        '<div class="t"><b>' + esc(p.name) + '</b><span>' + esc(cartItemDetail(i)) + '</span>' +
        '<div class="row2"><span class="qty"><button data-dec="' + idx + '" aria-label="Decrease">−</button><span>' + i.qty + '</span><button data-inc="' + idx + '" aria-label="Increase">+</button></span>' +
        '<b style="color:var(--butter);font-family:var(--serif)">' + money(cartItemTotal(i)) + '</b></div>' +
        '<button class="rm" data-rm="' + idx + '">Remove</button></div></div>';
    }).join("");
  }
  box.querySelectorAll("[data-inc]").forEach(function(b){ b.addEventListener("click", function(){ var i = +b.getAttribute("data-inc"); cart[i].qty = Math.min(10, cart[i].qty + 1); syncCart(); }); });
  box.querySelectorAll("[data-dec]").forEach(function(b){ b.addEventListener("click", function(){ var i = +b.getAttribute("data-dec"); cart[i].qty--; if (cart[i].qty < 1) cart.splice(i,1); syncCart(); }); });
  box.querySelectorAll("[data-rm]").forEach(function(b){ b.addEventListener("click", function(){ cart.splice(+b.getAttribute("data-rm"), 1); syncCart(); }); });
  var sub = cartSubtotal();
  byId("drawerSub").textContent = money(sub);
  byId("drawerFree").textContent = !cart.length ? "" : (sub >= FREE_OVER ? "You have unlocked FREE delivery." : "Add " + money(FREE_OVER - sub) + " more for free delivery.");
  byId("goCheckout").disabled = !cart.length;
}
function syncCart(){ updateCounts(); renderDrawer(); saveCart(); }
function openDrawer(){ renderDrawer(); byId("drawer").classList.add("show"); byId("overlay").classList.add("show"); }
function closeDrawer(){ byId("drawer").classList.remove("show"); byId("overlay").classList.remove("show"); }
byId("bagBtn").addEventListener("click", openDrawer);
byId("closeDrawer").addEventListener("click", closeDrawer);
byId("overlay").addEventListener("click", closeDrawer);
byId("keepShopping").addEventListener("click", closeDrawer);
byId("backToBag").addEventListener("click", openDrawer);
byId("goCheckout").addEventListener("click", function(){
  if (!cart.length) return;
  closeDrawer(); renderSummary(); show("checkout");
});

/* ---------------- Checkout ---------------- */
function deliveryFee(){ return cartSubtotal() >= FREE_OVER || !cart.length ? 0 : DELIVERY; }
function renderSummary(){
  byId("sumItems").innerHTML = cart.map(function(i){
    var p = prod(i.id);
    return '<div class="sum-item"><img src="' + p.img + '" alt="" /><div class="t"><b>' + esc(p.name) + '</b><span>' + esc(isTesterId(i.id) ? cartItemDetail(i) + " × " + i.qty : cartItemDetail(i, true)) + '</span></div><b>' + money(cartItemTotal(i)) + '</b></div>';
  }).join("");
  var sub = cartSubtotal(), fee = deliveryFee();
  byId("sumSub").textContent = money(sub);
  byId("sumDel").textContent = fee === 0 ? "FREE" : money(fee);
  byId("freeNote").textContent = fee === 0 && cart.length ? "Free delivery unlocked — your order is over Rs. 5,000." : "";
  byId("sumTotal").textContent = money(sub + fee);
}
function fieldOK(input, test){
  var f = input.closest(".field"); var ok = test(input.value.trim());
  if (f) f.classList.toggle("invalid", !ok);
  return ok;
}

/* ---------------- Step 1: order flow groundwork ----------------
   Orders are saved two ways, neither blocks the confirmation:
   - First, POST /api/orders (server-side, service-role key in Vercel).
   - If that is not configured, the browser anon client inserts the
     order directly into Supabase (needs NEXT_PUBLIC_SUPABASE_URL and
     NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel, and the orders table).
   WhatsApp and mobile-wallet payment numbers are NOT used right now,
   on purpose — they stay blank until the owner asks for them.
   A failed save only console.warns; the confirmation still shows. */
function envVal(name){
  try { return (typeof process !== "undefined" && process.env && process.env[name]) || ""; }
  catch (e) { return ""; }
}
function renderPayDetails(){
  var box = byId("payDetails");
  if (!box) return;
  var rows = [];
  var jazzNo = envVal("NEXT_PUBLIC_JAZZCASH_NUMBER");
  var jazzTitle = envVal("NEXT_PUBLIC_JAZZCASH_TITLE");
  var easyNo = envVal("NEXT_PUBLIC_EASYPAISA_NUMBER");
  var easyTitle = envVal("NEXT_PUBLIC_EASYPAISA_TITLE");
  if (jazzNo) rows.push('<div class="sum-row"><span>JazzCash' + (jazzTitle ? " (" + esc(jazzTitle) + ")" : "") + '</span><b>' + esc(jazzNo) + '</b></div>');
  if (easyNo) rows.push('<div class="sum-row"><span>Easypaisa' + (easyTitle ? " (" + esc(easyTitle) + ")" : "") + '</span><b>' + esc(easyNo) + '</b></div>');
  box.innerHTML = rows.length
    ? rows.join("")
    : '<p class="free-note">Payment is by bank transfer — we will share the account details when we call to confirm your order.</p>';
}
/* Anon fallback save. The anon role cannot read the assigned order number
   back (no SELECT policy on orders), so it first reserves the next
   sequential number via the reserve_evora_order_no() RPC, then inserts
   with that number. Returns a Promise resolving to the order number, or
   null when the save fails. */
function saveOrderToSupabase(o){
  if (!supabase) return Promise.resolve(null);
  return supabase.rpc("reserve_evora_order_no").then(function(r){
    var no = (r && typeof r.data === "string") ? r.data : null;
    if (!no) return null;
    return supabase.from("orders").insert({
      order_no: no, customer_name: o.name, phone: o.phone,
      city: o.city, postcode: o.postcode || null, address: o.addr,
      email: o.email || null,
      note: o.note || null, payment_method: o.pay, items: o.items,
      subtotal: o.sub, delivery_fee: o.fee, total: o.total,
      status: "pending"
    }).then(function(res){
      if (res && res.error){ console.warn("Evora: order could not be saved to Supabase:", res.error.message); return null; }
      return no;
    });
  }).catch(function(e){
    console.warn("Evora: order could not be saved to Supabase:", e && e.message ? e.message : e);
    return null;
  });
}
/* Save via the server route first (it uses the service-role key, so it
   does not depend on the browser anon key, and the database assigns the
   sequential order number — the route returns it). If the server route
   is not configured or the save fails, fall back to the anon client
   insert. Returns a Promise resolving to the assigned order number
   (EV-YYYY-NNNN), or null when both paths fail. */
function saveOrder(o){
  try {
    return fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: o.name, phone: o.phone,
        city: o.city, postcode: o.postcode || "", address: o.addr,
        email: o.email || "", note: o.note || "", payment_method: o.pay,
        items: o.items, subtotal: o.sub, delivery_fee: o.fee, total: o.total
      })
    }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
      if (d && d.saved && d.order_no) return String(d.order_no);
      return saveOrderToSupabase(o);
    }).catch(function(){ return saveOrderToSupabase(o); });
  } catch (e) {
    return saveOrderToSupabase(o);
  }
}
function paymentLabel(pay){
  if (pay === "Cash on Delivery") return "Cash on Delivery (COD)";
  return pay;
}
function renderConfirmation(o){
  var emailEl = byId("confirmEmail");
  if (emailEl) emailEl.textContent = o.email || "\u2014";
  var cityLine = o.city + (o.postcode ? " " + o.postcode : "");
  var addrHtml = esc(o.name) + "<br/>" + esc(o.addr) + "<br/>" + esc(cityLine) + "<br/>Pakistan<br/>" + esc(o.phone);
  var shipEl = byId("confirmShipAddr");
  if (shipEl) shipEl.innerHTML = addrHtml;
  var billEl = byId("confirmBillAddr");
  if (billEl) billEl.innerHTML = addrHtml;
  var payEl = byId("confirmPayMethod");
  if (payEl) payEl.textContent = paymentLabel(o.pay) + " \u00b7 " + money(o.total) + " PKR";
  var subEl = byId("confirmSub");
  if (subEl) subEl.textContent = money(o.sub);
  var feeEl = byId("confirmFee");
  if (feeEl) feeEl.textContent = o.fee === 0 ? "FREE" : money(o.fee);
}
byId("checkoutForm").addEventListener("submit", function(e){
  e.preventDefault();
  if (!cart.length){ toast("Your bag is empty"); return; }
  var ok = true;
  ok = fieldOK(byId("fName"), function(v){ return v.length >= 3; }) && ok;
  ok = fieldOK(byId("fPhone"), function(v){ var d = v.replace(/\D/g,""); return d.length === 11 && d.indexOf("03") === 0; }) && ok;
  ok = fieldOK(byId("fCity"), function(v){ return v.length >= 2; }) && ok;
  ok = fieldOK(byId("fPostcode"), function(v){ return /^\d{5}$/.test(v); }) && ok;
  ok = fieldOK(byId("fEmail"), function(v){ return v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }) && ok;
  ok = fieldOK(byId("fAddr"), function(v){ return v.length >= 8; }) && ok;
  if (!ok){ toast("Please complete the highlighted fields"); return; }
  var pay = document.querySelector('input[name="pay"]:checked').value;
  var sub = cartSubtotal(), fee = deliveryFee(), total = sub + fee;
  var orderData = {
    name: byId("fName").value.trim(), phone: byId("fPhone").value.trim(),
    city: byId("fCity").value.trim(),
    postcode: (byId("fPostcode") ? byId("fPostcode").value.trim() : ""),
    addr: byId("fAddr").value.trim(),
    email: byId("fEmail").value.trim() || (currentUser ? currentUser.email : ""), note: byId("fNote").value.trim(),
    pay: pay, items: cart.slice(), sub: sub, fee: fee, total: total
  };
  /* The confirmation must show the REAL sequential order number from the
     server, so we wait for the save before rendering it. A short wait is
     fine — the button shows "Placing your order…" meanwhile. If both
     save paths fail, the confirmation still shows with a local number,
     but that order is not in the database. */
  var btn = byId("placeOrderBtn");
  if (btn){ btn.disabled = true; btn.textContent = "Placing your order…"; }
  saveOrder(orderData).then(function(assignedNo){
    if (btn){ btn.disabled = false; btn.textContent = "Place order"; }
    var no = assignedNo || ("EV-" + Date.now().toString(36).toUpperCase().slice(-6));
    lastOrder = {
      no: no,
      name: orderData.name, phone: orderData.phone, city: orderData.city,
      postcode: orderData.postcode, addr: orderData.addr, email: orderData.email,
      note: orderData.note, pay: orderData.pay, items: orderData.items,
      sub: orderData.sub, fee: orderData.fee, total: orderData.total
    };
    byId("ordNo").textContent = lastOrder.no;
    byId("ordLine").textContent = "Thank you, " + lastOrder.name.split(" ")[0] + ". Your perfumes are being prepared for delivery to " + lastOrder.city + " — payment by " + pay.toLowerCase() + ".";
    renderConfirmation(lastOrder);
    byId("confirmItems").innerHTML = lastOrder.items.map(function(i){
      var p = prod(i.id);
      return '<div class="sum-item"><img src="' + p.img + '" alt="" /><div class="t"><b>' + esc(p.name) + '</b><span>' + esc(isTesterId(i.id) ? cartItemDetail(i) + " × " + i.qty : cartItemDetail(i, true)) + '</span></div><b>' + money(cartItemTotal(i)) + '</b></div>';
    }).join("");
    byId("confirmTotal").textContent = money(lastOrder.total);
    cart = []; syncCart();
    show("confirm");
  });
});
byId("dlOrder").addEventListener("click", function(){
  if (!lastOrder) return;
  var lines = ["EVORA — ORDER SUMMARY", "========================", "Order number: " + lastOrder.no,
    "Name: " + lastOrder.name, "Phone: " + lastOrder.phone,
    "Email: " + (lastOrder.email || "-"),
    "City: " + lastOrder.city + (lastOrder.postcode ? " " + lastOrder.postcode : ""),
    "Address: " + lastOrder.addr, "Payment: " + paymentLabel(lastOrder.pay) + " - " + money(lastOrder.total) + " PKR", "", "Items:"];
  lastOrder.items.forEach(function(i){ lines.push("- " + orderItemText(i) + " — " + money(cartItemTotal(i))); });
  lines.push("", "Subtotal: " + money(lastOrder.sub), "Delivery: " + (lastOrder.fee === 0 ? "FREE" : money(lastOrder.fee)), "Total: " + money(lastOrder.total));
  if (lastOrder.note) lines.push("Note: " + lastOrder.note);
  var blob = new Blob([lines.join("\n")], { type:"text/plain" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "Evora-order-" + lastOrder.no + ".txt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
});

/* ---------------- Contact + newsletter ---------------- */
byId("contactForm").addEventListener("submit", function(e){
  e.preventDefault();
  var ok = true;
  ok = fieldOK(byId("cName"), function(v){ return v.length >= 2; }) && ok;
  ok = fieldOK(byId("cPhone"), function(v){ return v.replace(/\D/g,"").length >= 10; }) && ok;
  ok = fieldOK(byId("cMsg"), function(v){ return v.length >= 5; }) && ok;
  if (!ok){ toast("Please complete the highlighted fields"); return; }
  /* Step 2: also save the message (if the API is configured). The
     copy-message panel below still shows either way. */
  try {
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: byId("cName").value.trim(),
        phone: byId("cPhone").value.trim(),
        message: byId("cMsg").value.trim()
      })
    }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
      if (d && d.saved) toast("Message sent — we will reply within a day");
    }).catch(function(){ /* keep the copy-message behaviour */ });
  } catch (e) { /* keep the copy-message behaviour */ }
  var text = "Assalam-o-Alaikum Evora,\n\nTopic: " + byId("cTopic").value + "\n\n" + byId("cMsg").value.trim() + "\n\n— " + byId("cName").value.trim() + " (" + byId("cPhone").value.trim() + ")";
  byId("contactText").textContent = text;
  byId("mailMsg").href = "mailto:?subject=" + encodeURIComponent("Evora — " + byId("cTopic").value) + "&body=" + encodeURIComponent(text);
  byId("contactReady").hidden = false;
  byId("contactReady").scrollIntoView({ behavior:"smooth", block:"center" });
});
byId("copyMsg").addEventListener("click", function(){
  var text = byId("contactText").textContent;
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ toast("Message copied — paste it into WhatsApp or email"); });
  } else { toast("Copy not available here — long-press the message to copy"); }
});
/* Newsletter signup — saved for real via POST /api/newsletter
   (service-role key first, anon insert as fallback). "Welcome" only
   shows when the save actually succeeded; a failed save says so
   honestly instead of pretending the email was kept. */
function subscribeEmail(email, source){
  return fetch("/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, source: source || "website" })
  }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
    return !!(d && d.saved);
  }).catch(function(){ return false; });
}
byId("newsForm").addEventListener("submit", function(e){
  e.preventDefault();
  var v = byId("newsEmail").value.trim();
  var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  var errEl = byId("newsErr"), doneEl = byId("newsDone");
  if (!ok){
    errEl.textContent = "Please enter a valid email address.";
    errEl.hidden = false;
    doneEl.hidden = true;
    return;
  }
  errEl.hidden = true;
  doneEl.hidden = true;
  subscribeEmail(v, "website").then(function(saved){
    if (saved){
      doneEl.hidden = false;
      byId("newsForm").reset();
    } else {
      errEl.textContent = "We could not save your email right now — please try again later.";
      errEl.hidden = false;
    }
  });
});
/* Order confirmation opt-in: "Email me with news and offers". The
   checkbox was previously wired to nothing. Checking it subscribes
   the order's email (source: order-opt-in); unchecking does nothing. */
var optIn = byId("newsOptIn");
if (optIn) optIn.addEventListener("change", function(){
  if (!optIn.checked || !lastOrder || !lastOrder.email) return;
  subscribeEmail(lastOrder.email, "order-opt-in").then(function(saved){
    if (saved) toast("You're on the list — news and offers will come to " + lastOrder.email);
  });
});

/* ---------------- Account: Track Order (live, with this-visit fallback) ---------------- */
(function(){
  var form = byId("accountForm");
  if (!form) return;
  /* Live updates (Dast-e-Hunar pattern): after an order is found,
     re-run the same lookup every 20 seconds so an admin status
     change shows without a new search. Silent on failure — the last
     good result stays until the next poll. */
  var trackPollId = null;
  function stopTrackPoll(){ if (trackPollId){ clearInterval(trackPollId); trackPollId = null; } }
  /* Re-fetch the tracked order and re-render it. Used by the 20s poll
     AND by the instant Realtime update below — one path, no duplication. */
  function refetchTrackedOrder(){
    if (!lastTrackNo || !lastTrackPhone) return;
    var out = byId("accountResult");
    if (!out) return;
    fetch("/api/orders?order_no=" + encodeURIComponent(lastTrackNo) + "&phone=" + encodeURIComponent(lastTrackPhone))
      .then(function(r){ return r.json().catch(function(){ return {}; }); })
      .then(function(d){
        if (d && d.found && d.order) renderOrder(out, d.order, true);
        /* Otherwise keep showing the last good result; the next poll retries. */
      })
      .catch(function(){ /* keep the last good result */ });
  }
  function startTrackPoll(){
    stopTrackPoll();
    if (!lastTrackNo || !lastTrackPhone) return;
    trackPollId = setInterval(function(){
      if (document.hidden) return;
      refetchTrackedOrder();
    }, 20000);
  }
  trackPollStart = startTrackPoll;
  trackPollStop = stopTrackPoll;
  /* Instant order-status updates (Supabase Realtime Broadcast): when the
     admin changes an order's status, the server broadcasts {order_no,
     status} on the "evora-orders" channel. This subscribes while the
     account view is open (same lifecycle as the track poll, via
     ordersChannelStart/Stop in show()) and re-fetches the affected order
     at once. The 20s poll stays as the fallback if Realtime drops. */
  var ordersChannel = null;
  ordersChannelStart = function(){
    if (ordersChannel || !supabase) return;
    try {
      ordersChannel = supabase.channel("evora-orders");
      ordersChannel.on("broadcast", { event: "status" }, function(msg){
        var p = (msg && msg.payload) || {};
        var no = String(p.order_no || "").toUpperCase();
        if (!no) return;
        if (no === lastTrackNo && lastTrackPhone) refetchTrackedOrder();
        if (currentUser) loadMyOrders(true);
      }).subscribe();
    } catch (e) { ordersChannel = null; }
  };
  ordersChannelStop = function(){
    if (ordersChannel){ try { ordersChannel.unsubscribe(); } catch (e) {} ordersChannel = null; }
  };
  function renderOrder(out, o, live){
    var items = (o.items || []).map(orderItemText).join(", ");
    var date = "";
    try { if (o.created_at) date = new Date(o.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); } catch (e) {}
    var no = o.no || o.order_no, name = o.name || o.customer_name, pay = o.pay || o.payment_method;
    out.innerHTML = "Order <b>" + esc(no) + "</b> \u2014 " + esc(name) + ", " + esc(o.city) + (date ? ", " + esc(date) : "")
      + "<br/>Status: <b>" + esc(o.status || "pending") + "</b> \u00b7 Total " + money(o.total)
      + (pay ? " \u00b7 " + esc(pay) : "") + (items ? "<br/>" + esc(items) : "")
      + (live ? "<br/><span style=\"display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)\"><span style=\"display:inline-block;width:8px;height:8px;border-radius:50%;background:#2E7D32\"></span>Live \u2014 this status updates automatically</span>" : "<br/><span>Shown from this visit \u2014 live lookup is not set up yet.</span>");
  }
  function fallbackLookup(no, out){
    if (lastOrder && lastOrder.no.toUpperCase() === no){
      renderOrder(out, lastOrder, false);
    } else {
      out.textContent = "No order with that number was placed in this visit. Please check the order number on your confirmation screen.";
    }
  }
  form.addEventListener("submit", function(e){
    e.preventDefault();
    /* A new lookup stops the old order's poll; it restarts below
       only if this lookup finds an order. */
    stopTrackPoll();
    lastTrackNo = ""; lastTrackPhone = "";
    var no = byId("accountOrderNo").value.trim().toUpperCase();
    var phone = byId("accountPhone") ? byId("accountPhone").value.trim() : "";
    var out = byId("accountResult");
    if (!no){ out.textContent = "Please enter your order number."; return; }
    if (!phone || phone.replace(/\D/g,"").length < 10){
      out.textContent = "Please enter the phone number you used at checkout.";
      return;
    }
    out.textContent = "Looking up your order\u2026";
    fetch("/api/orders?order_no=" + encodeURIComponent(no) + "&phone=" + encodeURIComponent(phone))
      .then(function(r){ return r.json().catch(function(){ return {}; }); })
      .then(function(d){
        if (d && d.found && d.order){ renderOrder(out, d.order, true); lastTrackNo = no; lastTrackPhone = phone; startTrackPoll(); return; }
        if (d && d.configured === false){ fallbackLookup(no, out); return; }
        out.textContent = "We could not find that order. Please check the order number and phone number and try again.";
      })
      .catch(function(){ fallbackLookup(no, out); });
  });
})();

/* ---------------- Customer accounts (Step 3): Supabase Auth ----------------
   Real email/password signup + login. The profile row is created by the
   database trigger (profiles.sql). If the Email provider is not enabled
   in Supabase, signup/login fail with Supabase's own message, shown
   as-is — nothing is claimed to work before that step. */
var currentUser = null; /* {id, email, name, phone} — null when signed out */
/* Menu auth entry (mobile drawer, last item): "Login / Signup" when signed
   out, "My Account" when signed in. Also swaps the header profile icon
   (person when signed out, first-letter avatar when signed in). */
function syncMenuAuth(signedIn){
  document.querySelectorAll(".auth-out").forEach(function(b){ b.hidden = signedIn; });
  document.querySelectorAll(".auth-in").forEach(function(b){ b.hidden = !signedIn; });
  var acct = byId("acctBtn");
  if (acct){
    var letter = (signedIn && currentUser && currentUser.name) ? String(currentUser.name).trim().charAt(0).toUpperCase() : "";
    var av = byId("acctAvatar"), ico = acct.querySelector("svg");
    if (av){ av.hidden = !letter; av.textContent = letter; }
    if (ico) ico.style.display = letter ? "none" : "";
    acct.setAttribute("aria-label", signedIn ? ("Account — signed in as " + (currentUser ? (currentUser.name || currentUser.email) : "")) : "Account");
  }
}
function authMsg(el, msg, ok){
  if (!el) return;
  el.hidden = !msg;
  el.textContent = msg || "";
  el.style.color = ok ? "var(--butter)" : "#F0A3A3";
}
function refreshAuthUI(){
  var loggedIn = byId("accountLoggedIn"), guest = byId("accountGuest");
  if (!loggedIn || !guest) return;
  if (!supabase){
    loggedIn.hidden = true; guest.hidden = false; syncMenuAuth(false);
    var g = byId("accountGuestNote");
    if (g) g.textContent = "Accounts are not set up yet — the store needs its Supabase connection first.";
    return;
  }
  supabase.auth.getSession().then(function(res){
    var session = res && res.data ? res.data.session : null;
    var user = session ? session.user : null;
    if (!user){ currentUser = null; loggedIn.hidden = true; guest.hidden = false; syncMenuAuth(false); return; }
    var meta = user.user_metadata || {};
    supabase.from("profiles").select("name,phone").eq("id", user.id).maybeSingle()
      .then(function(pr){
        var row = pr && pr.data ? pr.data : null;
        currentUser = {
          id: user.id, email: user.email || "",
          name: (row && row.name) || meta.name || "",
          phone: (row && row.phone) || meta.phone || ""
        };
        loggedIn.hidden = false; guest.hidden = true; syncMenuAuth(true);
        var w = byId("accountWelcome");
        if (w) w.textContent = "Welcome back, " + (currentUser.name || currentUser.email) + ".";
        var em = byId("accountEmail");
        if (em) em.textContent = currentUser.email + (currentUser.phone ? " · " + currentUser.phone : "");
        /* Prefill checkout with the account details (only empty fields). */
        if (currentUser.name && byId("fName") && !byId("fName").value) byId("fName").value = currentUser.name;
        if (currentUser.phone && byId("fPhone") && !byId("fPhone").value) byId("fPhone").value = currentUser.phone;
        if (currentUser.email && byId("fEmail") && !byId("fEmail").value) byId("fEmail").value = currentUser.email;
        loadMyOrders();
      })
      .catch(function(){
        currentUser = { id: user.id, email: user.email || "", name: meta.name || "", phone: meta.phone || "" };
        loggedIn.hidden = false; guest.hidden = true; syncMenuAuth(true);
        loadMyOrders();
      });
  }).catch(function(){
    currentUser = null; loggedIn.hidden = true; guest.hidden = false; syncMenuAuth(false);
  });
}
/* silent: poll refetch — no "Loading…" flash, and a failed poll keeps
   the last good list instead of replacing it with an error. */
function loadMyOrders(silent){
  var box = byId("myOrders");
  if (!box) return;
  if (!supabase){ if (!silent) box.innerHTML = ""; return; }
  supabase.auth.getSession().then(function(res){
    var session = res && res.data ? res.data.session : null;
    if (!session){ if (!silent) box.innerHTML = ""; return; }
    if (!silent) box.innerHTML = '<p style="color:var(--muted)">Loading your orders…</p>';
    fetch("/api/my-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: session.access_token })
    }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
      var orders = (d && d.orders) || [];
      if (!orders.length){
        box.innerHTML = '<p style="color:var(--muted)">No orders on this account yet. Your first order will appear here.</p>';
        return;
      }
      myOrdersUpdatedAt = new Date();
      var liveLine = '<p style="color:var(--muted);font-size:13px;margin:0 0 10px;display:flex;align-items:center;gap:6px"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2E7D32"></span>Live \u2014 status updates appear here automatically \u2022 Last updated ' + myOrdersUpdatedAt.toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) + '</p>';
      box.innerHTML = liveLine + orders.map(function(o){
        var items = (o.items || []).map(orderItemText).join(", ");
        var date = "";
        try { if (o.created_at) date = new Date(o.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); } catch (e) {}
        return '<div class="panel" style="margin-bottom:.8rem"><div class="sum-row"><span>Order</span><b>' + esc(o.order_no) + '</b></div>'
          + '<div class="sum-row"><span>Status</span><b>' + esc(o.status || "pending") + '</b></div>'
          + (date ? '<div class="sum-row"><span>Date</span><b>' + esc(date) + '</b></div>' : '')
          + (items ? '<div class="sum-row"><span>Items</span><b>' + esc(items) + '</b></div>' : '')
          + '<div class="sum-total"><span>Total</span><span>' + money(o.total) + '</span></div></div>';
      }).join("");
    }).catch(function(){
      if (!silent) box.innerHTML = '<p style="color:var(--muted)">Could not load your orders right now.</p>';
    });
  });
}
/* Tell the admin panel instantly when a customer signs up (Realtime
   Broadcast on "evora-admin", event "admin", {type:"new_account"}).
   Best-effort — the admin's 20s poll is the fallback. Uses the anon
   client (no secret leaves the browser). */
function broadcastNewAccount(){
  if (!supabase) return;
  try {
    var ch = supabase.channel("evora-admin");
    var done = false;
    var finish = function(){
      if (done) return; done = true;
      setTimeout(function(){ try { ch.unsubscribe(); } catch (e) {} }, 500);
    };
    ch.subscribe(function(st){
      if (st === "SUBSCRIBED"){
        ch.send({ type: "broadcast", event: "admin", payload: { type: "new_account" } }).then(finish).catch(finish);
      } else if (st === "CLOSED" || st === "CHANNEL_ERROR" || st === "TIMED_OUT"){
        finish();
      }
    });
    setTimeout(finish, 5000);
  } catch (e) { /* best-effort */ }
}
(function(){
  var su = byId("signupForm");
  if (su) su.addEventListener("submit", function(e){
    e.preventDefault();
    var msg = byId("signupMsg");
    if (!supabase){ authMsg(msg, "Accounts are not set up yet — the store needs its Supabase connection first."); return; }
    var name = byId("suName").value.trim();
    var email = byId("suEmail").value.trim();
    var phone = byId("suPhone").value.trim();
    var pass = byId("suPass").value;
    if (name.length < 2){ authMsg(msg, "Please add your name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ authMsg(msg, "Please enter a valid email address."); return; }
    if (phone.replace(/\D/g,"").length < 10){ authMsg(msg, "Please add a valid phone number."); return; }
    if (pass.length < 6){ authMsg(msg, "Password must be at least 6 characters."); return; }
    authMsg(msg, "Creating your account…", true);
    supabase.auth.signUp({ email: email, password: pass, options: { data: { name: name, phone: phone } } })
      .then(function(res){
        if (res.error){ authMsg(msg, res.error.message); return; }
        if (res.data && res.data.user) broadcastNewAccount();
        if (res.data && res.data.session){
          authMsg(msg, "Account created — welcome to Evora.", true);
          refreshAuthUI();
          setTimeout(function(){ show("account"); }, 600);
          return;
        }
        authMsg(msg, "Account created — please check your email to confirm it, then log in.", true);
        setTimeout(function(){ show("login"); }, 1200);
      })
      .catch(function(err){ authMsg(msg, (err && err.message) || "Could not create the account. Please try again."); });
  });
  var li = byId("loginForm");
  if (li) li.addEventListener("submit", function(e){
    e.preventDefault();
    var msg = byId("loginMsg");
    if (!supabase){ authMsg(msg, "Accounts are not set up yet — the store needs its Supabase connection first."); return; }
    var email = byId("liEmail").value.trim();
    var pass = byId("liPass").value;
    if (!email || !pass){ authMsg(msg, "Please enter your email and password."); return; }
    authMsg(msg, "Signing you in…", true);
    supabase.auth.signInWithPassword({ email: email, password: pass })
      .then(function(res){
        if (res.error){ authMsg(msg, res.error.message); return; }
        authMsg(msg, "Signed in — welcome back.", true);
        refreshAuthUI();
        setTimeout(function(){ show("account"); }, 600);
      })
      .catch(function(err){ authMsg(msg, (err && err.message) || "Could not sign in. Please try again."); });
  });
  var so = byId("signOutBtn");
  if (so) so.addEventListener("click", function(){
    if (!supabase) return;
    supabase.auth.signOut().then(function(){ currentUser = null; stopLivePolls(); refreshAuthUI(); toast("Signed out"); });
  });
  if (supabase && supabase.auth && supabase.auth.onAuthStateChange){
    supabase.auth.onAuthStateChange(function(){ refreshAuthUI(); });
  }
})();
/* ---------------- Cursor-follow animation ---------------- */
(function(){
  var fx = byId("cursorFx");
  if (!fx || !window.matchMedia) return;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return;
  var glow = byId("cursorGlow"), ring = byId("cursorRing"), dot = byId("cursorDot");
  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var gx = mx, gy = my, rx = mx, ry = my;
  var seen = false, lastDust = 0, lastX = mx, lastY = my;
  var HOT = "a,button,[role='button'],.card,.orbit-btn,.fam-card,summary,label.radio-card";
  function spawnDust(x, y){
    var n = 1 + (Math.random() < .4 ? 1 : 0), i;
    for (i = 0; i < n; i++){
      if (fx.childElementCount > 60) return;
      var s = document.createElement("span");
      s.className = "cursor-dust-p";
      var size = 3 + Math.random() * 5;
      s.style.width = size + "px"; s.style.height = size + "px";
      s.style.left = (x + (Math.random() * 26 - 13)) + "px";
      s.style.top = (y + (Math.random() * 18 - 6)) + "px";
      fx.appendChild(s);
      var dx = (Math.random() * 36 - 18), dy = -(14 + Math.random() * 30);
      var anim = s.animate([
        { transform: "translate(0,0) scale(1)", opacity: .95 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.25)", opacity: 0 }
      ], { duration: 650 + Math.random() * 450, easing: "cubic-bezier(.2,.7,.3,1)" });
      (function(el, a){
        a.onfinish = function(){ el.remove(); };
        setTimeout(function(){ el.remove(); }, 1400);
      })(s, anim);
    }
  }
  document.addEventListener("mousemove", function(e){
    mx = e.clientX; my = e.clientY;
    if (!seen){ seen = true; gx = rx = mx; gy = ry = my; fx.classList.add("live"); }
    var t = e.target;
    var hot = !!(t && t.closest && t.closest(HOT));
    fx.classList.toggle("hot", hot);
    var now = performance.now();
    var dist = Math.sqrt((mx - lastX) * (mx - lastX) + (my - lastY) * (my - lastY));
    if (now - lastDust > 40 && dist > 6){ spawnDust(mx, my); lastDust = now; lastX = mx; lastY = my; }
  }, { passive: true });
  document.addEventListener("mouseleave", function(){ fx.classList.remove("live"); seen = false; });
  document.addEventListener("mousedown", function(){ fx.classList.add("press"); });
  document.addEventListener("mouseup", function(){ fx.classList.remove("press"); });
  (function loop(){
    gx += (mx - gx) * .10; gy += (my - gy) * .10;
    rx += (mx - rx) * .32; ry += (my - ry) * .32;
    glow.style.transform = "translate(" + gx + "px," + gy + "px)";
    ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    requestAnimationFrame(loop);
  })();
})();

/* ---------------- Step 3: catalogue from Supabase ----------------
   The shop reads the products table (public read) at init. If the
   table is empty, unconfigured or offline, the hardcoded catalogue
   stays — the shop never breaks or shows empty. */
function normalizeProduct(r){
  if (!r || !r.id || !r.name) return null;
  return {
    id: r.id, name: r.name, insp: r.insp || "", fam: r.fam || "Oriental",
    who: r.who || "Unisex", img: r.img || "",
    price: r.price_50, was: r.was || 0, badge: r.badge || "",
    tag: r.tag || "", desc: r.desc || "",
    top: r.top || "", heart: r.heart || "", base: r.base || "",
    longevity: r.longevity || 80, sillage: r.sillage || 75,
    price30: r.price_30 != null ? r.price_30 : null,
    price100: r.price_100 != null ? r.price_100 : null
  };
}
function loadProducts(){
  if (!supabase) return Promise.resolve(false);
  return supabase.from("products").select("*").order("created_at", { ascending: true })
    .then(function(res){
      if (res.error || !res.data || !res.data.length) return false;
      var loaded = res.data.map(normalizeProduct).filter(Boolean);
      if (!loaded.length) return false;
      /* Until supabase/tester_product.sql is run, the database has no
         tester-set row — keep the hardcoded one so the catalogue swap
         never makes it vanish. Once the row exists, the database
         version (admin-edited per-tester price) wins. */
      if (!loaded.some(function(p){ return isTesterId(p.id); }) && FALLBACK_TESTER) loaded.push(FALLBACK_TESTER);
      PRODUCTS = loaded;
      return true;
    })
    .catch(function(){ return false; });
}
function renderCatalogue(){
  renderMarquee(); renderBest(); renderFams(); renderShop(); renderWishlist();
  buildOrbit();
}

/* ---------------- Init ---------------- */
restoreCart();
renderCatalogue();
setupMotionObservers();
renderPayDetails();
initAnalytics();
updateCounts(); renderDrawer();
refreshAuthUI();
routeFromHash({ deferUnknownProduct: true });
/* Swap in the Supabase catalogue when it arrives; the hardcoded list
   stays if the table is empty, unconfigured or offline. Afterwards,
   honour a product hash that only the database catalogue could
   resolve, and refresh an open product page with database prices
   (tester selections are preserved). */
loadProducts().then(function(ok){
  if (ok){
    renderCatalogue();
    if (currentView === "product" && currentProduct && prod(currentProduct)) renderProduct(currentProduct);
  }
  var r = parseHash();
  if (r.view === "product" && !(currentView === "product" && currentProduct === r.product)) routeFromHash();
});

}
