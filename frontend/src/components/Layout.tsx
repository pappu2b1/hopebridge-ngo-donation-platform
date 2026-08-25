import { HeartHandshake, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
const links = [
  ["Campaigns", "/campaigns"],
  ["Impact Stories", "/impact-stories"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
];
export function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <Link
        to="#main"
        className="fixed left-3 top-3 z-[100] -translate-y-24 rounded bg-white p-3 font-bold focus:translate-y-0"
      >
        Skip to content
      </Link>
      <div className="bg-forest-950 px-4 py-2 text-center text-sm font-semibold text-white">
        Transparent demonstration platform ·{" "}
        <span className="text-gold-500">
          Demo Payment — No Real Money Will Be Charged
        </span>
      </div>
      <header className="sticky top-0 z-40 border-b border-forest-100 bg-cream-50/95 backdrop-blur">
        <div className="container-page flex h-18 items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-black text-forest-900"
            onClick={() => setOpen(false)}
          >
            <HeartHandshake className="text-gold-600" />
            HopeBridge
          </Link>
          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label="Main navigation"
          >
            {links.map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `font-semibold ${isActive ? "text-gold-600" : "text-forest-900 hover:text-gold-600"}`
                }
              >
                {label}
              </NavLink>
            ))}
            <Link className="btn-primary" to="/donate">
              Donate now
            </Link>
          </nav>
          <button
            className="rounded-lg p-2 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav
            className="container-page grid gap-1 border-t py-4 lg:hidden"
            aria-label="Mobile navigation"
          >
            {links.map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className="rounded-xl px-3 py-3 font-semibold"
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
            <Link
              className="btn-primary mt-2"
              to="/donate"
              onClick={() => setOpen(false)}
            >
              Donate now
            </Link>
          </nav>
        )}
      </header>
      <main id="main" key={location.pathname}>
        <Outlet />
      </main>
      <footer className="bg-forest-950 py-14 text-forest-100">
        <div className="container-page grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-xl font-black text-white">
              <HeartHandshake className="text-gold-500" />
              HopeBridge
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6">
              A fictional NGO platform built as demonstration content. Every
              transaction is simulated and no money is processed.
            </p>
          </div>
          <div>
            <h2 className="font-bold text-white">Explore</h2>
            <div className="mt-4 grid gap-2 text-sm">
              <Link to="/campaigns">Campaigns</Link>
              <Link to="/impact-stories">Impact stories</Link>
              <Link to="/privacy">Privacy policy</Link>
              <Link to="/terms">Terms & conditions</Link>
            </div>
          </div>
          <div>
            <h2 className="font-bold text-white">Demo notice</h2>
            <p className="mt-4 text-sm leading-6">
              Images used in this demonstration project are AI-generated and
              do not depict actual beneficiaries. Names, impact metrics,
              testimonials and organisation details are demo data.
            </p>
          </div>
        </div>
        <div className="container-page mt-10 border-t border-white/10 pt-6 text-sm">
          © {new Date().getFullYear()} HopeBridge demonstration project.
        </div>
      </footer>
      <Link
        to="/donate"
        className="btn-primary fixed bottom-4 left-4 right-4 z-30 shadow-xl sm:hidden"
      >
        Donate now
      </Link>
    </div>
  );
}
