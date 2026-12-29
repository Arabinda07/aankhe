/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Switchboard } from './components/Switchboard';
import type { ModeId, OnboardingContext } from './lib/schemaTypes';
import { SiteHeader } from './components/SiteHeader';
import { BelowFold } from './components/BelowFold';
import { loadManualBuilder } from './lib/manualRoutePreload';
import { HOME_PATH, HOW_IT_WORKS_PATH, manualModePath } from './lib/routes';
import { ConnectionStatus } from './components/ConnectionStatus';
import { UpdatePrompt } from './components/UpdatePrompt';

const ManualBuilder = lazy(() =>
  loadManualBuilder().then((module) => ({
    default: module.ManualBuilder,
  }))
);

function preloadManualBuilderOnIntent() {
  void loadManualBuilder().catch(() => {
    // A speculative load may fail offline. Retry on navigation.
  });
}

const PrivacyPage = lazy(() =>
  import("./components/InfoPages").then((module) => ({
    default: module.PrivacyPage,
  }))
);

const HowItWorksPage = lazy(() =>
  import("./components/InfoPages").then((module) => ({
    default: module.HowItWorksPage,
  }))
);

const SiteFooter = lazy(() =>
  import("./components/SiteFooter").then((module) => ({
    default: module.SiteFooter,
  }))
);

function useAppVisualReadySignal() {
  useEffect(() => {
    if (document.documentElement.dataset.appVisualReady === "true") return;

    let firstFrame = 0;
    let secondFrame = 0;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        document.documentElement.dataset.appVisualReady = "true";
        window.dispatchEvent(new CustomEvent("parichay:app-ready"));
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, []);
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  useAppVisualReadySignal();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    if (location.hash !== "#onboarding") return;

    preloadManualBuilderOnIntent();
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("onboarding")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  const handleStart = (mode: ModeId, onboarding?: OnboardingContext) => {
    preloadManualBuilderOnIntent();
    navigate(manualModePath(mode), {
      state: {
        mode,
        onboarding,
      },
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans selection:bg-parichay-accent-soft selection:text-parichay-text">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:border-parichay-border focus:bg-parichay-surface focus:px-4 focus:py-3 focus:text-parichay-text focus:shadow-sm focus:outline-none focus:ring-2 focus:ring-parichay-focus"
      >
        Skip to content
      </a>
      <SiteHeader />
      <ConnectionStatus />
      <UpdatePrompt />
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col items-center w-full">
        <div className="w-full">
          <Routes>
            <Route
              path="/"
              element={
                <div className="bg-parichay-bg">
                  <Switchboard
                    onStart={handleStart}
                    onLearnMore={() => navigate(HOW_IT_WORKS_PATH)}
                    onManualIntentPreload={preloadManualBuilderOnIntent}
                  />
                </div>
              }
            />
            <Route
              path="/privacy"
              element={
                <Suspense fallback={<RouteFallback label="Preparing your page" />}>
                  <PrivacyPage />
                </Suspense>
              }
            />
            <Route
              path="/how-it-works"
              element={
                <Suspense fallback={<RouteFallback label="Preparing your page" />}>
                  <HowItWorksPage />
                </Suspense>
              }
            />
            <Route
              path="/manual/:mode"
              element={
                <Suspense fallback={<RouteFallback label="Preparing your intro" />}>
                  <ManualBuilder
                    onBack={() => navigate("/")}
                  />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to={HOME_PATH} replace />} />
          </Routes>
        </div>
      </main>
      <BelowFold eager={location.pathname !== HOME_PATH}>
        <SiteFooter />
      </BelowFold>
    </div>
  );
}

function RouteFallback({ label }: { label: string }) {
  return (
    <div className="min-h-[calc(100dvh-8rem)] bg-parichay-bg px-6 py-16 text-center">
      <p className="type-caption text-parichay-muted">{label}</p>
    </div>
  );
}

const router = createBrowserRouter([{ path: "*", element: <ErrorBoundary><AppContent /></ErrorBoundary> }]);

export default function App() {
  return (
    <RouterProvider router={router} />
  );
}
