// Google Analytics (gtag) bootstrap.
//
// No-op unless VITE_GA_ID is set at build time, so local dev and any
// un-configured deploy ship zero tracking and keep the CSP tight. The script
// is injected dynamically rather than hard-coded in index.html so the same
// build artifact works with or without analytics configured.

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export function initGA(): void {
  const id = import.meta.env.VITE_GA_ID;
  if (!id) return;

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(tag);

  window.dataLayer = window.dataLayer || [];
  const gtag: Gtag = (...args) => {
    window.dataLayer!.push(args);
  };
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id);
}
