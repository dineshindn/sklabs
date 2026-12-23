import { Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { Layout } from '@/components/layout/Layout';
import { ScrollManager } from '@/components/navigation/ScrollManager';
import { EnquiryProvider } from './providers/EnquiryProvider';
import { routes } from './router';

export function App() {
  return (
    <EnquiryProvider>
      <Layout>
        {/* Fills the viewport so the footer does not jump while a page chunk loads. */}
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Routes>
            {routes.map(({ path, Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
          </Routes>
          <ScrollManager />
        </Suspense>
      </Layout>
    </EnquiryProvider>
  );
}
