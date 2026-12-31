import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";
import WhatsAppFab from "./WhatsAppFab";

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
  <>
      <PublicHeader />
      <main>
        <Outlet />
      </main>
      <PublicFooter />
      <WhatsAppFab />
    </>
  );
}