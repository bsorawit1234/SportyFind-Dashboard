import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

const features = [
  {
    icon: '🏟️',
    title: 'Find Sports Venues',
    description: 'Discover football pitches and badminton courts near you with real-time availability and easy booking.',
  },
  {
    icon: '📅',
    title: 'Join & Create Events',
    description: 'Browse public sports events or create your own. Connect with players who share your passion and skill level.',
  },
  {
    icon: '🤝',
    title: 'Build Your Team',
    description: 'Find teammates for football or badminton. Chat, coordinate, and never miss a game again.',
  },
  {
    icon: '🧠',
    title: 'Smart Recommendations',
    description: 'Your feed gets smarter over time — events, players, and venues are recommended based on your play history, favorite sports, and connections.',
  },
  {
    icon: '📡',
    title: 'Personalized Feed',
    description: 'See events tailored to you based on the sports you play, events you have attended, and the people you follow.',
  },
  {
    icon: '🔔',
    title: 'Smart Notifications',
    description: 'Stay updated with event reminders, team invites, and venue booking confirmations.',
  },
];

const sports = ['⚽ Football', '🏸 Badminton'];

export default function Landing() {
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const cards = document.querySelectorAll('.feature-card, .stat-item');
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="nav-inner">
          <div className="nav-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">SportyFind</span>
          </div>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#sports">Sports</a>
            <Link to="/privacy">Privacy</Link>
            <Link to="/admin/login" className="nav-admin-btn">Admin</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1" />
          <div className="hero-orb orb-2" />
          <div className="hero-orb orb-3" />
        </div>
        <div className="hero-content">
          <div className="hero-badge">🏆 Bangkok's #1 Sports Platform</div>
          <h1 className="hero-title">
            Find Your <span className="gradient-text">Game.</span>
            <br />Play Your <span className="gradient-text">Way.</span>
          </h1>
          <p className="hero-subtitle">
            SportyFind connects sports enthusiasts across Bangkok — discover venues,
            join events, and build your dream team, all in one app.
          </p>
          <div className="hero-cta">
            <a
              href="https://play.google.com/store"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span>📱</span> Download on Android
            </a>
            <a href="#features" className="btn-secondary">
              Learn More ↓
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Venues</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Players</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">2K+</span>
              <span className="stat-label">Events/Month</span>
            </div>
          </div>
        </div>
        <div className="hero-phone">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="app-preview">
                <div className="app-header-bar">
                  <span>SportyFind</span>
                  <span>⚡</span>
                </div>
                <div className="app-search">🔍 Search venues near you...</div>
                <div className="app-cards">
                  {['⚽ Football Pitch — 0.3km', ' Badminton Hall — 0.8km'].map((item) => (
                    <div key={item} className="app-card-item">
                      <span>{item}</span>
                      <span className="app-card-badge">Open</span>
                    </div>
                  ))}
                </div>
                <div className="app-section-title">Upcoming Events</div>
                <div className="app-event">
                  <div className="event-dot" />
                  <div>
                    <div className="event-name">5v5 Football Match</div>
                    <div className="event-meta">Today · 18:00 · 3 slots left</div>
                  </div>
                </div>
                <div className="app-event">
                  <div className="event-dot green" />
                  <div>
                    <div className="event-name">Badminton Doubles</div>
                    <div className="event-meta">Tomorrow · 09:00 · Open</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sports Ticker */}
      <div className="sports-ticker">
        <div className="ticker-track">
          {[...sports, ...sports].map((s, i) => (
            <span key={i} className="ticker-item">{s}</span>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="features" className="features-section" ref={featuresRef}>
        <div className="section-inner">
          <div className="section-header">
            <div className="section-badge">✨ Features</div>
            <h2 className="section-title">Everything You Need to Play</h2>
            <p className="section-subtitle">
              From finding a venue to building a team, SportyFind has you covered for every step of your sports journey.
            </p>
          </div>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sports section */}
      <section id="sports" className="sports-section">
        <div className="section-inner">
          <div className="section-header">
            <div className="section-badge">🎮 Sports</div>
            <h2 className="section-title">All Your Favorite Sports</h2>
            <p className="section-subtitle">
              Whatever you love to play, SportyFind has the venues and community waiting for you.
            </p>
          </div>
          <div className="sports-grid">
            {sports.map((s) => (
              <div key={s} className="sport-pill">{s}</div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="cta-orb cta-orb-1" />
        <div className="cta-orb cta-orb-2" />
        <div className="cta-inner">
          <h2 className="cta-title">Ready to Play?</h2>
          <p className="cta-subtitle">Join thousands of sports lovers across Bangkok. Download SportyFind today — it's free.</p>
          <a
            href="https://play.google.com/store"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary btn-large"
          >
            📱 Get the App — Free
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">SportyFind</span>
          </div>
          <p className="footer-sub">
            Developed by CLARE, Faculty of Engineering, Mahidol University
          </p>
          <div className="footer-links">
            <Link to="/privacy">Privacy Policy</Link>
            <a href="mailto:pisit.jia@gmail.com">Contact</a>
            <Link to="/admin/login">Admin</Link>
          </div>
          <p className="footer-copy">© {new Date().getFullYear()} SportyFind. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
