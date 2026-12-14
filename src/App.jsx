import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import NgLoader from './components/NgLoader.jsx';
import HomePage from './pages/HomePage.jsx';
import FoodPacketsPage from './pages/FoodPacketsPage.jsx';
import IndustriesPage from './pages/IndustriesPage.jsx';
import QuotePage from './pages/QuotePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import QuoteSuccessPage from './pages/QuoteSuccessPage.jsx';
import { DEFAULT_CONFIG, DEFAULT_WHATSAPP_MESSAGE, normalizeWhatsAppContacts } from './utils/config.js';

const PAGE_META = {
  '/': {
    title: 'Nirgangaa Food Zone — Fresh, Hygienic Food Packets for Businesses & Events',
    description:
      'Bulk food packet suppliers for corporates, factories, institutions, and large gatherings. Breakfast, lunch, snack, and custom meal packets.',
  },
  '/food-packets': {
    title: 'Food Packets — Breakfast, Lunch, Snacks & Custom Boxes | Nirgangaa Food Zone',
    description:
      'Explore bulk breakfast packets, lunch meal boxes, tea-time snack boxes, and custom food packet solutions.',
  },
  '/industries': {
    title: 'Industries We Serve — Corporate, Industrial & Event Meal Packets | Nirgangaa Food Zone',
    description:
      'Bulk food packet supply for corporate offices, factories, schools, hospitals, weddings, construction sites, hotels, and tour groups.',
  },
  '/quote': {
    title: 'Get a Bulk Quote — Build Your Food Packet Requirement | Nirgangaa Food Zone',
    description:
      'Request a customised bulk food packet quotation for breakfast, lunch, snacks, or bespoke event meal boxes.',
  },
  '/about': {
    title: 'About Us — Your Bulk Food Packet Partner | Nirgangaa Food Zone',
    description:
      'Dedicated bulk food packet preparation focused on fresh cooking, hygienic packaging, and scheduled business delivery.',
  },
  '/contact': {
    title: 'Contact Us — Bulk Food Packet Enquiries | Nirgangaa Food Zone',
    description:
      'Discuss your corporate, factory, institutional, or event food packet requirements with Nirgangaa Food Zone.',
  },
  '/quote-success': {
    title: 'Enquiry Received | Nirgangaa Food Zone',
    description: 'Your bulk food packet enquiry has been received by Nirgangaa Food Zone.',
  },
};

function AppRoutes({ config, theme, onChangeTheme }) {
  const location = useLocation();
  const [routeLoading, setRouteLoading] = useState(false);
  const [waChooserMessage, setWaChooserMessage] = useState(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const meta = PAGE_META[location.pathname] || PAGE_META['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.description);
    }

    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    setRouteLoading(true);
    const timer = setTimeout(() => setRouteLoading(false), 260);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const openWhatsAppChooser = (msg) => {
    setWaChooserMessage(msg || DEFAULT_WHATSAPP_MESSAGE);
  };

  return (
    <Layout
      config={config}
      theme={theme}
      onChangeTheme={onChangeTheme}
      waChooserMessage={waChooserMessage}
      onOpenWhatsApp={openWhatsAppChooser}
      onCloseWhatsApp={() => setWaChooserMessage(null)}
    >
      {routeLoading && (
        <div className="route-loader-bar" aria-hidden="true">
          <NgLoader size="sm" variant="cream" label="" />
        </div>
      )}
      <Routes>
        <Route path="/" element={<HomePage onOpenWhatsApp={openWhatsAppChooser} />} />
        <Route path="/food-packets" element={<FoodPacketsPage />} />
        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/quote" element={<QuotePage onOpenWhatsApp={openWhatsAppChooser} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage config={config} />} />
        <Route path="/quote-success" element={<QuoteSuccessPage onOpenWhatsApp={openWhatsAppChooser} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [initialLoading, setInitialLoading] = useState(true);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ng-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ng-theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setConfig((prev) => ({
          whatsappContacts: data.whatsappNumbers
            ? normalizeWhatsAppContacts(data.whatsappNumbers)
            : prev.whatsappContacts,
          businessEmail: data.businessEmail || prev.businessEmail,
          businessLocation: data.businessLocation || prev.businessLocation,
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setInitialLoading(false), reduced ? 0 : 620);
    return () => clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      {initialLoading && (
        <NgLoader
          fullscreen
          size="lg"
          variant="navy"
          label="Nirgangaa Food Zone"
        />
      )}
      <AppRoutes config={config} theme={theme} onChangeTheme={setTheme} />
    </BrowserRouter>
  );
}
