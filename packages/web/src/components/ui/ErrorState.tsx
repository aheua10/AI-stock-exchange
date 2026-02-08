type Props = { message: string; onRetry?: () => void };

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="rounded border border-rose-700 bg-rose-900/40 p-4 text-rose-50">
      <div className="font-semibold">Something went wrong</div>
      <div className="text-sm">{message}</div>
      {onRetry ? (
        <button
          className="mt-3 rounded bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-500"
          onClick={onRetry}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

