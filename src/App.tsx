import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { BookOpen, ArrowLeft } from 'lucide-react';
import { usePlatform } from './context/PlatformContext';
import { PortfolioProject } from './types';
import { registerLenis, smoothScrollTo } from './lib/smoothScroll';

// Calm Welcome Opening Animation
import { JournalOpeningAnimation } from './components/journal/JournalOpeningAnimation';

// Layout & Global Components
import { RobloxNavbar } from './components/layout/RobloxNavbar';
import { RobloxFooter } from './components/layout/RobloxFooter';
import { ToastContainer } from './components/ui/ToastContainer';
import { PageTransition } from './components/layout/PageTransition';
import { QuickReachPill } from './components/ui/QuickReachPill';
import { MultiLayerParallaxBackdrop } from './components/journal/MultiLayerParallaxBackdrop';

// Dedicated Pages (Code-Split)
const HomePage = React.lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ServicesPage = React.lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const PortfolioPage = React.lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const PricingPage = React.lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const ProcessPage = React.lazy(() => import('./pages/ProcessPage').then((m) => ({ default: m.ProcessPage })));
const AboutPage = React.lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = React.lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));

// Modals
import { ProjectDetailsModal } from './components/modals/ProjectDetailsModal';
import { ProjectInquiryModal } from './components/modals/ProjectInquiryModal';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Webwright Studio | Handcrafted Websites, Online Stores & Digital Craft',
  '/services': 'Services & Craft | Webwright Studio',
  '/portfolio': 'The Open Work Book | Webwright Studio',
  '/pricing': 'Fixed INR Pricing & Estimator | Webwright Studio',
  '/process': 'Our 6-Step Workshop Process | Webwright Studio',
  '/about': 'About the Workshop | Webwright Studio',
  '/contact': 'Contact & Postcard | Webwright Studio',
};

const NotFoundView: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => (
  <div className="py-24 px-4 flex items-center justify-center">
    <div className="max-w-md w-full journal-sheet rounded-2xl p-8 text-center space-y-4">
      <div className="w-11 h-11 mx-auto rounded-full bg-[#F4E5DC] border border-[#A64B2A]/30 flex items-center justify-center">
        <BookOpen className="w-5 h-5 text-[#A64B2A]" />
      </div>
      <span className="font-mono text-xs uppercase tracking-widest text-[#8A7B6D] block">
        Page Not Found • 404
      </span>
      <h1 className="font-serif text-3xl font-bold text-[#2B231D]">
        This page isn&apos;t in our journal.
      </h1>
      <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
        The link you followed may have moved. Let&apos;s take you back to the front cover.
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={onGoHome}
          className="btn-workshop-primary px-6 py-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Home</span>
        </button>
      </div>
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const { projects } = usePlatform();
  const navigate = useNavigate();
  const location = useLocation();

  // Dynamic SEO document title & instant clean scroll-top per route
  useEffect(() => {
    document.title =
      ROUTE_TITLES[location.pathname] ||
      'Webwright Studio | Handcrafted Websites & Digital Craft';
    smoothScrollTo(0, { immediate: true });
  }, [location.pathname]);

  // Silky-smooth 60/120fps mouse-wheel momentum scrolling (keeps native touch inertia on phones)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });
    registerLenis(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  // Welcome Intro — plays once per browser session (or when replayed)
  const [showOpeningBook, setShowOpeningBook] = useState<boolean>(
    () => !sessionStorage.getItem('journal_intro_seen')
  );

  const handleFinishOpening = () => {
    sessionStorage.setItem('journal_intro_seen', 'true');
    setShowOpeningBook(false);
  };

  const handleReplayOpening = () => {
    setShowOpeningBook(true);
  };

  // Modals state
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [selectedPlanForInquiry, setSelectedPlanForInquiry] = useState<string>('');

  const handleOpenProjectDetails = (project: PortfolioProject) => {
    setSelectedProject(project);
    setIsDetailsModalOpen(true);
  };

  const handleOpenInquiry = (plan?: string) => {
    if (plan) {
      setSelectedPlanForInquiry(plan);
    }
    setIsInquiryModalOpen(true);
  };

  const handleNavigateFooter = (tab: string) => {
    const routeMap: Record<string, string> = {
      home: '/',
      services: '/services',
      portfolio: '/portfolio',
      process: '/process',
      pricing: '/pricing',
      about: '/about',
      contact: '/contact',
    };
    navigate(routeMap[tab] || '/');
    smoothScrollTo(0);
  };

  return (
    <div className="relative min-h-screen bg-[#F6F1E7] text-[#2B231D] selection:bg-[#A64B2A] selection:text-[#FBF8F1] font-sans flex flex-col">
      {/* Keyboard Accessibility Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[150] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#A64B2A] focus:text-[#FBF8F1] focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Calm Welcome Opening Animation */}
      {showOpeningBook && <JournalOpeningAnimation onFinish={handleFinishOpening} />}

      {/* Global 3-Plane Ambient Multi-Layer Parallax Backdrop */}
      <MultiLayerParallaxBackdrop />

      {/* Reading Progress Ribbon & Quick-Reach Pill */}
      <QuickReachPill />

      {/* Global Notifications */}
      <ToastContainer />

      {/* Liquid-Spring Dynamic Island Navbar */}
      <RobloxNavbar onOpenInquiryModal={() => handleOpenInquiry()} />

      {/* Main Content */}
      <main id="main-content" className="relative z-10 flex-1 pt-18 sm:pt-20">
        <React.Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center font-editorial italic text-[#8A7B6D]">
              Opening page…
            </div>
          }
        >
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition type="home-spring">
                    <HomePage
                      projects={projects}
                      onViewProject={handleOpenProjectDetails}
                      onOpenInquiry={handleOpenInquiry}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/services"
                element={
                  <PageTransition type="services-slide-up">
                    <ServicesPage onOpenInquiry={handleOpenInquiry} />
                  </PageTransition>
                }
              />
              <Route
                path="/portfolio"
                element={
                  <PageTransition type="portfolio-mask">
                    <PortfolioPage
                      projects={projects}
                      onViewProject={handleOpenProjectDetails}
                      onRequestQuote={(plan) => handleOpenInquiry(plan)}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/pricing"
                element={
                  <PageTransition type="pricing-pop">
                    <PricingPage
                      onSelectPlan={(planName, price) => {
                        handleOpenInquiry(`${planName} (${price})`);
                      }}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/process"
                element={
                  <PageTransition type="process-slide-left">
                    <ProcessPage onRequestQuote={() => handleOpenInquiry()} />
                  </PageTransition>
                }
              />
              <Route
                path="/about"
                element={
                  <PageTransition type="about-blur">
                    <AboutPage
                      onStartProject={() => handleOpenInquiry()}
                      onExploreWork={() => navigate('/portfolio')}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/contact"
                element={
                  <PageTransition type="contact-radial">
                    <ContactPage onOpenInquiryModal={() => handleOpenInquiry()} />
                  </PageTransition>
                }
              />
              <Route
                path="*"
                element={
                  <PageTransition>
                    <NotFoundView
                      onGoHome={() => {
                        navigate('/');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  </PageTransition>
                }
              />
            </Routes>
          </AnimatePresence>
        </React.Suspense>
      </main>

      {/* Studio Colophon Footer */}
      <RobloxFooter onNavigate={handleNavigateFooter} onReplayIntro={handleReplayOpening} />

      {/* Case Study Details Modal */}
      <ProjectDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        project={selectedProject}
        onRequestSimilar={(title) => {
          handleOpenInquiry(`Similar to: ${title}`);
        }}
      />

      {/* Project Letter Inquiry Modal */}
      <ProjectInquiryModal
        isOpen={isInquiryModalOpen}
        onClose={() => {
          setIsInquiryModalOpen(false);
          setSelectedPlanForInquiry('');
        }}
        initialPlan={selectedPlanForInquiry}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
