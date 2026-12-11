import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Utensils,
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Apple,
  Flame,
  Wheat,
  CheckCircle2,
  Salad,
  HeartPulse,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveCarousel from '../components/InteractiveCarousel';
import './LandingPage.css';

const FEATURES = [
  {
    icon: Utensils,
    tone: 'teal',
    title: 'Smart Food Tracking',
    desc: 'Search curated food records, inspect 13+ macro and micronutrients, and log exact portions scaled to your serving size.',
  },
  {
    icon: BarChart3,
    tone: 'coral',
    title: 'Nutrition Insights',
    desc: 'Visualize calorie consistency, macro ratios, and real historical intake trends powered by interactive Recharts analytics.',
  },
  {
    icon: BookOpen,
    tone: 'amber',
    title: 'Daily Food Journal',
    desc: 'Revisit any calendar date to review meals logged, serving quantities, and complete daily nutritional breakdowns.',
  },
  {
    icon: LayoutDashboard,
    tone: 'plum',
    title: 'Personalized Nutrition Dashboard',
    desc: 'Monitor today’s calories, protein, carbs, and fats against configurable daily targets in one vibrant workspace.',
  },
];

const STEPS = [
  {
    step: '01',
    tone: 'lime',
    title: 'Create Your Profile',
    desc: 'Register with your age, height, and weight to set up your personal nutrition workspace and informational BMI overview.',
  },
  {
    step: '02',
    tone: 'coral',
    title: 'Explore & Log Meals',
    desc: 'Browse Fruits, Indian Dishes, and Grains, inspect full micronutrient cards, and record your portion in seconds.',
  },
  {
    step: '03',
    tone: 'teal',
    title: 'Discover Daily Clarity',
    desc: 'Watch your calorie progress ring, macro bars, and multi-day nutrition insights update automatically after every meal.',
  },
];

const CAROUSEL_SHOWCASE = [
  {
    id: 'fruits',
    name: 'Fruits',
    tag: 'Vibrant & Antioxidant-Rich',
    accent: 'plum',
    highlight: 'Vitamin C • Potassium • Natural Fiber',
    desc: 'Fresh seasonal produce packed with natural fiber, potassium, and vitamin C for clean everyday energy.',
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80',
    icon: Apple,
    linkCategory: 'Fruits',
  },
  {
    id: 'indian',
    name: 'Indian Dishes',
    tag: 'Wholesome & Spiced',
    accent: 'amber',
    highlight: 'Balanced Macros • Spiced Aromatics',
    desc: 'Authentic home-style meals balanced with lentils, aromatics, and vibrant spices — tracked with transparent macros.',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    icon: Flame,
    linkCategory: 'Indian Dishes',
  },
  {
    id: 'grains',
    name: 'Grains',
    tag: 'Sustained Fuel',
    accent: 'teal',
    highlight: 'Complex Carbs • Iron • Fiber',
    desc: 'Complex carbohydrates, ancient grains, and hearty staples that power steady focus and recovery.',
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
    icon: Wheat,
    linkCategory: 'Grains',
  },
  {
    id: 'greens',
    name: 'Vibrant Bowls',
    tag: 'Nutrient-Dense Meals',
    accent: 'coral',
    highlight: 'Protein • Healthy Fats • Micronutrients',
    desc: 'Pair vegetarian and non-vegetarian staples with crisp produce and track every gram relative to serving size.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    icon: Salad,
    linkCategory: 'All',
  },
  {
    id: 'wellness',
    name: 'Mindful Rhythm',
    tag: '13+ Tracked Nutrients',
    accent: 'forest',
    highlight: 'Sodium • Calcium • Iron • Vitamin C',
    desc: 'Go beyond calories by inspecting sodium, potassium, cholesterol, sugar, calcium, and iron for every meal.',
    image:
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=80',
    icon: HeartPulse,
    linkCategory: 'All',
  },
];

const HERO_SPOTLIGHTS = [
  { label: 'Fruits', title: 'Vitamin C & Fiber', pill: 'Antioxidant Energy', tone: 'plum' },
  { label: 'Indian Dishes', title: 'Balanced Protein & Spice', pill: 'Authentic Home Meals', tone: 'amber' },
  { label: 'Grains', title: 'Sustained Daily Fuel', pill: 'Complex Carbohydrates', tone: 'teal' },
];

const MARQUEE_TAGS = [
  'Smart Portion Scaling',
  '13+ Tracked Nutrients',
  'Fruits & Produce',
  'Indian Dishes',
  'Whole Grains',
  'Vegetarian & Non-Veg Filters',
  'Daily Calorie Progress Ring',
  'Real-Time Food Journal',
  'Interactive Recharts Analytics',
];

export default function LandingPage() {
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const currentSpotlight = HERO_SPOTLIGHTS[spotlightIdx];

  return (
    <div className="landing-page">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy animate-fade-up">
              <span className="hero-eyebrow">
                <Sparkles size={14} /> Vibrant Editorial Nutrition
              </span>
              <h1 className="hero-title">
                Eat Better. Feel Better. <em>Live Better.</em>
              </h1>
              <p className="hero-desc">
                Nutrify turns everyday meals into effortless nutritional clarity. Track real food portions, inspect full micronutrient profiles, and cultivate lasting wellness habits in a lively, thoughtfully designed journal.
              </p>

              <div className="hero-cta-row">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Login
                </Link>
              </div>

              <div className="hero-proof">
                <div className="hero-proof-item">
                  <CheckCircle2 size={16} />
                  <span>13+ tracked nutrients per food</span>
                </div>
                <div className="hero-proof-item">
                  <CheckCircle2 size={16} />
                  <span>Serving-scaled macro precision</span>
                </div>
              </div>
            </div>

            <div className="hero-visual animate-fade-up">
              <div className="hero-photo-main card">
                <img
                  src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=85"
                  alt="Fresh colorful nourish bowl with greens, avocado, and grains"
                />
                <div className={`hero-floating-card hero-float-top hero-float-${currentSpotlight.tone}`}>
                  <div className="hero-float-tabs">
                    {HERO_SPOTLIGHTS.map((item, idx) => (
                      <button
                        key={item.label}
                        type="button"
                        className={`hero-float-tab ${idx === spotlightIdx ? 'active' : ''}`}
                        onClick={() => setSpotlightIdx(idx)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <strong>{currentSpotlight.title}</strong>
                  <span className="float-pill">{currentSpotlight.pill}</span>
                </div>
              </div>

              <div className="hero-photo-secondary card">
                <img
                  src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=700&q=80"
                  alt="Wholesome balanced meal preparation with fresh produce"
                />
              </div>

              <div className="hero-floating-badge">
                <span className="badge-dot" />
                <div>
                  <strong>Journal Ready</strong>
                  <span>Fruits • Indian Dishes • Grains</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Moving Marquee Ribbon */}
        <section className="marquee-band" aria-label="Platform highlights">
          <div className="marquee-track">
            {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, i) => (
              <span key={`${tag}-${i}`} className="marquee-pill">
                <span className="marquee-dot" />
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="landing-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">Built for Daily Clarity</span>
              <h2 className="section-title">Everything your nutrition ritual needs</h2>
              <p className="section-subtitle">
                Designed like a modern wellness editorial — colorful, tactile, and free of noisy guesswork.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <article
                    key={feat.title}
                    className={`feature-card feature-tone-${feat.tone} card card-interactive ${
                      idx === 0 || idx === 3 ? 'feature-card-featured' : ''
                    }`}
                  >
                    <div className="feature-icon-box">
                      <Icon size={22} strokeWidth={1.9} />
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="landing-section how-section">
          <div className="container">
            <div className="how-wrapper card">
              <div className="how-header">
                <span className="section-eyebrow how-eyebrow">How It Works</span>
                <h2 className="how-title">Three vibrant steps to mindful eating</h2>
              </div>

              <div className="how-steps-grid">
                {STEPS.map((item) => (
                  <div key={item.step} className={`how-step-card how-step-${item.tone}`}>
                    <span className="how-step-num">{item.step}</span>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Moving Food Category & Wellness Carousel */}
        <section id="categories" className="landing-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">Curated Database</span>
              <h2 className="section-title">Explore colorful food categories</h2>
              <p className="section-subtitle">
                Slide through our curated categories — every item includes Vegetarian or Non-Vegetarian labels, serving size, and 13 detailed nutritional values.
              </p>
            </div>

            <InteractiveCarousel
              items={CAROUSEL_SHOWCASE}
              cardWidth={345}
              gap={22}
              autoPlayInterval={3800}
              renderItem={(cat) => {
                const Icon = cat.icon;
                const linkTo =
                  cat.linkCategory === 'All'
                    ? '/explore'
                    : `/explore?category=${encodeURIComponent(cat.linkCategory)}`;
                return (
                  <article className={`category-card category-accent-${cat.accent} card`}>
                    <div className="category-img-wrap">
                      <img src={cat.image} alt={cat.name} loading="lazy" />
                      <span className="category-icon-chip">
                        <Icon size={17} />
                      </span>
                      <span className="category-highlight-chip">{cat.highlight}</span>
                    </div>
                    <div className="category-body">
                      <span className="category-tag">{cat.tag}</span>
                      <h3>{cat.name}</h3>
                      <p>{cat.desc}</p>
                      <Link to={linkTo} className="category-link">
                        Browse {cat.name} <ArrowRight size={15} />
                      </Link>
                    </div>
                  </article>
                );
              }}
            />
          </div>
        </section>

        {/* Call to Action */}
        <section className="landing-section cta-section">
          <div className="container">
            <div className="cta-banner">
              <div className="cta-copy">
                <span className="cta-pill">Start Today</span>
                <h2>Nourish with intention, every single day.</h2>
                <p>
                  Create your Nutrify account in under a minute and experience a colorful, sharper way to follow your nutrition.
                </p>
              </div>
              <div className="cta-actions">
                <Link to="/register" className="btn btn-accent btn-lg">
                  Get Started Free
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn cta-login-btn btn-lg">
                  Login to Account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
