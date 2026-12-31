import { useEffect, useRef } from "react";

const HCAPTCHA_SRC = "https://js.hcaptcha.com/1/api.js?render=explicit";

function loadHcaptchaScript() {
  if (window.hcaptcha) return Promise.resolve();
  if (document.querySelector(`script[src^="https://js.hcaptcha.com/1/api.js"]`)) {
    return new Promise((resolve) => {
      const tick = () => (window.hcaptcha ? resolve() : setTimeout(tick, 50));
      tick();
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = HCAPTCHA_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load hCaptcha."));
    document.head.appendChild(script);
  });
}

export default function HCaptchaWidget({ siteKey, onToken }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);

  useEffect(() => {
    if (!siteKey?.trim() || !containerRef.current) return undefined;
    let cancelled = false;

    (async () => {
      await loadHcaptchaScript();
      if (cancelled || !containerRef.current) return;
      widgetIdRef.current = window.hcaptcha.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token) => onToken(token),
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    })().catch(() => onToken(""));

    return () => {
      cancelled = true;
      if (widgetIdRef.current != null && window.hcaptcha) {
        window.hcaptcha.remove(widgetIdRef.current);
      }
    };
  }, [siteKey, onToken]);

  if (!siteKey?.trim()) {
    return <p className="form-error">hCaptcha is not configured (VITE_HCAPTCHA_SITE_KEY).</p>;
  }
  return <div ref={containerRef} className="hcaptcha-wrap" />;
}