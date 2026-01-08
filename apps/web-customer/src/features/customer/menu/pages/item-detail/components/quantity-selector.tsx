interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

export function QuantitySelector({ quantity, onQuantityChange }: QuantitySelectorProps) {
  return (
    <div className="flex h-12 items-center rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <button
        onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
        className="flex size-12 items-center justify-center rounded-l-xl text-gray-500 transition-colors hover:bg-gray-50 hover:text-primary-orange dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
      >
        <span className="material-symbols-outlined text-xl">remove</span>
      </button>
      <span className="w-10 text-center text-lg font-bold text-gray-900 dark:text-white">{quantity}</span>
      <button
        onClick={() => onQuantityChange(quantity + 1)}
        className="flex size-12 items-center justify-center rounded-r-xl text-gray-500 transition-colors hover:bg-gray-50 hover:text-primary-orange dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
      >
        <span className="material-symbols-outlined text-xl">add</span>
      </button>
    </div>
  );
}
