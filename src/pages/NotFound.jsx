import { Compass } from 'lucide-react';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { usePageTitle } from '../hooks/useDocumentMeta';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="container-x py-24">
      <EmptyState
        icon={Compass}
        title="Page not found"
        message="The page you are looking for does not exist or has been moved."
        action={<Button to="/">Back to home</Button>}
      />
    </div>
  );
}
