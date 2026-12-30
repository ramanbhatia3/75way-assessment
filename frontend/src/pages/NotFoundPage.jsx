import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import Card from '../components/Card';
import Button from '../components/Button';

export default function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="max-w-md mx-auto text-center"
    >
      <Card className="space-y-4 py-8">
        <p className="text-4xl font-bold text-forest">404</p>
        <h1 className="text-xl font-bold text-ink">Page Not Found</h1>
        <p className="text-sm text-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  );
}
