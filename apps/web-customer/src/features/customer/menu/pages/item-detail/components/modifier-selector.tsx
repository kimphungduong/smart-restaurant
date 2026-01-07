import { ModifierGroup, ModifierOption, SelectedModifiers } from '../types';

interface ModifierSelectorProps {
  modifierGroups: ModifierGroup[];
  selectedModifiers: SelectedModifiers;
  basePrice: number;
  onModifierChange: (groupId: string, optionId: string, selectionType: 'single' | 'multiple') => void;
}

// Helper function to format size name to short Vietnamese label
const formatSizeName = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('nhỏ') || lowerName.includes('small') || lowerName === 's') return 'Nhỏ';
  if (lowerName.includes('vừa') || lowerName.includes('medium') || lowerName === 'm' || lowerName.includes('tiêu chuẩn') || lowerName.includes('standard')) return 'Vừa';
  if (lowerName.includes('lớn') || lowerName.includes('large') || lowerName === 'l') return 'Lớn';
  if (lowerName.includes('xl') || lowerName.includes('extra')) return 'Cực lớn';
  return name;
};

// Helper function to calculate and format price
const formatPriceAdjustment = (option: ModifierOption, basePrice: number) => {
  if (option.priceAdjustment === 0) return null;
  
  let adjustmentValue: number;
  if (option.priceAdjustmentType === 'percentage') {
    adjustmentValue = Math.round((basePrice * Number(option.priceAdjustment) / 100) / 1000) * 1000;
  } else {
    adjustmentValue = Number(option.priceAdjustment);
  }
  
  if (adjustmentValue === 0) return null;
  return adjustmentValue > 0 
    ? `+${adjustmentValue.toLocaleString()}đ` 
    : `${adjustmentValue.toLocaleString()}đ`;
};

export function ModifierSelector({ 
  modifierGroups, 
  selectedModifiers, 
  basePrice, 
  onModifierChange 
}: ModifierSelectorProps) {
  // Sort: Size modifiers first
  const sortedGroups = [...modifierGroups].sort((a, b) => {
    const aIsSize = a.selectionType === 'single' && a.options.length >= 2 && a.options.length <= 4;
    const bIsSize = b.selectionType === 'single' && b.options.length >= 2 && b.options.length <= 4;
    if (aIsSize && !bIsSize) return -1;
    if (!aIsSize && bIsSize) return 1;
    return 0;
  });

  return (
    <div className="space-y-5">
      {sortedGroups.map(group => {
        const isSizeModifier = group.selectionType === 'single' && group.options.length >= 2 && group.options.length <= 4;

        return (
          <div key={group.id}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">{group.name}</h3>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                group.isRequired
                  ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {group.isRequired ? 'Bắt buộc' : 'Tùy chọn'}
              </span>
            </div>
            
            {/* Size modifier: Grid layout */}
            {isSizeModifier ? (
              <div className={`grid gap-2 ${
                group.options.length === 2 ? 'grid-cols-2' : 
                group.options.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
              }`}>
                {[...group.options].sort((a, b) => Number(a.priceAdjustment) - Number(b.priceAdjustment)).map(option => {
                  const isSelected = selectedModifiers[group.id]?.includes(option.id) || false;
                  const priceDisplay = formatPriceAdjustment(option, basePrice);
                  
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 p-3 text-center transition-all ${
                        isSelected
                          ? 'border-primary-orange bg-primary-orange/5 dark:border-primary-orange dark:bg-primary-orange/10'
                          : 'border-gray-200 hover:border-primary-orange/50 dark:border-gray-700 dark:hover:border-primary-orange/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`modifier-${group.id}`}
                        checked={isSelected}
                        onChange={() => onModifierChange(group.id, option.id, group.selectionType)}
                        className="hidden"
                      />
                      <span className={`text-sm font-semibold ${isSelected ? 'text-primary-orange' : 'text-gray-700 dark:text-gray-300'}`}>
                        {formatSizeName(option.name)}
                      </span>
                      <span className={`mt-0.5 text-xs ${isSelected ? 'text-primary-orange' : 'text-gray-500'}`}>
                        {priceDisplay || 'Tiêu chuẩn'}
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              /* Regular modifier: Grid layout (2 columns) */
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                {group.options.map(option => {
                  const isSelected = selectedModifiers[group.id]?.includes(option.id) || false;
                  const priceDisplay = formatPriceAdjustment(option, basePrice);
                  
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-all ${
                        isSelected
                          ? 'border-primary-orange bg-primary-orange/5 dark:border-primary-orange dark:bg-primary-orange/10'
                          : 'border-gray-200 hover:border-primary-orange/50 dark:border-gray-700 dark:hover:border-primary-orange/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex size-5 items-center justify-center rounded-full border-2 transition-colors ${
                          isSelected
                            ? 'border-primary-orange bg-primary-orange text-white'
                            : 'border-gray-300 dark:border-gray-500'
                        }`}>
                          {isSelected && <span className="material-symbols-outlined text-[12px] font-bold">check</span>}
                          <input
                            type={group.selectionType === 'single' ? 'radio' : 'checkbox'}
                            name={`modifier-${group.id}`}
                            checked={isSelected}
                            onChange={() => onModifierChange(group.id, option.id, group.selectionType)}
                            className="hidden"
                          />
                        </div>
                        <span className={`text-sm font-medium ${isSelected ? 'text-primary-orange' : 'text-gray-700 dark:text-gray-300'}`}>
                          {option.name}
                        </span>
                      </div>
                      {priceDisplay ? (
                        <span className={`text-sm font-semibold ${isSelected ? 'text-primary-orange' : 'text-gray-600 dark:text-gray-400'}`}>
                          {priceDisplay}
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">Miễn phí</span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
