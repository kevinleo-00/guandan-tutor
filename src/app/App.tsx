import { ErrorBoundary } from './ErrorBoundary';
import { Layout } from './Layout';
import { renderPage } from './routes';
import { useRoute } from './router';

export function App() {
  const route = useRoute();
  return (
    <ErrorBoundary>
      <Layout>{renderPage(route)}</Layout>
    </ErrorBoundary>
  );
}
