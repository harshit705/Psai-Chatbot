import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, MessageSquare, ShieldCheck, Lock, Zap, Bell, Check, Calendar,
  ChevronRight, Play, ArrowUpRight, Cpu, Layers, ChevronDown
} from 'lucide-react';
import './LandingPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.09, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};

const features = [
  {
    num: '01',
    icon: MessageSquare,
    title: 'Multi-Model Gateway',
    desc: 'Switch seamlessly between GPT-4o, Claude 3.5 Sonnet, and Gemini models in one workspace.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Real-Time Streaming',
    desc: 'Watch answers stream token-by-token with rich Markdown and syntax-highlighted code blocks.',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Resilient Auto-Fallback',
    desc: 'Built-in circuit breakers and smart retries automatically route around provider outages.',
  },
  {
    num: '04',
    icon: Calendar,
    title: 'Multi-Session History',
    desc: 'Organize projects into separate chat sessions with instant message search and persistence.',
  },
  {
    num: '05',
    icon: Bell,
    title: 'Voice Input & Audio',
    desc: 'Hands-free prompting with speech recognition and built-in text-to-speech playback.',
  },
  {
    num: '06',
    icon: Lock,
    title: 'Secure & Exportable',
    desc: 'Protected by JWT auth and OTP recovery, with one-click JSON and TXT chat export.',
  },
];

const pricingPlans = [
  {
    name: 'Free',
    price: '₹0',
    period: '/ month',
    features: ['50 messages / day', '1 chat session', 'Basic AI model', 'Chat history (7 days)'],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Starter',
    price: '₹299',
    period: '/ month',
    features: ['500 messages / day', '5 chat sessions', 'Advanced AI model', 'Chat history (30 days)', 'Priority support'],
    cta: 'Start Free Trial',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Pro',
    price: '₹999',
    period: '/ month',
    features: ['Unlimited messages', 'Unlimited sessions', 'GPT-4 class model', 'Unlimited history', '24/7 priority support', 'API access'],
    cta: 'Go Pro',
    highlight: false,
  },
];

const faqs = [
  { q: 'Is there a free plan?', a: 'Yes! Our Free plan gives you 50 messages per day at no cost.' },
  { q: 'Can I upgrade anytime?', a: 'Absolutely. You can upgrade or downgrade your plan at any time from your profile settings.' },
  { q: 'Is my data safe?', a: 'Yes. All conversations are encrypted and stored securely with JWT-based authentication.' },
  { q: 'Which AI model does PSAI use?', a: 'PSAI routes across state-of-the-art LLMs including GPT-4o, Claude 3.5 Sonnet, and Gemini-class models with automatic fallback.' },
];

const LandingPage = ({ onLoginClick, onSignupClick }) => {
  const [openFaq, setOpenFaq] = useState(0);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="home" className="landing-page">
      {/* Subtle architectural dot matrix & soft emerald aura */}
      <div className="landing-page-grid-overlay" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* ── FLOATING PILL NAVBAR ── */}
      <header className="landing-nav">
        <div className="logo-container" onClick={() => scrollToSection('home')} style={{ cursor: 'pointer' }}>
          <div className="logo-title">
            PSAI<span className="logo-dot">.</span>
          </div>
          <span className="nav-live-pill">
            <span className="ticker-pulse" />
            <span>LIVE</span>
          </span>
        </div>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="nav-actions">
          <button className="landing-btn ghost" onClick={onLoginClick}>Login</button>
          <button className="landing-btn primary" onClick={onSignupClick}>
            Request Access <ArrowUpRight size={14} />
          </button>
        </div>
      </header>

      {/* ── EDITORIAL HERO ── */}
      <section className="hero">
        <motion.div
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
        >
          <div className="hero-badge">
            <Sparkles size={12} className="badge-sparkle-icon" />
            <span>MULTI-MODEL AI WORKSPACE</span>
          </div>

          <h1 className="hero-title">
            Your AI Workspace <br />
            <span className="serif-italic">for thinking, coding</span>{' '}
            <span className="gradient-text">&amp; building</span>
          </h1>

          <p className="hero-subtitle">
            Chat, write code, debug, and brainstorm across GPT-4o, Claude 3.5 Sonnet, and Gemini models — all in one fast, unified workspace.
          </p>

          <div className="hero-cta">
            <button className="landing-btn primary large" onClick={onSignupClick}>
              Start Chatting Free <ChevronRight size={16} />
            </button>
            <button className="landing-btn ghost large" onClick={() => scrollToSection('about')}>
              <Play size={13} style={{ fill: 'currentColor' }} /> See How It Works
            </button>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">100K+</span>
              <span className="stat-label">Questions Answered</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">2.3s</span>
              <span className="stat-label">Average Response</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">98.6%</span>
              <span className="stat-label">Answer Accuracy</span>
            </div>
          </div>
        </motion.div>

        {/* ── DEPTH-LAYERED WORKSPACE PREVIEW ── */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="chatbot-mockup-wrapper">
            <div className="chatbot-mockup">
              {/* Sidebar */}
              <div className="mockup-sidebar">
                <div className="mockup-logo">
                  <Sparkles size={13} className="mockup-logo-icon" />
                  <span>PSAI Workspace</span>
                </div>
                <div className="mockup-nav">
                  <div className="mockup-nav-item active">New Chat</div>
                  <div className="mockup-nav-item">Code Studio</div>
                  <div className="mockup-nav-item">History</div>
                  <div className="mockup-nav-item">Saved Prompts</div>
                  <div className="mockup-nav-item">Models</div>
                  <div className="mockup-nav-item">Settings</div>
                </div>
                <div className="mockup-usage">
                  <div className="mockup-usage-title">Active Model</div>
                  <div className="mockup-usage-val">GPT-4o · Live</div>
                  <div className="mockup-usage-bar">
                    <div className="mockup-usage-progress" />
                  </div>
                </div>
              </div>

              {/* Chat Area */}
              <div className="mockup-chat">
                <div className="mockup-header">
                  <span className="mockup-header-title">API Architecture · Session #04</span>
                  <div className="mockup-header-actions">
                    <button className="mockup-header-btn">New Chat +</button>
                    <div className="mockup-avatar">HA</div>
                  </div>
                </div>

                <div className="mockup-messages">
                  <div className="mockup-msg user">
                    <div>How should I design a resilient multi-provider AI gateway in Node.js?</div>
                    <div className="mockup-msg-meta">10:32 AM</div>
                  </div>

                  <div className="mockup-msg bot">
                    <Sparkles size={12} className="mockup-bot-icon" />
                    <div>Use a layered gateway pattern for high availability:</div>

                    <div className="mockup-card">
                      <div className="mockup-card-head">
                        <span className="mockup-card-title">Gateway Architecture</span>
                        <span className="mockup-match">SSE Streamed</span>
                      </div>
                      <div className="mockup-list">
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" />
                          <span>Per-provider circuit breakers (5-failure threshold)</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" />
                          <span>Exponential-backoff retries on 429 &amp; 5xx errors</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" />
                          <span>Automatic fallback model routing across LLMs</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" />
                          <span>Token-by-token SSE streaming &amp; prompt caching</span>
                        </div>
                      </div>
                    </div>

                    <div className="mockup-msg-actions">
                      <span className="mockup-action-link">Copy</span>
                      <span>·</span>
                      <span className="mockup-action-link">Export</span>
                      <span>·</span>
                      <span className="mockup-action-link">Share</span>
                    </div>
                  </div>
                </div>

                <div className="mockup-chips">
                  <div className="mockup-chip">Explain Code</div>
                  <div className="mockup-chip">Write Tests</div>
                  <div className="mockup-chip">Summarize</div>
                </div>

                <div className="mockup-composer">
                  <div className="mockup-input-box">Ask anything — code, write, brainstorm...</div>
                  <button className="mockup-send-btn" aria-label="Send">
                    <Zap size={11} />
                  </button>
                </div>
              </div>
            </div>

            {/* Floating Telemetry Pill for Dimensional Depth */}
            <div className="floating-telemetry-pill">
              <span className="ticker-pulse" />
              <span>Streamed via SSE · Auto-Fallback Active</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── TRUSTED BY / SECURE BADGES ── */}
      <section className="trusted">
        <p className="trusted-label">Enterprise-Grade Trust &amp; Reliability</p>
        <div className="trusted-logos">
          {['99.99% Uptime', 'Multi-LLM Fallback', 'End-to-End Encrypted', 'SSE Streaming', 'JWT + OTP Auth', 'Enterprise Ready'].map((t) => (
            <span key={t} className="trusted-tag">{t}</span>
          ))}
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="about-section">
        <div className="about-grid">
          <motion.div
            className="about-content"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-eyebrow">ABOUT PSAI</span>
            <h2>
              One workspace, <span className="serif-italic">every leading AI model</span>
            </h2>
            <p className="about-lead">
              Most AI tools lock you into a single model or provider. PSAI unifies GPT-4o, Claude 3.5 Sonnet, and Gemini-class models behind a resilient gateway — giving developers, writers, students, and teams speed without downtime.
            </p>
            <div className="about-highlights">
              <div className="about-highlight-item">
                <Cpu size={18} className="about-icon" />
                <div>
                  <h4>Zero Vendor Lock-In</h4>
                  <p>Switch models mid-workflow with automatic circuit-breaker fallback.</p>
                </div>
              </div>
              <div className="about-highlight-item">
                <Layers size={18} className="about-icon" />
                <div>
                  <h4>Built for Daily Productivity</h4>
                  <p>Multi-session memory, voice input, Markdown code blocks, and instant export.</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="about-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={1}
          >
            <div className="about-card-header">
              <span className="about-card-title">Supported Providers &amp; Stack</span>
              <span className="mockup-match">4 Providers Live</span>
            </div>
            <div className="about-models-list">
              {[
                { name: 'OpenAI · GPT-4o', tag: 'Reasoning & Multimodal' },
                { name: 'Anthropic · Claude 3.5 Sonnet', tag: 'Coding & Writing' },
                { name: 'Google · Gemini & Gemma 3', tag: '1M Context & Speed' },
                { name: 'OpenRouter · GPT-3.5 Turbo', tag: 'Fallback Routing' },
              ].map((m) => (
                <div key={m.name} className="about-model-row">
                  <span className="about-model-name">{m.name}</span>
                  <span className="about-model-tag">{m.tag}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── BENTO FEATURES ── */}
      <section id="features" className="features-section">
        <div className="section-header">
          <span className="section-eyebrow">CAPABILITIES</span>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            Everything you need to <span className="serif-italic">build faster</span>
          </motion.h2>
          <p className="section-subtitle">Built for developers, creators, and teams who want speed, reliability, and control.</p>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.25}
            >
              <div className="feature-card-top">
                <div className="feature-icon-wrapper">
                  <f.icon className="feature-icon" size={18} />
                </div>
                <span className="feature-num">{f.num}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="pricing-section">
        <div className="section-header">
          <span className="section-eyebrow">PRICING</span>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            Transparent, <span className="serif-italic">predictable</span> plans
          </motion.h2>
          <p className="section-subtitle">Start free, upgrade seamlessly as your team scales.</p>
        </div>

        <div className="pricing-cards">
          {pricingPlans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`pricing-card ${plan.highlight ? 'highlighted' : ''}`}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.3}
            >
              {plan.badge && <div className="plan-badge">{plan.badge}</div>}
              <h3 className="plan-name">{plan.name}</h3>
              <div className="plan-price">
                <span className="price-amount">{plan.price}</span>
                <span className="price-period">{plan.period}</span>
              </div>
              <ul className="plan-features">
                {plan.features.map((feat) => (
                  <li key={feat}><span className="check">✓</span> {feat}</li>
                ))}
              </ul>
              <button
                className={`landing-btn ${plan.highlight ? 'emerald' : 'ghost'} full-width`}
                onClick={onSignupClick}
              >
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="faq-section">
        <div className="section-header">
          <span className="section-eyebrow">FAQ</span>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            Common <span className="serif-italic">questions</span>
          </motion.h2>
          <p className="section-subtitle">Clear answers on security, models, and plans.</p>
        </div>

        <div className="faq-list">
          {faqs.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <motion.div
                key={item.q}
                className={`faq-item ${isOpen ? 'open' : ''}`}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i * 0.25}
                onClick={() => setOpenFaq(isOpen ? -1 : i)}
              >
                <div className="faq-question-row">
                  <h4>{item.q}</h4>
                  <ChevronDown size={18} className={`faq-chevron ${isOpen ? 'rotated' : ''}`} />
                </div>
                {isOpen && <p>{item.a}</p>}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">PSAI<span className="logo-dot">.</span></div>
            <p>© {new Date().getFullYear()} PSAI Chatbot. All rights reserved.</p>
          </div>
          <div className="footer-links">
            <a className="footer-link" href="#home">Home</a>
            <span>·</span>
            <a className="footer-link" href="#about">About</a>
            <span>·</span>
            <a className="footer-link" href="#features">Features</a>
            <span>·</span>
            <a className="footer-link" href="#pricing">Pricing</a>
            <span>·</span>
            <button className="footer-link" onClick={onLoginClick}>Login</button>
            <span>·</span>
            <button className="footer-link" onClick={onSignupClick}>Request Access</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
