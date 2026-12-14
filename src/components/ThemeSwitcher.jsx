import { useEffect, useRef, useState } from 'react';

export const THEMES = [
  {
    id: 'light',
    name: 'Light',
    subtitle: 'Cream & Navy',
    swatches: ['#FFFFFF', '#0B2438', '#C58A19'],
  },
  {
    id: 'dark',
    name: 'Dark',
    subtitle: 'Midnight & Gold',
    swatches: ['#081521', '#12293F', '#D99B26'],
  },
  {
    id: 'royal',
    name: 'Royal Navy',
    subtitle: 'Navy Hero & Ivory',
    swatches: ['#0B2438', '#F7F2E8', '#C58A19'],
  },
  {
    id: 'terracotta',
    name: 'Warm Sand',
    subtitle: 'Espresso & Terracotta',
    swatches: ['#FCF9F4', '#331F16', '#B85D19'],
  },
  {
    id: 'sage',
    name: 'Forest Sage',
    subtitle: 'Sage & Brass',
    swatches: ['#F9FBF9', '#142B23', '#B6892B'],
  },
];

export default function ThemeSwitcher({ theme, onChangeTheme, mobile = false }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const current = THEMES.find((t) => t.id === theme) || THEMES[0];

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (mobile) {
    return (
      <div className="mobile-theme-bar">
        <span className="mobile-theme-label">Colour Theme</span>
        <div className="mobile-theme-pills">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`theme-pill${theme === item.id ? ' is-active' : ''}`}
              onClick={() => onChangeTheme(item.id)}
            >
              <span
                className="theme-dot"
                style={{ background: item.swatches[1], borderColor: item.swatches[2] }}
              />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="theme-switcher" ref={wrapRef}>
      <button
        type="button"
        className="theme-toggle-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Switch colour theme"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="theme-swatches-mini" aria-hidden="true">
          <span style={{ background: current.swatches[0] }} />
          <span style={{ background: current.swatches[1] }} />
          <span style={{ background: current.swatches[2] }} />
        </span>
        <span className="theme-toggle-name">{current.name}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="theme-menu" role="menu" aria-label="Colour combinations">
          <div className="theme-menu__head">Colour Combination</div>
          {THEMES.map((item) => {
            const active = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={`theme-option${active ? ' is-active' : ''}`}
                onClick={() => {
                  onChangeTheme(item.id);
                  setOpen(false);
                }}
              >
                <span className="theme-swatches-mini" aria-hidden="true">
                  <span style={{ background: item.swatches[0] }} />
                  <span style={{ background: item.swatches[1] }} />
                  <span style={{ background: item.swatches[2] }} />
                </span>
                <span className="theme-option__text">
                  <strong>{item.name}</strong>
                  <small>{item.subtitle}</small>
                </span>
                {active && <span className="theme-option__check">&#10003;</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
