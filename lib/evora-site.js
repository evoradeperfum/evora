/* Evora site behaviour — original script from the single-file build,
   unchanged except product images now load from /images/.
   Runs once, client-side, after the page markup mounts. */
import { supabase } from "./supabase";
import { initAnalytics } from "./analytics";

export function initEvoraSite() {

"use strict";
/* ---------------- Catalogue ---------------- */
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
   top:"Yuzu · Pomegranate · Ice Accord", heart:"Peony · Lotus · Magnolia", base:"Musk · Mahogany · Amber", longevity:68, sillage:62 }
];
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

/* ---------------- Navigation ---------------- */
function show(view){
  var views = document.querySelectorAll(".view");
  views.forEach(function(v){ v.classList.remove("active"); });
  var el = byId("view-" + view);
  if (el) el.classList.add("active");
  document.querySelectorAll("nav.main button").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  document.querySelectorAll(".mobnav button[data-nav]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  byId("mainnav").classList.remove("open");
  window.scrollTo(0, 0);
}
document.addEventListener("click", function(e){
  var nav = e.target.closest("[data-nav]");
  if (nav){ e.preventDefault(); show(nav.getAttribute("data-nav")); }
  var gf = e.target.closest("[data-goto-fam]");
  if (gf){ shopFam = gf.getAttribute("data-goto-fam").replace("&amp;","&"); renderShop(); show("shop"); }
});
byId("burger").addEventListener("click", function(){ byId("mainnav").classList.toggle("open"); });
byId("searchBtn").addEventListener("click", function(){ show("shop"); setTimeout(function(){ byId("shopSearch").focus(); }, 60); });
byId("wishBtn").addEventListener("click", function(){ renderWishlist(); show("wishlist"); });
byId("footBag").addEventListener("click", openDrawer);
if (byId("mobCartBtn")) byId("mobCartBtn").addEventListener("click", openDrawer);

/* ---------------- Toast ---------------- */
var toastT = null;
function toast(msg){
  var t = byId("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}

/* ---------------- Marquee ---------------- */
function renderMarquee(){
  var words = PRODUCTS.map(function(p){ return p.name; });
  var seq = words.concat(words).map(function(w){ return "<span>" + esc(w) + " ✦</span>"; }).join("");
  byId("mqTrack").innerHTML = seq + seq;
}

/* ---------------- Cards ---------------- */
function heartSVG(){ return "♥"; }
function cardHTML(p){
  var wished = wishlist.indexOf(p.id) > -1;
  return '<article class="card">' +
    '<div class="ph" data-open="' + p.id + '"><img src="' + p.img + '" alt="Evora ' + esc(p.name) + ' perfume bottle" loading="lazy" />' +
    (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') +
    '<button class="heart' + (wished ? " on" : "") + '" data-wish="' + p.id + '" aria-label="Save ' + esc(p.name) + ' to wishlist">' + heartSVG() + '</button></div>' +
    '<div class="bd"><span class="fam">' + esc(p.fam) + ' · ' + esc(p.who) + '</span>' +
    '<h3 data-open="' + p.id + '">' + esc(p.name) + '</h3>' +
    '<span class="insp">inspired by ' + esc(p.insp.split("·")[0].trim()) + '</span>' +
    '<div class="cprice"><b>' + money(p.price) + '</b><s>' + money(p.was) + '</s><span style="color:var(--muted2);font-size:.8rem">50 ml</span></div>' +
    '<div class="cbtns"><button class="btn small" data-add="' + p.id + '">Add to Bag</button></div></div></article>';
}
function bindCards(root){
  root.querySelectorAll("[data-open]").forEach(function(el){
    el.addEventListener("click", function(ev){
      if (ev.target.closest("[data-wish]")) return;
      openProduct(el.getAttribute("data-open"));
    });
  });
  root.querySelectorAll("[data-add]").forEach(function(el){
    el.addEventListener("click", function(){ addToCart(el.getAttribute("data-add"), 50, 1); });
  });
  root.querySelectorAll("[data-wish]").forEach(function(el){
    el.addEventListener("click", function(ev){ ev.stopPropagation(); toggleWish(el.getAttribute("data-wish")); });
  });
}
function renderBest(){
  var best = PRODUCTS.filter(function(p){ return p.badge === "Bestseller" || p.id === "cherry" || p.id === "poison"; }).slice(0,4);
  byId("bestGrid").innerHTML = best.map(cardHTML).join("");
  bindCards(byId("bestGrid"));
}

/* ---------------- Collection list (the film's index) ---------------- */
function renderList(){
  byId("collectionList").innerHTML = PRODUCTS.map(function(p){
    return '<button class="list-row" data-open="' + p.id + '">' +
      '<img src="' + p.img + '" alt="" loading="lazy" />' +
      '<span><h3>' + esc(p.name) + '</h3><p>' + esc(p.tag) + '</p></span>' +
      '<span style="text-align:right"><span class="row-price">' + money(p.price) + '</span><br/><span class="explore">Explore →</span></span></button>';
  }).join("");
  byId("collectionList").querySelectorAll("[data-open]").forEach(function(el){
    el.addEventListener("click", function(){ openProduct(el.getAttribute("data-open")); });
  });
}

/* ---------------- Families ---------------- */
function renderFams(){
  byId("famGrid").innerHTML = FAMS.map(function(f){
    var count = PRODUCTS.filter(function(p){ return p.fam === f.name; }).length;
    return '<button class="fam-card" data-fam="' + esc(f.name) + '"><span class="n">' + f.n + '</span><h3>' + esc(f.name) + '</h3><p>' + esc(f.blurb) + '</p><p style="margin-top:.7rem;color:var(--butter);font-size:.82rem;letter-spacing:.14em;text-transform:uppercase">' + count + ' scent' + (count>1?"s":"") + ' →</p></button>';
  }).join("");
  byId("famGrid").querySelectorAll("[data-fam]").forEach(function(el){
    el.addEventListener("click", function(){ shopFam = el.getAttribute("data-fam"); renderShop(); show("shop"); });
  });
}

/* ---------------- Stage (the turning table) ---------------- */
var orbitBtns = [], orbitAngle = -Math.PI / 2, orbitLast = 0, orbitHover = false, selectedBottle = -1, orbitRunning = false;
var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function buildOrbit(){
  var wrap = byId("discWrap");
  /* Step 3: rebuildable — clear any bottles from a previous build so a
     product added/removed in the admin does not duplicate them, and
     close the detail panel so it never shows a stale product. */
  wrap.querySelectorAll(".orbit-btn").forEach(function(b){ b.remove(); });
  orbitBtns = [];
  selectedBottle = -1;
  byId("stage").classList.remove("open");
  byId("stagePanel").hidden = true;
  PRODUCTS.forEach(function(p, i){
    var b = document.createElement("button");
    b.className = "orbit-btn";
    b.setAttribute("aria-label", "Open details of " + p.name);
    b.innerHTML = '<span class="bname">' + esc(p.name) + '<small>' + esc(p.fam) + ' · ' + money(p.price) + '</small></span>' +
                  '<span class="bimg"><img src="' + p.img + '" alt="" loading="lazy" /></span>';
    b.addEventListener("click", function(){ selectBottle(i); });
    b.addEventListener("mouseenter", function(){ orbitHover = true; });
    b.addEventListener("mouseleave", function(){ orbitHover = false; });
    b.addEventListener("focus", function(){ orbitHover = true; });
    b.addEventListener("blur", function(){ orbitHover = false; });
    wrap.appendChild(b);
    orbitBtns.push(b);
  });
  layoutOrbit();
  if (!reduceMotion && !orbitRunning){ orbitRunning = true; requestAnimationFrame(orbitFrame); }
}
function layoutOrbit(){
  var wrap = byId("discWrap");
  if (!wrap || !orbitBtns.length) return;
  var w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  var cx = w / 2, cy = h * 0.54, rx = w * 0.36, ry = h * 0.32;
  var base = Math.max(48, Math.min(110, w * 0.16));
  orbitBtns.forEach(function(b, i){
    var a = orbitAngle + (i / PRODUCTS.length) * Math.PI * 2;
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
function orbitFrame(t){
  if (orbitLast && !orbitHover && selectedBottle < 0 && !document.hidden){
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
}
function renderStagePanel(){
  var p = PRODUCTS[stageIdx];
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
  if (shopSort === "low") list.sort(function(a,b){ return a.price - b.price; });
  if (shopSort === "high") list.sort(function(a,b){ return b.price - a.price; });
  if (shopSort === "name") list.sort(function(a,b){ return a.name.localeCompare(b.name); });
  byId("shopGrid").innerHTML = list.map(cardHTML).join("");
  byId("shopEmpty").hidden = list.length > 0;
  byId("shopGrid").style.display = list.length ? "" : "none";
  bindCards(byId("shopGrid"));
}
byId("shopSearch").addEventListener("input", function(e){ shopQuery = e.target.value; renderShop(); });
byId("shopSort").addEventListener("change", function(e){ shopSort = e.target.value; renderShop(); });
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

/* ---------------- Product page ---------------- */
function openProduct(id){
  currentProduct = id; pdSize = 50; pdQty = 1;
  renderProduct(id);
  show("product");
}
function renderProduct(id){
  var p = prod(id); if (!p) return;
  var price = priceFor(p, pdSize), was = wasFor(p, pdSize);
  var save = Math.round((1 - price/was) * 100);
  var wished = wishlist.indexOf(p.id) > -1;
  byId("productDetail").innerHTML =
   '<div class="pd-grid"><div class="pd-img"><img src="' + p.img + '" alt="Evora ' + esc(p.name) + ' perfume bottle" /></div>' +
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
     '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>Cash on Delivery</span>' +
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
  var also = PRODUCTS.filter(function(x){ return x.id !== id && (x.fam === p.fam || x.who === p.who); }).slice(0,4);
  if (also.length < 4) also = also.concat(PRODUCTS.filter(function(x){ return x.id !== id && also.indexOf(x) === -1; })).slice(0,4);
  byId("alsoGrid").innerHTML = also.map(cardHTML).join("");
  bindCards(byId("alsoGrid"));
}

/* ---------------- Cart ---------------- */
function cartCount(){ return cart.reduce(function(n, i){ return n + i.qty; }, 0); }
function cartSubtotal(){ return cart.reduce(function(n, i){ return n + priceFor(prod(i.id), i.ml) * i.qty; }, 0); }
function updateCounts(){
  var n = cartCount();
  byId("bagCount").hidden = n === 0; byId("bagCount").textContent = n;
  byId("drawerCount").textContent = n ? "(" + n + ")" : "";
  byId("wishCount").hidden = wishlist.length === 0; byId("wishCount").textContent = wishlist.length;
  if (byId("mobBagCount")){ byId("mobBagCount").hidden = n === 0; byId("mobBagCount").textContent = n; }
  if (byId("mobWishCount")){ byId("mobWishCount").hidden = wishlist.length === 0; byId("mobWishCount").textContent = wishlist.length; }
}
function addToCart(id, ml, qty){
  var found = null;
  cart.forEach(function(i){ if (i.id === id && i.ml === ml) found = i; });
  if (found) found.qty = Math.min(10, found.qty + qty); else cart.push({ id:id, ml:ml, qty:qty });
  updateCounts(); renderDrawer();
  toast(prod(id).name + " (" + ml + " ml) added to your bag");
  openDrawer();
}
function renderDrawer(){
  var box = byId("drawerItems");
  if (!cart.length){
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:2.6rem 1rem"><p style="font-family:var(--serif);font-size:1.3rem;color:var(--cream)">Your bag is empty</p><p>Add a scent you love and it will appear here.</p></div>';
  } else {
    box.innerHTML = cart.map(function(i, idx){
      var p = prod(i.id);
      return '<div class="citem"><img src="' + p.img + '" alt="" />' +
        '<div class="t"><b>' + esc(p.name) + '</b><span>' + i.ml + ' ml · Eau de Parfum</span>' +
        '<div class="row2"><span class="qty"><button data-dec="' + idx + '" aria-label="Decrease">−</button><span>' + i.qty + '</span><button data-inc="' + idx + '" aria-label="Increase">+</button></span>' +
        '<b style="color:var(--butter);font-family:var(--serif)">' + money(priceFor(p, i.ml) * i.qty) + '</b></div>' +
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
function syncCart(){ updateCounts(); renderDrawer(); }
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
    return '<div class="sum-item"><img src="' + p.img + '" alt="" /><div class="t"><b>' + esc(p.name) + '</b><span>' + i.ml + ' ml × ' + i.qty + '</span></div><b>' + money(priceFor(p, i.ml) * i.qty) + '</b></div>';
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
    : '<p class="free-note">Cash on Delivery is available nationwide. For bank transfer, we will share the account details when we call to confirm your order.</p>';
}
function saveOrderToSupabase(o){
  if (!supabase) return;
  try {
    supabase.from("orders").insert({
      order_no: o.no, customer_name: o.name, phone: o.phone,
      city: o.city, postcode: o.postcode || null, address: o.addr,
      email: o.email || null,
      note: o.note || null, payment_method: o.pay, items: o.items,
      subtotal: o.sub, delivery_fee: o.fee, total: o.total,
      status: "pending"
    }).then(function(res){
      if (res && res.error) console.warn("Evora: order could not be saved to Supabase:", res.error.message);
    });
  } catch (e) {
    console.warn("Evora: order could not be saved to Supabase:", e && e.message ? e.message : e);
  }
}
/* Save via the server route first (it uses the service-role key, so it
   does not depend on the browser anon key). If the server route is not
   configured or the save fails, fall back to the anon client insert. */
function saveOrder(o){
  try {
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_no: o.no, customer_name: o.name, phone: o.phone,
        city: o.city, postcode: o.postcode || "", address: o.addr,
        email: o.email || "", note: o.note || "", payment_method: o.pay,
        items: o.items, subtotal: o.sub, delivery_fee: o.fee, total: o.total
      })
    }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(d){
      if (d && d.saved) return;
      saveOrderToSupabase(o);
    }).catch(function(){ saveOrderToSupabase(o); });
  } catch (e) {
    saveOrderToSupabase(o);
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
  ok = fieldOK(byId("fPhone"), function(v){ return v.replace(/\D/g,"").length >= 10; }) && ok;
  ok = fieldOK(byId("fCity"), function(v){ return v.length >= 2; }) && ok;
  ok = fieldOK(byId("fAddr"), function(v){ return v.length >= 8; }) && ok;
  if (!ok){ toast("Please complete the highlighted fields"); return; }
  var pay = document.querySelector('input[name="pay"]:checked').value;
  var sub = cartSubtotal(), fee = deliveryFee(), total = sub + fee;
  lastOrder = {
    no: "EV-" + Date.now().toString(36).toUpperCase().slice(-6),
    name: byId("fName").value.trim(), phone: byId("fPhone").value.trim(),
    city: byId("fCity").value.trim(),
    postcode: (byId("fPostcode") ? byId("fPostcode").value.trim() : ""),
    addr: byId("fAddr").value.trim(),
    email: byId("fEmail").value.trim() || (currentUser ? currentUser.email : ""), note: byId("fNote").value.trim(),
    pay: pay, items: cart.slice(), sub: sub, fee: fee, total: total
  };
  /* Save to Supabase (server route first, anon client as fallback).
     Saving never blocks the confirmation. */
  saveOrder(lastOrder);
  byId("ordNo").textContent = lastOrder.no;
  byId("ordLine").textContent = "Thank you, " + lastOrder.name.split(" ")[0] + ". Your perfumes are being prepared for delivery to " + lastOrder.city + " — payment by " + pay.toLowerCase() + ".";
  renderConfirmation(lastOrder);
  byId("confirmItems").innerHTML = lastOrder.items.map(function(i){
    var p = prod(i.id);
    return '<div class="sum-item"><img src="' + p.img + '" alt="" /><div class="t"><b>' + esc(p.name) + '</b><span>' + i.ml + ' ml × ' + i.qty + '</span></div><b>' + money(priceFor(p, i.ml) * i.qty) + '</b></div>';
  }).join("");
  byId("confirmTotal").textContent = money(lastOrder.total);
  cart = []; syncCart();
  show("confirm");
});
byId("dlOrder").addEventListener("click", function(){
  if (!lastOrder) return;
  var lines = ["EVORA — ORDER SUMMARY", "========================", "Order number: " + lastOrder.no,
    "Name: " + lastOrder.name, "Phone: " + lastOrder.phone,
    "Email: " + (lastOrder.email || "-"),
    "City: " + lastOrder.city + (lastOrder.postcode ? " " + lastOrder.postcode : ""),
    "Address: " + lastOrder.addr, "Payment: " + paymentLabel(lastOrder.pay) + " - " + money(lastOrder.total) + " PKR", "", "Items:"];
  lastOrder.items.forEach(function(i){ var p = prod(i.id); lines.push("- " + p.name + " (" + i.ml + " ml) x " + i.qty + " — " + money(priceFor(p, i.ml) * i.qty)); });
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
byId("newsForm").addEventListener("submit", function(e){
  e.preventDefault();
  var v = byId("newsEmail").value.trim();
  var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  byId("newsErr").hidden = ok;
  byId("newsDone").hidden = !ok;
  if (ok) byId("newsForm").reset();
});

/* ---------------- Account: Track Order (live, with this-visit fallback) ---------------- */
(function(){
  var form = byId("accountForm");
  if (!form) return;
  function renderOrder(out, o, live){
    var items = (o.items || []).map(function(i){
      var p = prod(i.id);
      var name = p ? p.name : (i.id || "Perfume");
      return name + " (" + i.ml + " ml) \u00d7 " + i.qty;
    }).join(", ");
    var date = "";
    try { if (o.created_at) date = new Date(o.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); } catch (e) {}
    var no = o.no || o.order_no, name = o.name || o.customer_name, pay = o.pay || o.payment_method;
    out.innerHTML = "Order <b>" + esc(no) + "</b> \u2014 " + esc(name) + ", " + esc(o.city) + (date ? ", " + esc(date) : "")
      + "<br/>Status: <b>" + esc(o.status || "pending") + "</b> \u00b7 Total " + money(o.total)
      + (pay ? " \u00b7 " + esc(pay) : "") + (items ? "<br/>" + esc(items) : "")
      + (live ? "" : "<br/><span>Shown from this visit \u2014 live lookup is not set up yet.</span>");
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
        if (d && d.found && d.order){ renderOrder(out, d.order, true); return; }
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
    loggedIn.hidden = true; guest.hidden = false;
    var g = byId("accountGuestNote");
    if (g) g.textContent = "Accounts are not set up yet — the store needs its Supabase connection first.";
    return;
  }
  supabase.auth.getSession().then(function(res){
    var session = res && res.data ? res.data.session : null;
    var user = session ? session.user : null;
    if (!user){ currentUser = null; loggedIn.hidden = true; guest.hidden = false; return; }
    var meta = user.user_metadata || {};
    supabase.from("profiles").select("name,phone").eq("id", user.id).maybeSingle()
      .then(function(pr){
        var row = pr && pr.data ? pr.data : null;
        currentUser = {
          id: user.id, email: user.email || "",
          name: (row && row.name) || meta.name || "",
          phone: (row && row.phone) || meta.phone || ""
        };
        loggedIn.hidden = false; guest.hidden = true;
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
        loggedIn.hidden = false; guest.hidden = true;
        loadMyOrders();
      });
  }).catch(function(){
    currentUser = null; loggedIn.hidden = true; guest.hidden = false;
  });
}
function loadMyOrders(){
  var box = byId("myOrders");
  if (!box) return;
  if (!supabase){ box.innerHTML = ""; return; }
  supabase.auth.getSession().then(function(res){
    var session = res && res.data ? res.data.session : null;
    if (!session){ box.innerHTML = ""; return; }
    box.innerHTML = '<p style="color:var(--muted)">Loading your orders…</p>';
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
      box.innerHTML = orders.map(function(o){
        var items = (o.items || []).map(function(i){
          var p = prod(i.id);
          return (p ? p.name : (i.id || "Perfume")) + " (" + i.ml + " ml) × " + i.qty;
        }).join(", ");
        var date = "";
        try { if (o.created_at) date = new Date(o.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); } catch (e) {}
        return '<div class="panel" style="margin-bottom:.8rem"><div class="sum-row"><span>Order</span><b>' + esc(o.order_no) + '</b></div>'
          + '<div class="sum-row"><span>Status</span><b>' + esc(o.status || "pending") + '</b></div>'
          + (date ? '<div class="sum-row"><span>Date</span><b>' + esc(date) + '</b></div>' : '')
          + (items ? '<div class="sum-row"><span>Items</span><b>' + esc(items) + '</b></div>' : '')
          + '<div class="sum-total"><span>Total</span><span>' + money(o.total) + '</span></div></div>';
      }).join("");
    }).catch(function(){
      box.innerHTML = '<p style="color:var(--muted)">Could not load your orders right now.</p>';
    });
  });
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
    supabase.auth.signOut().then(function(){ currentUser = null; refreshAuthUI(); toast("Signed out"); });
  });
  if (supabase && supabase.auth && supabase.auth.onAuthStateChange){
    supabase.auth.onAuthStateChange(function(){ refreshAuthUI(); });
  }
})();

/* ---------------- Admin (Step 3): full store backend ----------------
   Passcode gate (ADMIN_PASSWORD, already set in Vercel) opens a
   professional panel: left sidebar with Overview / Orders / Accounts /
   Products / Messages, right detail pane. The passcode lives in memory
   only for this page visit — never in localStorage. */
(function(){
  var form = byId("adminForm");
  if (!form) return;
  var passcode = "";
  var STATUSES = ["pending","confirmed","dispatched","delivered","cancelled"];
  var admin = { orders: [], accounts: [], products: [], messages: [] };
  var adminTab = "overview";
  var orderFilter = "all";
  var selectedOrderId = null;
  var selectedMsgId = null;
  var editingProductId = null;

  function statusLabel(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function fmtDate(d){
    try { if (d) return new Date(d).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); } catch (e) {}
    return "";
  }
  function orderItemsText(o){
    return (o.items || []).map(function(i){
      var p = prod(i.id);
      return (p ? p.name : (i.id || "Perfume")) + " (" + i.ml + " ml) × " + i.qty;
    }).join(", ");
  }
  function adminFetch(path, opts){
    opts = opts || {};
    opts.headers = opts.headers || {};
    opts.headers["x-admin-passcode"] = passcode;
    return fetch(path, opts).then(function(r){ return r.json().catch(function(){ return {}; }); });
  }
  function badge(id, n){
    var b = byId(id);
    if (!b) return;
    b.hidden = !n;
    b.textContent = n > 99 ? "99+" : String(n);
  }
  function renderBadges(){
    var pending = admin.orders.filter(function(o){ return o.status === "pending"; }).length;
    var unread = admin.messages.filter(function(m){ return m.status === "new"; }).length;
    badge("badgeOrders", pending);
    badge("badgeMessages", unread);
    badge("badgeAccounts", admin.accounts.length);
    badge("badgeProducts", admin.products.length);
  }
  function setTab(tab){
    adminTab = tab;
    document.querySelectorAll("#adminTabs button").forEach(function(b){
      b.classList.toggle("on", b.getAttribute("data-atab") === tab);
    });
    renderAdminTab();
  }
  function renderAdminTab(){
    var box = byId("adminContent");
    if (!box) return;
    if (adminTab === "overview") return renderOverview(box);
    if (adminTab === "orders") return renderOrdersTab(box);
    if (adminTab === "accounts") return renderAccountsTab(box);
    if (adminTab === "products") return renderProductsTab(box);
    if (adminTab === "messages") return renderMessagesTab(box);
  }
  function h2(title){ return '<h2 style="font-size:1.6rem;color:var(--cream);margin-bottom:1.1rem">' + title + '</h2>'; }

  /* ----- Overview ----- */
  function renderOverview(box){
    var total = admin.orders.length;
    var revenue = admin.orders.reduce(function(n, o){ return n + (o.status === "cancelled" ? 0 : (o.total || 0)); }, 0);
    var pending = admin.orders.filter(function(o){ return o.status === "pending"; }).length;
    var recent = admin.orders.slice(0, 5);
    box.innerHTML = h2("Overview")
      + '<div class="stat-grid">'
      + '<div class="stat"><b>' + total + '</b><span>Total orders</span></div>'
      + '<div class="stat"><b>' + money(revenue) + '</b><span>Total revenue</span></div>'
      + '<div class="stat"><b>' + pending + '</b><span>Pending orders</span></div>'
      + '<div class="stat"><b>' + admin.accounts.length + '</b><span>Accounts</span></div>'
      + '<div class="stat"><b>' + admin.products.length + '</b><span>Products</span></div>'
      + '</div>'
      + '<h3 style="font-size:1.2rem;color:var(--cream);margin-bottom:.6rem">Recent orders</h3>'
      + (recent.length ? recent.map(function(o){
          return '<div class="admin-row" data-order="' + esc(o.id) + '"><span><b>' + esc(o.order_no) + '</b><br/><span style="color:var(--muted);font-size:.85rem">' + esc(o.customer_name) + ' · ' + esc(o.city) + '</span></span><span style="text-align:right"><span class="status-pill">' + statusLabel(o.status || "pending") + '</span><br/><b style="color:var(--butter)">' + money(o.total) + '</b></span></div>';
        }).join("") : '<p style="color:var(--muted)">No orders yet.</p>');
    box.querySelectorAll("[data-order]").forEach(function(el){
      el.addEventListener("click", function(){ selectedOrderId = el.getAttribute("data-order"); setTab("orders"); });
    });
  }

  /* ----- Orders ----- */
  function renderOrdersTab(box){
    if (selectedOrderId){
      var o = admin.orders.filter(function(x){ return x.id === selectedOrderId; })[0];
      if (!o){ selectedOrderId = null; return renderOrdersTab(box); }
      return renderOrderDetail(box, o);
    }
    var counts = { all: admin.orders.length };
    STATUSES.forEach(function(s){ counts[s] = admin.orders.filter(function(x){ return x.status === s; }).length; });
    var list = orderFilter === "all" ? admin.orders : admin.orders.filter(function(x){ return x.status === orderFilter; });
    var tabs = ["all"].concat(STATUSES).map(function(s){
      return '<button class="chip' + (orderFilter === s ? " on" : "") + '" data-ofilter="' + s + '">' + (s === "all" ? "All" : statusLabel(s)) + ' (' + counts[s] + ')</button>';
    }).join("");
    box.innerHTML = h2("Orders") + '<div class="filter-tabs">' + tabs + '</div>'
      + (list.length ? list.map(function(x){
          return '<div class="admin-row" data-order="' + esc(x.id) + '"><span><b>' + esc(x.order_no) + '</b><br/><span style="color:var(--muted);font-size:.85rem">' + esc(x.customer_name) + ' · ' + esc(x.phone) + ' · ' + esc(x.city) + '</span></span><span style="text-align:right"><span class="status-pill">' + statusLabel(x.status || "pending") + '</span><br/><b style="color:var(--butter)">' + money(x.total) + '</b></span></div>';
        }).join("") : '<p style="color:var(--muted)">No orders in this tab yet.</p>');
    box.querySelectorAll("[data-ofilter]").forEach(function(b){
      b.addEventListener("click", function(){ orderFilter = b.getAttribute("data-ofilter"); renderOrdersTab(box); });
    });
    box.querySelectorAll("[data-order]").forEach(function(el){
      el.addEventListener("click", function(){ selectedOrderId = el.getAttribute("data-order"); renderOrdersTab(box); });
    });
  }
  function renderOrderDetail(box, o){
    var digits = String(o.phone || "").replace(/\D/g, "");
    var waText = "Assalam-o-Alaikum " + (o.customer_name || "") + ", your Evora order " + o.order_no + " is confirmed. Total " + money(o.total) + ". We will dispatch it within 24 hours. — Evora";
    var items = (o.items || []).map(function(i){
      var p = prod(i.id);
      var unit = p ? priceFor(p, i.ml) : null;
      return '<div class="sum-row"><span>' + esc(p ? p.name : (i.id || "Perfume")) + ' (' + i.ml + ' ml × ' + i.qty + ')</span><b>' + (unit != null ? money(unit * i.qty) : "—") + '</b></div>';
    }).join("");
    var statusBtns = STATUSES.map(function(s){
      return '<button class="size-pill' + (o.status === s ? " on" : "") + '" data-set-status="' + s + '">' + statusLabel(s) + '</button>';
    }).join("");
    box.innerHTML = '<button class="mini-link" id="backToOrders">← Back to orders</button>'
      + h2("Order " + esc(o.order_no))
      + '<div class="panel">'
      + '<div class="sum-row"><span>Customer</span><b>' + esc(o.customer_name) + '</b></div>'
      + '<div class="sum-row"><span>Email</span><b>' + esc(o.email || "—") + '</b></div>'
      + '<div class="sum-row"><span>Phone</span><b>' + esc(o.phone) + '</b></div>'
      + '<div class="sum-row"><span>City</span><b>' + esc(o.city) + (o.postcode ? " " + esc(o.postcode) : "") + '</b></div>'
      + '<div class="sum-row"><span>Address</span><b>' + esc(o.address) + '</b></div>'
      + '<div class="sum-row"><span>Payment</span><b>' + esc(paymentLabel(o.payment_method || "")) + '</b></div>'
      + '<div class="sum-row"><span>Date</span><b>' + fmtDate(o.created_at) + '</b></div>'
      + '<div class="sum-row"><span>Status</span><b>' + statusLabel(o.status || "pending") + '</b></div>'
      + (o.note ? '<div class="sum-row"><span>Note</span><b>' + esc(o.note) + '</b></div>' : '')
      + '<div style="margin:1rem 0 .4rem;border-top:1px solid var(--line);padding-top:1rem">' + items + '</div>'
      + '<div class="sum-row"><span>Subtotal</span><b>' + money(o.subtotal) + '</b></div>'
      + '<div class="sum-row"><span>Delivery</span><b>' + (o.delivery_fee === 0 ? "FREE" : money(o.delivery_fee)) + '</b></div>'
      + '<div class="sum-total"><span>Total</span><span>' + money(o.total) + '</span></div>'
      + '<h3 style="font-size:1.05rem;color:var(--cream);margin:1.2rem 0 .5rem">Change status</h3>'
      + '<div class="size-row">' + statusBtns + '</div>'
      + '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem">'
      + '<a class="btn small" href="https://wa.me/' + digits + '?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">WhatsApp to confirm</a>'
      + '<a class="btn small ghost" href="tel:' + digits + '">Call customer</a>'
      + '</div></div>';
    byId("backToOrders").addEventListener("click", function(){ selectedOrderId = null; renderOrdersTab(box); });
    box.querySelectorAll("[data-set-status]").forEach(function(b){
      b.addEventListener("click", function(){
        var st = b.getAttribute("data-set-status");
        adminFetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: o.id, status: st }) })
          .then(function(d){
            if (d && d.updated){
              o.status = st;
              toast("Order " + statusLabel(st));
              renderBadges();
              renderOrderDetail(box, o);
            } else toast((d && d.error) || "Could not update the order");
          })
          .catch(function(){ toast("Could not update the order"); });
      });
    });
  }

  /* ----- Accounts ----- */
  function renderAccountsTab(box){
    box.innerHTML = h2("Accounts")
      + (admin.accounts.length ? admin.accounts.map(function(a){
          return '<div class="admin-row" style="cursor:default"><span><b>' + esc(a.name || a.email) + '</b><br/><span style="color:var(--muted);font-size:.85rem">' + esc(a.email) + (a.phone ? " · " + esc(a.phone) : "") + '</span></span><span style="color:var(--muted);font-size:.85rem">' + fmtDate(a.created_at) + '</span></div>';
        }).join("") : '<p style="color:var(--muted)">No accounts yet — customers sign up from the Account page.</p>');
  }

  /* ----- Products ----- */
  function pfField(label, id, value, type, hint){
    return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || "text") + '" value="' + esc(value == null ? "" : String(value)) + '" />' + (hint ? '<p style="color:var(--muted2);font-size:.8rem;margin-top:.3rem">' + hint + '</p>' : '') + '</div>';
  }
  function renderProductsTab(box){
    if (editingProductId !== null){ return renderProductForm(box, editingProductId); }
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1rem">' + h2("Products") + '<button class="btn small" id="addProductBtn">+ Add product</button></div>'
      + (admin.products.length ? admin.products.map(function(p){
          return '<div class="admin-row"><img src="' + esc(p.img || "") + '" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px;flex:0 0 52px" /><span style="flex:1;min-width:0"><b>' + esc(p.name) + '</b><br/><span style="color:var(--muted);font-size:.85rem">' + esc(p.fam) + ' · ' + esc(p.who) + ' · ' + money(p.price_50) + ' (50 ml)</span></span><span style="display:flex;gap:.4rem;flex:0 0 auto"><button class="btn small ghost" data-edit="' + esc(p.id) + '">Edit</button><button class="btn small ghost" data-del="' + esc(p.id) + '">Delete</button></span></div>';
        }).join("") : '<p style="color:var(--muted)">No products yet — add the first one, or run seed_products.sql in Supabase.</p>');
    byId("addProductBtn").addEventListener("click", function(){ editingProductId = "__new"; renderProductsTab(box); });
    box.querySelectorAll("[data-edit]").forEach(function(b){
      b.addEventListener("click", function(ev){ ev.stopPropagation(); editingProductId = b.getAttribute("data-edit"); renderProductsTab(box); });
    });
    box.querySelectorAll("[data-del]").forEach(function(b){
      b.addEventListener("click", function(ev){
        ev.stopPropagation();
        var id = b.getAttribute("data-del");
        var p = admin.products.filter(function(x){ return x.id === id; })[0];
        if (!window.confirm("Delete " + (p ? p.name : id) + "? This cannot be undone.")) return;
        adminFetch("/api/admin/products", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: id }) })
          .then(function(d){
            if (d && d.deleted){
              admin.products = admin.products.filter(function(x){ return x.id !== id; });
              toast("Product deleted");
              renderBadges(); renderProductsTab(box);
              loadProducts().then(function(ok){ if (ok) renderCatalogue(); });
            } else toast((d && d.error) || "Could not delete the product");
          })
          .catch(function(){ toast("Could not delete the product"); });
      });
    });
  }
  function renderProductForm(box, id){
    var isNew = id === "__new";
    var p = isNew
      ? { id:"", name:"", insp:"", fam:"Oriental", who:"Unisex", img:"", price_30:"", price_50:"", price_100:"", was:"", badge:"", tag:"", desc:"", top:"", heart:"", base:"", longevity:80, sillage:75 }
      : admin.products.filter(function(x){ return x.id === id; })[0];
    if (!p){ editingProductId = null; return renderProductsTab(box); }
    var famOpts = ["Oriental","Woody","Fresh & Aquatic","Floral"].map(function(f){
      return '<option' + (p.fam === f ? " selected" : "") + '>' + esc(f) + '</option>';
    }).join("");
    var whoOpts = ["For Him","For Her","Unisex"].map(function(w){
      return '<option' + (p.who === w ? " selected" : "") + '>' + w + '</option>';
    }).join("");
    box.innerHTML = '<button class="mini-link" id="backToProducts">← Back to products</button>'
      + h2(isNew ? "Add product" : "Edit — " + esc(p.name))
      + '<form id="productForm" novalidate>'
      + pfField("Product name", "pfName", p.name)
      + (isNew
          ? pfField("Slug (used in links)", "pfId", "", "text", "Lowercase letters, numbers and hyphens only — e.g. baccarat-rouge. Cannot be changed later.")
          : '<p style="color:var(--muted)">Slug: <b>' + esc(p.id) + '</b> (cannot be changed)</p>')
      + pfField("Inspired by", "pfInsp", p.insp, "text", "e.g. Maison Francis Kurkdjian · Baccarat Rouge 540")
      + '<div class="two">'
      + '<div class="field"><label for="pfFam">Family</label><select id="pfFam">' + famOpts + '</select></div>'
      + '<div class="field"><label for="pfWho">For</label><select id="pfWho">' + whoOpts + '</select></div>'
      + '</div>'
      + '<div class="two">'
      + pfField("Price — 30 ml (Rs.)", "pfP30", p.price_30, "number")
      + pfField("Price — 50 ml (Rs.)", "pfP50", p.price_50, "number")
      + '</div>'
      + '<div class="two">'
      + pfField("Price — 100 ml (Rs.)", "pfP100", p.price_100, "number")
      + pfField("Was price — 50 ml (Rs.)", "pfWas", p.was, "number")
      + '</div>'
      + pfField("Badge (optional)", "pfBadge", p.badge, "text", "e.g. Bestseller, New — leave empty for none.")
      + pfField("Short tagline", "pfTag", p.tag)
      + '<div class="field"><label for="pfDesc">Description</label><textarea id="pfDesc">' + esc(p.desc || "") + '</textarea></div>'
      + pfField("Top notes", "pfTop", p.top)
      + pfField("Heart notes", "pfHeart", p.heart)
      + pfField("Base notes", "pfBase", p.base)
      + '<div class="two">'
      + pfField("Longevity (0–100)", "pfLong", p.longevity, "number")
      + pfField("Sillage (0–100)", "pfSil", p.sillage, "number")
      + '</div>'
      + pfField("Image URL", "pfImg", p.img, "text", "Paste a URL, or upload a photo below — the URL fills in automatically.")
      + '<div class="field"><label for="pfImageFile">Upload a photo</label><input id="pfImageFile" type="file" accept="image/*" /><p id="pfUploadMsg" style="color:var(--muted2);font-size:.8rem;margin-top:.3rem">JPG, PNG or WebP, under 5 MB.</p></div>'
      + '<div id="pfPreview" style="margin-bottom:1rem">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" style="width:120px;height:120px;object-fit:cover;border-radius:12px" />' : '') + '</div>'
      + '<p id="pfMsg" style="color:#F0A3A3" hidden></p>'
      + '<div style="display:flex;gap:.6rem;flex-wrap:wrap"><button class="btn" type="submit">' + (isNew ? "Add product" : "Save changes") + '</button><button class="btn ghost" type="button" id="pfCancel">Cancel</button></div>'
      + '</form>';
    byId("backToProducts").addEventListener("click", function(){ editingProductId = null; renderProductsTab(box); });
    byId("pfCancel").addEventListener("click", function(){ editingProductId = null; renderProductsTab(box); });
    var nameInput = byId("pfName"), idInput = byId("pfId");
    if (isNew && nameInput && idInput){
      nameInput.addEventListener("input", function(){
        if (idInput.dataset.touched) return;
        idInput.value = nameInput.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      });
      idInput.addEventListener("input", function(){ idInput.dataset.touched = "1"; });
    }
    var fileInput = byId("pfImageFile");
    if (fileInput) fileInput.addEventListener("change", function(){
      var f = fileInput.files && fileInput.files[0];
      var up = byId("pfUploadMsg");
      if (!f) return;
      if (up) up.textContent = "Uploading…";
      var fd = new FormData();
      fd.append("file", f);
      adminFetch("/api/admin/upload", { method: "POST", body: fd })
        .then(function(d){
          if (d && d.url){
            byId("pfImg").value = d.url;
            byId("pfPreview").innerHTML = '<img src="' + esc(d.url) + '" alt="" style="width:120px;height:120px;object-fit:cover;border-radius:12px" />';
            if (up) up.textContent = "Uploaded.";
          } else {
            if (up) up.textContent = (d && d.error) || "Upload failed.";
          }
        })
        .catch(function(){ if (up) up.textContent = "Upload failed."; });
    });
    byId("productForm").addEventListener("submit", function(e){
      e.preventDefault();
      var msg = byId("pfMsg");
      function fail(t){ msg.hidden = false; msg.textContent = t; }
      var body = {
        id: isNew ? byId("pfId").value.trim().toLowerCase() : p.id,
        name: byId("pfName").value.trim(),
        insp: byId("pfInsp").value.trim(),
        fam: byId("pfFam").value,
        who: byId("pfWho").value,
        img: byId("pfImg").value.trim(),
        price_30: byId("pfP30").value,
        price_50: byId("pfP50").value,
        price_100: byId("pfP100").value,
        was: byId("pfWas").value,
        badge: byId("pfBadge").value.trim(),
        tag: byId("pfTag").value.trim(),
        desc: byId("pfDesc").value.trim(),
        top: byId("pfTop").value.trim(),
        heart: byId("pfHeart").value.trim(),
        base: byId("pfBase").value.trim(),
        longevity: byId("pfLong").value,
        sillage: byId("pfSil").value
      };
      if (!body.name){ fail("Product name is required."); return; }
      if (isNew && !/^[a-z0-9][a-z0-9-]*$/.test(body.id)){ fail("Slug must be lowercase letters, numbers and hyphens (e.g. baccarat-rouge)."); return; }
      msg.hidden = true;
      adminFetch("/api/admin/products", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function(d){
        if (d && (d.added || d.updated)){
          return adminFetch("/api/admin/products").then(function(list){
            if (list && list.products) admin.products = list.products;
            toast(isNew ? "Product added" : "Product saved");
            renderBadges();
            editingProductId = null;
            renderProductsTab(box);
            loadProducts().then(function(ok){ if (ok) renderCatalogue(); });
          });
        }
        fail((d && d.error) || "Could not save the product.");
      }).catch(function(){ fail("Could not save the product."); });
    });
  }

  /* ----- Messages ----- */
  function setMsgStatus(id, st){
    adminFetch("/api/admin/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: id, status: st }) })
      .then(function(d){
        if (d && d.updated){
          admin.messages.forEach(function(m){ if (m.id === id) m.status = st; });
          renderBadges(); renderMessagesTab(byId("adminContent"));
        } else toast((d && d.error) || "Could not update the message");
      })
      .catch(function(){ toast("Could not update the message"); });
  }
  function renderMessagesTab(box){
    if (selectedMsgId){
      var m = admin.messages.filter(function(x){ return x.id === selectedMsgId; })[0];
      if (!m){ selectedMsgId = null; return renderMessagesTab(box); }
      var digits = String(m.phone || "").replace(/\D/g, "");
      box.innerHTML = '<button class="mini-link" id="backToMessages">← Back to messages</button>'
        + h2(esc(m.name))
        + '<div class="panel"><div class="sum-row"><span>Phone</span><b>' + esc(m.phone) + '</b></div>'
        + '<div class="sum-row"><span>Date</span><b>' + fmtDate(m.created_at) + '</b></div>'
        + '<div class="sum-row"><span>Status</span><b>' + (m.status === "read" ? "Read" : "New") + '</b></div>'
        + '<p style="color:var(--ink);white-space:pre-wrap;margin-top:1rem">' + esc(m.message) + '</p>'
        + '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem">'
        + (m.status === "new"
            ? '<button class="btn small" id="markReadBtn">Mark as read</button>'
            : '<button class="btn small ghost" id="markNewBtn">Mark as new</button>')
        + '<a class="btn small ghost" href="https://wa.me/' + digits + '?text=' + encodeURIComponent("Assalam-o-Alaikum " + m.name + ", thanks for writing to Evora.") + '" target="_blank" rel="noopener">WhatsApp</a>'
        + '<a class="btn small ghost" href="tel:' + digits + '">Call</a></div></div>';
      byId("backToMessages").addEventListener("click", function(){ selectedMsgId = null; renderMessagesTab(box); });
      var mr = byId("markReadBtn");
      if (mr) mr.addEventListener("click", function(){ setMsgStatus(m.id, "read"); });
      var mn = byId("markNewBtn");
      if (mn) mn.addEventListener("click", function(){ setMsgStatus(m.id, "new"); });
      return;
    }
    box.innerHTML = h2("Messages")
      + (admin.messages.length ? admin.messages.map(function(x){
          return '<div class="admin-row" data-msg="' + esc(x.id) + '"><span><b>' + esc(x.name) + '</b> ' + (x.status === "new" ? '<span class="status-pill">New</span>' : '') + '<br/><span style="color:var(--muted);font-size:.85rem">' + esc(x.phone) + ' · ' + fmtDate(x.created_at) + '<br/>' + esc(String(x.message).slice(0, 90)) + (x.message.length > 90 ? "…" : "") + '</span></span></div>';
        }).join("") : '<p style="color:var(--muted)">No messages yet.</p>');
    box.querySelectorAll("[data-msg]").forEach(function(el){
      el.addEventListener("click", function(){ selectedMsgId = el.getAttribute("data-msg"); renderMessagesTab(box); });
    });
  }

  /* ----- Gate + sidebar ----- */
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var err = byId("adminErr"), note = byId("adminNote");
    var pc = byId("adminPass").value;
    if (!pc){ err.hidden = false; err.textContent = "Please enter the passcode."; return; }
    err.hidden = true;
    Promise.all([
      fetch("/api/admin/orders", { headers: { "x-admin-passcode": pc } }).then(function(r){ return r.json().catch(function(){ return {}; }); }),
      fetch("/api/admin/accounts", { headers: { "x-admin-passcode": pc } }).then(function(r){ return r.json().catch(function(){ return {}; }); }),
      fetch("/api/admin/products", { headers: { "x-admin-passcode": pc } }).then(function(r){ return r.json().catch(function(){ return {}; }); }),
      fetch("/api/admin/messages", { headers: { "x-admin-passcode": pc } }).then(function(r){ return r.json().catch(function(){ return {}; }); })
    ]).then(function(results){
      var d = results[0];
      if (d && d.configured === false){
        note.hidden = false;
        note.textContent = "Admin is not set up yet — the passcode and service key still need to be added in Vercel.";
        return;
      }
      if (d && d.error){
        err.hidden = false; err.textContent = "Wrong passcode. Please try again.";
        return;
      }
      passcode = pc;
      admin.orders = d.orders || [];
      admin.accounts = (results[1] && results[1].accounts) || [];
      admin.products = (results[2] && results[2].products) || [];
      admin.messages = (results[3] && results[3].messages) || [];
      note.hidden = true;
      byId("adminGate").hidden = true;
      byId("adminShell").hidden = false;
      renderBadges();
      setTab("overview");
    }).catch(function(){
      err.hidden = false; err.textContent = "Could not load the admin panel. Please try again.";
    });
  });
  document.querySelectorAll("#adminTabs button").forEach(function(b){
    b.addEventListener("click", function(){
      selectedOrderId = null; selectedMsgId = null; editingProductId = null;
      setTab(b.getAttribute("data-atab"));
    });
  });
  var vs = byId("adminViewShop");
  if (vs) vs.addEventListener("click", function(){ show("shop"); });
  var so = byId("adminSignOut");
  if (so) so.addEventListener("click", function(){
    passcode = "";
    admin = { orders: [], accounts: [], products: [], messages: [] };
    byId("adminShell").hidden = true;
    byId("adminGate").hidden = false;
    byId("adminPass").value = "";
    toast("Signed out of admin");
  });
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
  var HOT = "a,button,[role='button'],.card,.orbit-btn,.list-row,.fam-card,summary,label.radio-card";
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
   table is empty, unconfigured or offline, the hardcoded 8 scents
   stay — the shop never breaks or shows empty. */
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
      PRODUCTS = loaded;
      return true;
    })
    .catch(function(){ return false; });
}
function renderCatalogue(){
  renderMarquee(); renderBest(); renderList(); renderFams(); renderShop(); renderWishlist();
  buildOrbit();
}

/* ---------------- Init ---------------- */
renderCatalogue();
renderPayDetails();
initAnalytics();
updateCounts(); renderDrawer();
refreshAuthUI();
/* Swap in the Supabase catalogue when it arrives (the same 8 scents
   until the admin changes something); the hardcoded list stays if the
   table is empty, unconfigured or offline. */
loadProducts().then(function(ok){
  if (ok) renderCatalogue();
});

}
