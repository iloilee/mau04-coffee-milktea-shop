import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  ICE_LEVELS,
  LARGE_SIZE_SURCHARGE,
  SUGAR_LEVELS,
  TOPPINGS_CATALOG,
} from '../data/menu';
import type {
  CartItem,
  DrinkSize,
  IceLevel,
  MenuItem,
  SugarLevel,
} from '../types/shop';
import {
  buildCartLineKey,
  calculateItemUnitPrice,
  formatVnd,
} from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';

interface DrinkCustomizerModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export function DrinkCustomizerModal({
  item,
  onClose,
  onAddToCart,
}: DrinkCustomizerModalProps) {
  const [size, setSize] = useState<DrinkSize>('M');
  const [sugar, setSugar] = useState<SugarLevel>('70%');
  const [ice, setIce] = useState<IceLevel>('Đá thường');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!item) return;
    setSize('M');
    setSugar('70%');
    setIce('Đá thường');
    setSelectedToppings([]);
    setNote('');
    setQuantity(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const availableIceLevels = item.allowHot
    ? ICE_LEVELS
    : ICE_LEVELS.filter((level) => level !== 'Nóng');

  const unitPrice = calculateItemUnitPrice(item, size, selectedToppings, TOPPINGS_CATALOG);
  const lineTotal = unitPrice * quantity;

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const handleConfirmAdd = () => {
    const chosenToppings = item.customizable
      ? TOPPINGS_CATALOG.filter((t) => selectedToppings.includes(t.id))
      : [];
    const effectiveSize: DrinkSize = item.customizable ? size : 'M';
    const effectiveSugar: SugarLevel | null = item.customizable ? sugar : null;
    const effectiveIce: IceLevel | null = item.customizable ? ice : null;

    const lineKey = buildCartLineKey(
      item.id,
      effectiveSize,
      effectiveSugar,
      effectiveIce,
      chosenToppings.map((t) => t.id),
      note
    );

    onAddToCart({
      lineKey,
      itemId: item.id,
      name: item.name,
      category: item.category,
      image: item.image,
      size: effectiveSize,
      sugar: effectiveSugar,
      ice: effectiveIce,
      toppings: chosenToppings,
      note: note.trim(),
      unitPrice,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#171614]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customizer-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white sm:rounded-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
          <p className="text-xs font-medium text-[#5A5854]">{item.categoryLabel}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tuỳ chỉnh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A5854] transition-colors hover:bg-[#EFEFE9] hover:text-[#171614]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {item.image && (
              <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#EFEFE9] sm:w-40">
                <ResilientImage
                  src={item.image}
                  alt={item.name}
                  fallbackTitle={item.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2
                id="customizer-title"
                className="font-serif text-2xl font-semibold text-[#171614]"
              >
                {item.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A5854]">
                {item.description}
              </p>
              <p className="mt-2 text-xs text-[#5A5854]">{item.tastingNotes}</p>
            </div>
          </div>

          {item.customizable && (
            <div className="mt-6 space-y-6 border-t border-[#E5E4DF] pt-6">
              {/* Size */}
              <fieldset>
                <legend className="text-sm font-semibold text-[#171614]">
                  Kích cỡ ly
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(['M', 'L'] as DrinkSize[]).map((option) => {
                    const active = size === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSize(option)}
                        className={`flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-medium transition-colors duration-150 ${
                          active
                            ? 'border-[#1F4D3A] bg-[#1F4D3A]/8 text-[#171614]'
                            : 'border-[#E5E4DF] bg-white text-[#5A5854] hover:border-[#171614]/30'
                        }`}
                      >
                        <span>{option === 'M' ? 'Size M (380ml)' : 'Size L (500ml)'}</span>
                        <span className="text-xs tabular-nums">
                          {option === 'M' ? 'Tiêu chuẩn' : `+${formatVnd(LARGE_SIZE_SURCHARGE)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Sugar level */}
              <fieldset>
                <legend className="text-sm font-semibold text-[#171614]">Mức đường</legend>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {SUGAR_LEVELS.map((level) => {
                    const active = sugar === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSugar(level)}
                        className={`h-10 rounded-lg border text-xs font-medium tabular-nums transition-colors duration-150 ${
                          active
                            ? 'border-[#1F4D3A] bg-[#1F4D3A] text-white'
                            : 'border-[#E5E4DF] bg-white text-[#5A5854] hover:border-[#171614]/30'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Ice level */}
              <fieldset>
                <legend className="text-sm font-semibold text-[#171614]">
                  Mức đá / Nhiệt độ
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {availableIceLevels.map((level) => {
                    const active = ice === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setIce(level)}
                        className={`h-10 rounded-lg border px-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                          active
                            ? 'border-[#1F4D3A] bg-[#1F4D3A] text-white'
                            : 'border-[#E5E4DF] bg-white text-[#5A5854] hover:border-[#171614]/30'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Toppings */}
              <fieldset>
                <legend className="text-sm font-semibold text-[#171614]">
                  Thêm topping (tuỳ chọn)
                </legend>
                <div className="mt-3 divide-y divide-[#E5E4DF] rounded-xl border border-[#E5E4DF]">
                  {TOPPINGS_CATALOG.map((topping) => {
                    const checked = selectedToppings.includes(topping.id);
                    return (
                      <button
                        key={topping.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleTopping(topping.id)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-[#F7F7F5]"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              checked
                                ? 'border-[#1F4D3A] bg-[#1F4D3A] text-white'
                                : 'border-[#171614]/25 bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </span>
                          <span className="font-medium text-[#171614]">{topping.name}</span>
                        </span>
                        <span className="text-xs font-medium text-[#5A5854] tabular-nums">
                          +{formatVnd(topping.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* Special note */}
          <div className="mt-6 border-t border-[#E5E4DF] pt-5">
            <label
              htmlFor="barista-note"
              className="block text-sm font-semibold text-[#171614]"
            >
              Ghi chú cho quầy pha chế
            </label>
            <input
              id="barista-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Tách đá riêng, ít ngọt hơn một chút..."
              maxLength={120}
              className="mt-2 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] placeholder:text-[#5A5854]/70 focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Contiguous sticky purchase footer */}
        <div className="flex items-center justify-between gap-4 border-t border-[#E5E4DF] bg-white px-6 py-4">
          <div className="inline-flex items-center rounded-lg border border-[#E5E4DF]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Giảm số lượng"
              className="inline-flex h-11 w-10 items-center justify-center text-[#171614] hover:bg-[#F7F7F5]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span
              data-testid="customizer-quantity"
              className="w-8 text-center text-sm font-semibold tabular-nums text-[#171614]"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Tăng số lượng"
              className="inline-flex h-11 w-10 items-center justify-center text-[#171614] hover:bg-[#F7F7F5]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirmAdd}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#1F4D3A] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#173B2C] whitespace-nowrap"
          >
            <span>Thêm vào giỏ</span>
            <span aria-hidden="true">·</span>
            <span data-testid="customizer-total" className="tabular-nums font-semibold">
              {formatVnd(lineTotal)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
