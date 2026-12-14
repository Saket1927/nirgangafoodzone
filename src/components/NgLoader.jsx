export default function NgLoader({
  size = 'md',
  variant = 'cream',
  label = 'Loading…',
  fullscreen = false,
}) {
  const dim = size === 'lg' ? 112 : size === 'sm' ? 60 : 84;
  const logoSize = size === 'lg' ? 56 : size === 'sm' ? 30 : 42;

  return (
    <div
      className={`ng-loader ng-loader--${variant}${fullscreen ? ' ng-loader--fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="ng-loader__ring" style={{ width: dim, height: dim }}>
        <svg
          className="ng-loader__svg"
          viewBox="0 0 100 100"
          width={dim}
          height={dim}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ngGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6B951" stopOpacity="1" />
              <stop offset="55%" stopColor="#C58A19" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#C58A19" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="rgba(197, 138, 25, 0.22)"
            strokeWidth="2"
          />
          <circle
            className="ng-loader__arc"
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="url(#ngGoldStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="195 85"
          />
          <circle
            className="ng-loader__inner-arc"
            cx="50"
            cy="50"
            r="37"
            fill="none"
            stroke="rgba(197, 138, 25, 0.4)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
        </svg>

        <img
          src="/assets/ng-logo.png"
          alt="Nirgangaa Food Zone"
          className="ng-loader__emblem"
          style={{ width: logoSize, height: logoSize }}
        />
      </div>
      {label ? <p className="ng-loader__label">{label}</p> : null}
    </div>
  );
}
