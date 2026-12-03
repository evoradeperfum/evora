/* Dormant analytics wiring — GA4 (gtag) and Meta Pixel (fbq) initialise
   ONLY when their IDs are set in env vars (NEXT_PUBLIC_GA4_ID /
   NEXT_PUBLIC_META_PIXEL_ID). With no IDs set this is a complete no-op,
   and no ID is ever hardcoded here. Safe to call from initEvoraSite. */

function envVal(name) {
  try {
    return (typeof process !== "undefined" && process.env && process.env[name]) || "";
  } catch (e) {
    return "";
  }
}

export function initAnalytics() {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  var gaId = envVal("NEXT_PUBLIC_GA4_ID");
  if (gaId && !window.gtag) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaId);
  }

  var pxId = envVal("NEXT_PUBLIC_META_PIXEL_ID");
  if (pxId && !window.fbq) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", pxId);
    window.fbq("track", "PageView");
  }
}
