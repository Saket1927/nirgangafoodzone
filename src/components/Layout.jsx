import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { buildWhatsAppUrl } from '../utils/config.js';
import { ArrowRightIcon, WhatsAppIcon } from './Icons.jsx';
import { REAL_DISH_GALLERY } from '../data/catalog.js';
import ThemeSwitcher from './ThemeSwitcher.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/food-packets', label: 'Food Packets' },
  { to: '/industries', label: 'Industries' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Layout({ children, config, theme, onChangeTheme }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [waNoticeOpen, setWaNoticeOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.search]);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber);

  const handleWhatsAppClick = (e) => {
    if (!whatsappUrl) {
      e.preventDefault();
      setWaNoticeOpen(true);
    }
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container nav-inner">
          <Link to="/" className="brand-lockup" aria-label="Nirgangaa Food Zone Home">
            <img
              src="/assets/ng-logo.png"
              alt="Nirgangaa Food Zone NG Emblem"
              className="brand-emblem"
              width="52"
              height="52"
            />
            <div className="brand-text">
              <span className="brand-name">Nirgangaa Food Zone</span>
              <span className="brand-tag">Bulk Food Packet Solutions</span>
            </div>
          </Link>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            <ThemeSwitcher theme={theme} onChangeTheme={onChangeTheme} />
            <Link to="/quote" className="btn btn-gold nav-quote-btn">
              Get a Quote
              <ArrowRightIcon size={15} />
            </Link>

            <button
              type="button"
              className="mobile-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 7h18M3 12h18M3 17h18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-menu" role="navigation" aria-label="Mobile Navigation">
            <div className="container mobile-menu-list">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `mobile-link${isActive ? ' is-active' : ''}`
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/quote"
                className="btn btn-gold mobile-quote-cta"
                onClick={() => setMobileOpen(false)}
              >
                Request a Bulk Quote
                <ArrowRightIcon size={16} />
              </Link>
              <ThemeSwitcher theme={theme} onChangeTheme={onChangeTheme} mobile />
            </div>
          </div>
        )}
      </header>

      <main className="main-content">{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand-lockup">
                <img
                  src="/assets/ng-logo.png"
                  alt="Nirgangaa Food Zone"
                  className="brand-emblem"
                  width="56"
                  height="56"
                  loading="lazy"
                />
                <div className="brand-text">
                  <span className="brand-name">Nirgangaa Food Zone</span>
                  <span className="brand-tag">Fresh, Hygienic Food Packets</span>
                </div>
              </Link>
              <p className="footer-desc">
                Ready-to-serve, hygienically prepared bulk breakfast, lunch, snack, and custom food packets for corporates, industries, institutions, and large gatherings.
              </p>
            </div>

            <div>
              <h3 className="footer-heading">Pages</h3>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/food-packets">Food Packets</Link></li>
                <li><Link to="/industries">Industries We Serve</Link></li>
                <li><Link to="/quote">Build Your Quote</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Bulk Enquiries</h3>
              <ul className="footer-links">
                <li><Link to="/quote">Request a Bulk Quotation</Link></li>
                <li>
                  {whatsappUrl ? (
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      WhatsApp Enquiry
                    </a>
                  ) : (
                    <button type="button" className="footer-btn-link" onClick={() => setWaNoticeOpen(true)}>
                      WhatsApp Enquiry
                    </button>
                  )}
                </li>
                <li>
                  {config.businessEmail ? (
                    <a href={`mailto:${config.businessEmail}`}>{config.businessEmail}</a>
                  ) : (
                    <Link to="/contact">Direct Enquiry Form</Link>
                  )}
                </li>
                <li>
                  <span className="footer-meta">
                    Location: {config.businessLocation || 'To be confirmed on enquiry'}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; {new Date().getFullYear()} Nirgangaa Food Zone. All rights reserved.</span>
            <button
              type="button"
              className="footer-credit-btn"
              onClick={() => setCreditsOpen(true)}
            >
              Image Attribution &amp; Credits
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      <a
        href={whatsappUrl || '#whatsapp-pending'}
        target={whatsappUrl ? '_blank' : undefined}
        rel={whatsappUrl ? 'noopener noreferrer' : undefined}
        onClick={handleWhatsAppClick}
        className="floating-whatsapp"
        aria-label="Enquire on WhatsApp"
        title="Enquire on WhatsApp"
      >
        <WhatsAppIcon size={22} />
        <span className="floating-whatsapp__text">WhatsApp</span>
      </a>

      {/* Sticky Mobile Bottom Quote Bar */}
      {location.pathname !== '/quote' && (
        <div className="mobile-sticky-bar">
          <Link to="/quote" className="btn btn-gold mobile-sticky-quote">
            Request Bulk Quote
            <ArrowRightIcon size={15} />
          </Link>
          <a
            href={whatsappUrl || '#whatsapp-pending'}
            target={whatsappUrl ? '_blank' : undefined}
            rel={whatsappUrl ? 'noopener noreferrer' : undefined}
            onClick={handleWhatsAppClick}
            className="btn btn-navy-outline mobile-sticky-wa"
            aria-label="WhatsApp"
          >
            <WhatsAppIcon size={18} />
          </a>
        </div>
      )}

      {waNoticeOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWaNoticeOpen(false);
          }}
        >
          <div className="modal-box">
            <h3>WhatsApp Enquiry</h3>
            <p>
              Direct WhatsApp chat will be enabled as soon as the business WhatsApp number is confirmed. In the meantime, please submit our quotation or contact form and our team will reach out promptly.
            </p>
            <div className="modal-actions">
              <Link
                to="/quote"
                className="btn btn-gold"
                onClick={() => setWaNoticeOpen(false)}
              >
                Open Quotation Form
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setWaNoticeOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {creditsOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreditsOpen(false);
          }}
        >
          <div className="modal-box">
            <h3>Image Attribution &amp; Credits</h3>
            <p>
              Real dish photographs on this website are sourced from Wikimedia Commons under Creative Commons Attribution-ShareAlike (CC BY-SA 4.0):
            </p>
            <ul className="credits-list">
              {REAL_DISH_GALLERY.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}:</strong> {item.credit}
                </li>
              ))}
            </ul>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-navy"
                onClick={() => setCreditsOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
