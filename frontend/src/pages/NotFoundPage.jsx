import { Link } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto text-center">
      <Card className="space-y-4 py-8">
        <p className="text-4xl font-bold text-indigo-600">404</p>
        <h1 className="text-xl font-bold text-slate-900">Page Not Found</h1>
        <p className="text-sm text-slate-600">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
