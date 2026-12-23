(() => {
  const storageKey = "shy-apk-source";
  const lifetimeMs = 30 * 60 * 1000;
  const url = new URL(location.href);
  const tag = url.searchParams.get("utm_source")?.trim().toLowerCase();
  const host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : "";
  let source;

  if (tag === "instagram" || tag === "ig") source = "instagram";
  else if (tag === "github") source = "github";
  else if (tag === "shy" || tag === "s-h-y.com") source = "shy";
  else if (tag) source = "other";
  else if (host === "instagram.com" || host.endsWith(".instagram.com")) source = "instagram";
  else if (host === "github.com" || host.endsWith(".github.com") || host.endsWith(".github.io")) source = "github";
  else if (host && ![location.hostname, "s-h-y.com", "www.s-h-y.com"].includes(host)) source = "other";

  try {
    if (source) {
      sessionStorage.setItem(storageKey, JSON.stringify({ source, expires: Date.now() + lifetimeMs }));
    } else {
      const previous = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (previous?.expires > Date.now()) source = previous.source;
    }
  } catch {
    // An explicit tag or referrer can still be used when storage is disabled.
  }

  if (!["instagram", "github", "shy", "other"].includes(source)) return;
  for (const link of document.querySelectorAll("a[href]")) {
    const target = new URL(link.href, url);
    if (target.origin !== url.origin || !/^\/apps\/[^/]+\.apk$/i.test(target.pathname)) continue;
    target.searchParams.set("shy_source", source);
    link.href = target.pathname + target.search;
  }
})();
