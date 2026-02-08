type Props = { onUpgrade?: () => void; message?: string };

export function UpgradeCTA({ onUpgrade, message = "Requires pro plan" }: Props) {
  return (
    <div className="rounded border border-blue-700 bg-blue-900/40 p-4 text-blue-50">
      <div className="font-semibold">Upgrade needed</div>
      <div className="text-sm">{message}</div>
      {onUpgrade ? (
        <button
          className="mt-3 rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          onClick={onUpgrade}
        >
          Upgrade plan
        </button>
      ) : null}
    </div>
  );
}

