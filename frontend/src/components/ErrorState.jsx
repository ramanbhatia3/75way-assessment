import Button from './Button';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div
      role="alert"
      className="bg-rose-50 border border-rose-200 rounded-xl p-5 text-center space-y-3"
    >
      <p className="text-sm font-medium text-rose-800">{message}</p>
      {onRetry && (
        <Button variant="danger" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
