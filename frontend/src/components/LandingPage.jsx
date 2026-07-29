import React from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, MessageSquare, ShieldCheck, Lock, Zap, Clock, Shield, Bell, Check, Calendar, 
  HelpCircle, ChevronRight, Play, Globe 
} from 'lucide-react';
import './LandingPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.65, ease: 'easeOut' },
  }),
};

const features = [
  {
    icon: MessageSquare,
    title: 'Smart Answers',
    desc: 'Get instant, accurate answers from thousands of tender documents.',
  },
  {
    icon: Sparkles,
    title: 'Document Insights',
    desc: 'Summarize NITs, extract key clauses, and understand eligibility easily.',
  },
  {
    icon: ShieldCheck,
    title: 'Eligibility Checker',
    desc: 'Check eligibility criteria, experience, and financial requirements in seconds.',
  },
  {
    icon: Calendar,
    title: 'Bid Calendar',
    desc: 'Never miss a deadline. Track closing dates and important events.',
  },
  {
    icon: Bell,
    title: 'Corrigendum Alerts',
    desc: 'Get instant alerts for corrigendum, addendum, and updates.',
  },
  {
    icon: Lock,
    title: 'Secure & Private',
    desc: 'Your queries and data are encrypted and never shared.',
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
  { q: 'Which AI model does PSAI use?', a: 'PSAI uses advanced LLM backends to access state-of-the-art models including GPT-4 and Gemini-class models.' },
];

const LandingPage = ({ onLoginClick, onSignupClick }) => {
  return (
    <div className="landing-page">
      {/* Grid overlay */}
      <div className="landing-page-grid-overlay" />

      {/* Gradient orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ── TOP LIVE TICKER ── */}
      <div className="top-ticker">
        <div className="ticker-pulse-container">
          <span className="ticker-pulse" />
          <span>LIVE</span>
        </div>
        <span className="ticker-divider">|</span>
        <span>100K+ Questions Answered</span>
        <span className="ticker-divider">|</span>
        <span>2.3 sec Average Response</span>
        <span className="ticker-divider">|</span>
        <span>98.6% Accuracy</span>
        <span className="ticker-divider">|</span>
        <span>99.99% Uptime</span>
        <span className="ticker-divider">|</span>
        <span>Enterprise Ready</span>
      </div>

      {/* ── NAVBAR ── */}
      <header className="landing-nav">
        <div className="logo-container">
          <div className="logo-title" style={{ fontSize: '24px', fontWeight: '800', color: '#fff', letterSpacing: '-0.02em' }}>
            PSAI<span style={{ color: '#F59E0B' }}>.</span>
          </div>
          <div className="logo-subtitle" style={{ fontSize: '10px', fontWeight: '600', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            AI Assistant
          </div>
        </div>
        <nav className="nav-links">
          <a href="#features">Platform</a>
          <a href="#pricing">AI Assistant</a>
          <a href="#solutions">Solutions</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">Documentation</a>
        </nav>
        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="landing-btn ghost" onClick={onLoginClick}>Login</button>
          <button className="landing-btn primary" onClick={onSignupClick}>Request Access</button>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="hero">
        {/* Glowing Network Nodes Background */}
        <motion.div
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
        >
          {/* Glowing Network Nodes Background */}
          <div className="hero-network-bg">
            <svg className="network-svg" viewBox="0 0 800 700" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(245, 158, 11, 0.25)" />
                  <stop offset="50%" stopColor="rgba(251, 191, 36, 0.05)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.25)" />
                </linearGradient>
              </defs>

              {/* Orbit Lines */}
              <circle cx="400" cy="350" r="120" stroke="rgba(245,158,11,0.06)" strokeWidth="1" />
              <circle cx="400" cy="350" r="240" stroke="rgba(245,158,11,0.04)" strokeWidth="1" strokeDasharray="6 6" />
              <circle cx="400" cy="350" r="320" stroke="rgba(245,158,11,0.03)" strokeWidth="1" />

              {/* Connections (Edges) */}
              <line x1="400" y1="350" x2="250" y2="200" stroke="url(#edgeGrad)" strokeWidth="1.2" />
              <line x1="400" y1="350" x2="550" y2="200" stroke="url(#edgeGrad)" strokeWidth="1.2" />
              <line x1="400" y1="350" x2="180" y2="450" stroke="url(#edgeGrad)" strokeWidth="1.2" />
              <line x1="400" y1="350" x2="620" y2="450" stroke="url(#edgeGrad)" strokeWidth="1.2" />
              <line x1="400" y1="350" x2="320" y2="180" stroke="url(#edgeGrad)" strokeWidth="1.2" />
              <line x1="400" y1="350" x2="480" y2="520" stroke="url(#edgeGrad)" strokeWidth="1.2" />

              <line x1="250" y1="200" x2="320" y2="180" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="250" y1="200" x2="120" y2="280" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="250" y1="200" x2="550" y2="200" stroke="url(#edgeGrad)" strokeWidth="0.8" strokeDasharray="3 3" />

              <line x1="550" y1="200" x2="320" y2="180" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="550" y1="200" x2="680" y2="280" stroke="url(#edgeGrad)" strokeWidth="1" />

              <line x1="180" y1="450" x2="120" y2="280" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="180" y1="450" x2="480" y2="520" stroke="url(#edgeGrad)" strokeWidth="1" />

              <line x1="620" y1="450" x2="680" y2="280" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="620" y1="450" x2="480" y2="520" stroke="url(#edgeGrad)" strokeWidth="1" />

              <line x1="120" y1="280" x2="180" y2="450" stroke="url(#edgeGrad)" strokeWidth="1" />
              <line x1="680" y1="280" x2="620" y2="450" stroke="url(#edgeGrad)" strokeWidth="1" />

              {/* Glowing Node Backgrounds */}
              <circle cx="400" cy="350" r="30" fill="url(#nodeGlow)" />
              <circle cx="250" cy="200" r="20" fill="url(#nodeGlow)" />
              <circle cx="550" cy="200" r="20" fill="url(#nodeGlow)" />
              <circle cx="180" cy="450" r="25" fill="url(#nodeGlow)" />
              <circle cx="620" cy="450" r="25" fill="url(#nodeGlow)" />
              <circle cx="320" cy="180" r="18" fill="url(#nodeGlow)" />
              <circle cx="480" cy="520" r="18" fill="url(#nodeGlow)" />

              {/* Glowing Core Nodes */}
              <circle cx="400" cy="350" r="7" fill="#F59E0B" filter="drop-shadow(0 0 10px #F59E0B)" />
              <circle cx="250" cy="200" r="5" fill="#FBBF24" filter="drop-shadow(0 0 6px #FBBF24)" />
              <circle cx="550" cy="200" r="5" fill="#FBBF24" filter="drop-shadow(0 0 6px #FBBF24)" />
              <circle cx="180" cy="450" r="6" fill="#D97706" filter="drop-shadow(0 0 8px #D97706)" />
              <circle cx="620" cy="450" r="6" fill="#D97706" filter="drop-shadow(0 0 8px #D97706)" />
              <circle cx="320" cy="180" r="4" fill="#F59E0B" filter="drop-shadow(0 0 5px #F59E0B)" />
              <circle cx="480" cy="520" r="4" fill="#F59E0B" filter="drop-shadow(0 0 5px #F59E0B)" />
              <circle cx="120" cy="280" r="4.5" fill="#FBBF24" filter="drop-shadow(0 0 6px #FBBF24)" />
              <circle cx="680" cy="280" r="4.5" fill="#FBBF24" filter="drop-shadow(0 0 6px #FBBF24)" />
            </svg>
          </div>

          <div className="hero-badge">
            <Sparkles size={12} style={{ marginRight: '6px' }} className="badge-sparkle-icon" /> PSAI AI ASSISTANT 
          </div>
          <h1 className="hero-title">
            PSAI AI Assistant<br />
            <span className="gradient-text">for Government Procurement</span>
          </h1>
          <p className="hero-subtitle">
            Ask anything about tenders, get instant answers, summaries, eligibility checks, and document insights — powered by AI.
          </p>
          <div className="hero-cta">
            <button className="landing-btn primary large" onClick={onSignupClick}>
              Start Chatting Free <ChevronRight size={16} style={{ marginLeft: '4px' }} />
            </button>
            <button className="landing-btn ghost large" onClick={onLoginClick}>
              <Play size={14} style={{ marginRight: '6px', fill: 'currentColor' }} /> See How It Works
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

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
        >
          <div className="chatbot-mockup-wrapper">
            <div className="chatbot-mockup">
              {/* Sidebar */}
              <div className="mockup-sidebar">
                <div className="mockup-logo">
                  <Sparkles size={14} className="mockup-logo-icon" style={{ color: '#F59E0B' }} />
                  <span>PSAI AI Assistant</span>
                </div>
                <div className="mockup-nav">
                  <div className="mockup-nav-item active">Dashboard</div>
                  <div className="mockup-nav-item">New Chat</div>
                  <div className="mockup-nav-item">History</div>
                  <div className="mockup-nav-item">Saved Prompts</div>
                  <div className="mockup-nav-item">Documents</div>
                  <div className="mockup-nav-item">Knowledge Base</div>
                  <div className="mockup-nav-item">Analytics</div>
                  <div className="mockup-nav-item">Settings</div>
                </div>
                <div className="mockup-usage">
                  <div className="mockup-usage-title">AI Usage This Month</div>
                  <div className="mockup-usage-val">238 / ∞</div>
                  <div className="mockup-usage-bar">
                    <div className="mockup-usage-progress" />
                  </div>
                </div>
              </div>

              {/* Chat Area */}
              <div className="mockup-chat">
                <div className="mockup-header">
                  <span className="mockup-header-title">Chat Session</span>
                  <div className="mockup-header-actions">
                    <button className="mockup-header-btn">New Chat +</button>
                    <div className="mockup-avatar">RK</div>
                  </div>
                </div>
                
                <div className="mockup-messages">
                  {/* User message */}
                  <div className="mockup-msg user">
                    <div>What are the key eligibility criteria for PWD road tenders in Maharashtra?</div>
                    <div className="mockup-msg-meta">10:32 AM</div>
                  </div>
                  
                  {/* Bot message */}
                  <div className="mockup-msg bot">
                    <Sparkles size={12} className="mockup-bot-icon" style={{ color: '#F59E0B' }} />
                    <div>Here are the key eligibility criteria for PWD road tenders in Maharashtra:</div>
                    
                    <div className="mockup-card">
                      <div className="mockup-card-title">Eligibility Summary</div>
                      <div className="mockup-list">
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" style={{ color: '#F59E0B' }} />
                          <span>Valid registration with appropriate class and category</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" style={{ color: '#F59E0B' }} />
                          <span>Minimum average annual turnover as per NIT</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" style={{ color: '#F59E0B' }} />
                          <span>Experience in similar works as mentioned in tender</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" style={{ color: '#F59E0B' }} />
                          <span>Financial solvency certificate / balance sheet requirement</span>
                        </div>
                        <div className="mockup-list-item">
                          <Check size={10} className="mockup-check-icon" style={{ color: '#F59E0B' }} />
                          <span>EMD submission and applicable documents</span>
                        </div>
                      </div>
                      <div className="mockup-match">Estimated Match: 92%</div>
                    </div>
                    
                    <div className="mockup-msg-actions">
                      <span className="mockup-action-link">Copy</span>
                      <span>·</span>
                      <span className="mockup-action-link">Save</span>
                      <span>·</span>
                      <span className="mockup-action-link">Share</span>
                    </div>
                  </div>
                </div>

                {/* Suggestion Chips */}
                <div className="mockup-chips">
                  <div className="mockup-chip">Extract Requirements</div>
                  <div className="mockup-chip">Generate Checklist</div>
                  <div className="mockup-chip">Financial Analysis</div>
                  <div className="mockup-chip">Risk Analysis</div>
                </div>

                {/* Input composer */}
                <div className="mockup-composer">
                  <div className="mockup-input-box">Ask anything about tenders...</div>
                  <button className="mockup-send-btn">
                    <Zap size={10} />
                  </button>
                </div>
              </div>
            </div>
            <div className="hero-img-glow" />
          </div>
        </motion.div>
      </section>

      {/* ── TRUSTED BY / SECURE BADGES ── */}
      <section className="trusted">
        <p className="trusted-label">Enterprise-Grade Trust & Security</p>
        <div className="trusted-logos">
          {['LIVE Status', 'Verified Core', 'End-to-End Encrypted', 'API Online', 'Secure Storage', 'Enterprise Ready', '99.99% Uptime'].map((t) => (
            <span key={t} className="trusted-tag">{t}</span>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="features-section">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          Everything you need
        </motion.h2>
        <p className="section-subtitle">Powerful features built for modern AI conversations</p>
        <div className="features-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.3}
              whileHover={{ scale: 1.03, y: -4, transition: { duration: 0.2 } }}
            >
              <div className="feature-icon-wrapper">
                <f.icon className="feature-icon" size={20} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="pricing-section">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          Simple Pricing
        </motion.h2>
        <p className="section-subtitle">Start free, scale as you grow</p>
        <div className="pricing-cards">
          {pricingPlans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`pricing-card ${plan.highlight ? 'highlighted' : ''}`}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.4}
              whileHover={{ scale: plan.highlight ? 1.05 : 1.02, transition: { duration: 0.2 } }}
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
                className={`landing-btn ${plan.highlight ? 'primary' : 'ghost'} full-width`}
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
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          Frequently Asked Questions
        </motion.h2>
        <p className="section-subtitle">Get answers to common queries</p>
        <div className="faq-list">
          {faqs.map((item, i) => (
            <motion.div
              key={item.q}
              className="faq-item"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.3}
            >
              <h4>{item.q}</h4>
              <p>{item.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <div className="footer-logo">PSAI<span style={{ color: '#F59E0B' }}>.</span></div>
        <p>© {new Date().getFullYear()} PSAI Chatbot. All rights reserved.</p>
        <div className="footer-links">
          <button className="footer-link" onClick={onLoginClick}>Login</button>
          <span>·</span>
          <button className="footer-link" onClick={onSignupClick}>Request Access</button>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
