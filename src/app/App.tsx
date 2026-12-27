import { Layout } from './Layout';
import { renderPage } from './routes';
import { useRoute } from './router';

/** The current route's page inside the layout. The error boundary wraps this in main.tsx. */
export function App() {
  const route = useRoute();
  return <Layout>{renderPage(route)}</Layout>;
}
