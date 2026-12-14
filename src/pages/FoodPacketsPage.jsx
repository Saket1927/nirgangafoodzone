import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PACKET_CATEGORIES, REAL_DISH_GALLERY } from '../data/catalog.js';
import { ArrowRightIcon, CheckCircleIcon } from '../components/Icons.jsx';

export default function FoodPacketsPage() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const visibleCategories =
    selectedFilter === 'all'
      ? PACKET_CATEGORIES
      : PACKET_CATEGORIES.filter((c) => c.id === selectedFilter);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Our Food Packet Range</span>
          <h1 className="page-title">Ready-to-Serve Bulk Food Packets</h1>
          <p className="page-subtitle">
            Explore our four bulk packet categories designed for corporate offices, factories, institutions, and large gatherings. Listed menu items are illustrative and confirmed upon enquiry.
          </p>

          <div className="filter-tabs" role="tablist" aria-label="Food packet category filter">
            <button
              type="button"
              role="tab"
              aria-selected={selectedFilter === 'all'}
              className={`filter-tab${selectedFilter === 'all' ? ' is-active' : ''}`}
              onClick={() => setSelectedFilter('all')}
            >
              All Categories
            </button>
            {PACKET_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedFilter === cat.id}
                className={`filter-tab${selectedFilter === cat.id ? ' is-active' : ''}`}
                onClick={() => setSelectedFilter(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container category-detail-list">
          {visibleCategories.map((cat, idx) => (
            <article
              key={cat.id}
              id={cat.id}
              className={`category-detail-card step-pane${idx % 2 === 1 ? ' is-reversed' : ''}`}
            >
              <div className="category-detail-card__media">
                <img src={cat.image} alt={cat.imageAlt} loading="lazy" />
              </div>

              <div className="category-detail-card__body">
                <span className="section-eyebrow">Category 0{PACKET_CATEGORIES.indexOf(cat) + 1}</span>
                <h2>{cat.name}</h2>
                <p className="category-detail-desc">{cat.description}</p>

                <h3 className="menu-options-heading">Illustrative Menu Options</h3>
                <ul className="menu-options-list">
                  {cat.sampleItems.map((item) => (
                    <li key={item}>
                      <CheckCircleIcon size={16} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="category-detail-actions">
                  <Link to={`/quote?category=${cat.id}`} className="btn btn-gold">
                    Request Quote for {cat.name}
                    <ArrowRightIcon size={15} />
                  </Link>
                  <Link to="/contact" className="btn btn-navy-outline">
                    Ask About Custom Menu
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">Authentic Indian Dishes</span>
            <h2 className="section-title">Sample Preparations Across Categories</h2>
          </div>

          <div className="dish-grid reveal">
            {REAL_DISH_GALLERY.map((dish) => (
              <figure key={dish.title} className="dish-card">
                <div className="dish-card__img">
                  <img src={dish.image} alt={dish.alt} loading="lazy" />
                </div>
                <figcaption>
                  <span className="dish-cat">{dish.category}</span>
                  <h3>{dish.title}</h3>
                  <span className="dish-credit">{dish.credit}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="cta-banner cta-banner--compact reveal" style={{ marginTop: '3.5rem' }}>
            <div className="cta-banner__content">
              <h2>Need Food Packets in Bulk? Request a Quote.</h2>
              <p>
                Tell us your packet category, headcount, and preferred delivery window for a tailored quotation.
              </p>
            </div>
            <div className="cta-banner__actions">
              <Link to="/quote" className="btn btn-gold btn-lg">
                Request a Quote
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
