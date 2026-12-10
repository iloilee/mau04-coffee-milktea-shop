import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  PICKUP_TIME_SLOTS,
  STORE_BRANCHES,
} from '../data/menu';
import type {
  CartItem,
  CheckoutFormInput,
  FulfillmentMethod,
  OrderRecord,
  PaymentMethod,
} from '../types/shop';
import {
  calculateCartTotals,
  formatVnd,
  validateCheckoutForm,
} from '../utils/shopLogic';

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (lineKey: string, delta: number) => void;
  onRemoveItem: (lineKey: string) => void;
  onPlaceOrder: (
    form: CheckoutFormInput,
    promoCode: string
  ) => OrderRecord;
  onOpenHistory: () => void;
}

function summarizeCartItem(item: CartItem): string {
  const parts: string[] = [];
  if (item.sugar || item.ice) {
    parts.push(`Size ${item.size}`);
  }
  if (item.sugar) {
    parts.push(`${item.sugar} đường`);
  }
  if (item.ice) {
    parts.push(item.ice);
  }
  if (item.toppings.length > 0) {
    parts.push(`+ ${item.toppings.map((t) => t.name).join(', ')}`);
  }
  return parts.join(' · ');
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onOpenHistory,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('delivery');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedbackError, setPromoFeedbackError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [branchId, setBranchId] = useState(STORE_BRANCHES[0].id);
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [orderNote, setOrderNote] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const totals = calculateCartTotals(items, fulfillment, appliedPromo);

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setAppliedPromo('');
      setPromoFeedbackError('Vui lòng nhập mã ưu đãi.');
      return;
    }
    const testTotals = calculateCartTotals(items, fulfillment, cleaned);
    if (!testTotals.promoResult.valid) {
      setAppliedPromo('');
      setPromoFeedbackError(
        testTotals.promoResult.error ?? 'Mã ưu đãi chưa đủ điều kiện áp dụng.'
      );
      return;
    }
    setAppliedPromo(cleaned);
    setPromoFeedbackError(null);
  };

  const handleClearPromo = () => {
    setAppliedPromo('');
    setPromoInput('');
    setPromoFeedbackError(null);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: CheckoutFormInput = {
      customerName,
      phone,
      fulfillment,
      address,
      branchId,
      pickupTime,
      paymentMethod,
      orderNote,
    };
    const errors = validateCheckoutForm(payload);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    const created = onPlaceOrder(payload, totals.promoResult.valid ? appliedPromo : '');
    setConfirmedOrder(created);
    setAppliedPromo('');
    setPromoInput('');
    setPromoFeedbackError(null);
    setOrderNote('');
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const progressPercent = Math.min(
    100,
    Math.round((totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/45 backdrop-blur-[2px]"
      role="presentation"
      onClick={handleCloseAndReset}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Quay lại giỏ hàng"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A5854] hover:bg-[#EFEFE9] hover:text-[#171614]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2
              id="cart-drawer-title"
              className="font-serif text-xl font-semibold text-[#171614]"
            >
              {step === 'cart' && `Giỏ hàng (${totals.itemCount})`}
              {step === 'checkout' && 'Thông tin nhận hàng'}
              {step === 'confirmed' && 'Xác nhận đơn hàng'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Đóng giỏ hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A5854] transition-colors hover:bg-[#EFEFE9] hover:text-[#171614]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              <div className="rounded-xl border border-[#1F4D3A]/20 bg-[#1F4D3A]/5 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#1F4D3A]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#171614]">
                      Đơn hàng #{confirmedOrder.id} đã xác nhận
                    </p>
                    <p className="mt-1 text-xs text-[#5A5854]">
                      Trạng thái: {confirmedOrder.status} · Dự kiến 15 – 25 phút
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-b border-[#E5E4DF] pb-5 text-sm">
                <p className="font-semibold text-[#171614]">Chi tiết người nhận</p>
                <p className="text-[#5A5854]">
                  {confirmedOrder.customerName} · {confirmedOrder.phone}
                </p>
                {confirmedOrder.fulfillment === 'delivery' ? (
                  <p className="text-[#5A5854]">Giao tới: {confirmedOrder.address}</p>
                ) : (
                  <p className="text-[#5A5854]">
                    Lấy tại: {confirmedOrder.branchName} ({confirmedOrder.pickupTime})
                  </p>
                )}
                <p className="text-[#5A5854]">
                  Thanh toán:{' '}
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Tiền mặt khi nhận hàng (COD)'
                    : 'Chuyển khoản VietQR'}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#171614]">Món đã đặt</p>
                <ul className="mt-3 divide-y divide-[#E5E4DF] text-sm">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={item.lineKey}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#171614]">
                          {item.quantity} × {item.name}
                        </p>
                        {summarizeCartItem(item) && (
                          <p className="mt-0.5 text-xs text-[#5A5854]">
                            {summarizeCartItem(item)}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-medium tabular-nums text-[#171614]">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-1.5 border-t border-[#E5E4DF] pt-4 text-sm">
                  <div className="flex justify-between text-[#5A5854]">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">{formatVnd(confirmedOrder.subtotal)}</span>
                  </div>
                  {confirmedOrder.discount > 0 && (
                    <div className="flex justify-between text-[#1F4D3A]">
                      <span>Ưu đãi ({confirmedOrder.promoCode})</span>
                      <span className="tabular-nums">-{formatVnd(confirmedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A5854]">
                    <span>Phí giao hàng</span>
                    <span className="tabular-nums">
                      {confirmedOrder.shippingFee === 0
                        ? 'Miễn phí'
                        : formatVnd(confirmedOrder.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-semibold text-[#171614]">
                    <span>Tổng thanh toán</span>
                    <span className="tabular-nums">{formatVnd(confirmedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E5E4DF] pt-4">
              <button
                type="button"
                onClick={() => {
                  handleCloseAndReset();
                  onOpenHistory();
                }}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#1F4D3A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#173B2C]"
              >
                Xem lịch sử đơn hàng
              </button>
              <button
                type="button"
                onClick={handleCloseAndReset}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#E5E4DF] text-sm font-medium text-[#171614] hover:bg-[#F7F7F5]"
              >
                Tiếp tục khám phá thực đơn
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-9 w-9 stroke-[1.5] text-[#5A5854]" aria-hidden="true" />
            <p className="mt-4 font-serif text-xl font-medium text-[#171614]">
              Giỏ hàng đang trống
            </p>
            <p className="mt-1.5 max-w-xs text-sm text-[#5A5854]">
              Hãy chọn một ly cà phê rang mới hoặc trà sữa ô long ủ chậm từ thực đơn hôm nay.
            </p>
            <a
              href="#menu"
              onClick={handleCloseAndReset}
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#1F4D3A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#173B2C]"
            >
              Xem thực đơn
            </a>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* Fulfillment segmented toggle */}
              <div
                role="group"
                aria-label="Hình thức nhận món"
                className="grid grid-cols-2 gap-1 rounded-xl bg-[#EFEFE9] p-1"
              >
                <button
                  type="button"
                  aria-pressed={fulfillment === 'delivery'}
                  onClick={() => setFulfillment('delivery')}
                  className={`h-9 rounded-lg text-xs font-medium transition-colors ${
                    fulfillment === 'delivery'
                      ? 'bg-white text-[#171614] shadow-xs'
                      : 'text-[#5A5854] hover:text-[#171614]'
                  }`}
                >
                  Giao tận nơi
                </button>
                <button
                  type="button"
                  aria-pressed={fulfillment === 'pickup'}
                  onClick={() => setFulfillment('pickup')}
                  className={`h-9 rounded-lg text-xs font-medium transition-colors ${
                    fulfillment === 'pickup'
                      ? 'bg-white text-[#171614] shadow-xs'
                      : 'text-[#5A5854] hover:text-[#171614]'
                  }`}
                >
                  Đến quán lấy (0₫)
                </button>
              </div>

              {/* Free delivery progress */}
              {fulfillment === 'delivery' && (
                <div className="mt-4 rounded-xl bg-[#F7F7F5] px-4 py-3">
                  <p className="text-xs font-medium text-[#171614]">
                    {totals.freeShippingRemaining > 0 ? (
                      <>
                        Thêm{' '}
                        <span className="tabular-nums font-semibold">
                          {formatVnd(totals.freeShippingRemaining)}
                        </span>{' '}
                        để được miễn phí giao hàng
                      </>
                    ) : (
                      'Đơn hàng của bạn đã đủ điều kiện miễn phí giao hàng.'
                    )}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E4DF]">
                    <div
                      className="h-full bg-[#1F4D3A] transition-all duration-200"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Cart items list */}
              <ul
                data-testid="cart-items-list"
                className="mt-5 divide-y divide-[#E5E4DF]"
              >
                {items.map((item) => {
                  const summary = summarizeCartItem(item);
                  return (
                    <li key={item.lineKey} className="py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-[#171614]">{item.name}</h3>
                          {summary && (
                            <p className="mt-1 text-xs leading-relaxed text-[#5A5854]">
                              {summary}
                            </p>
                          )}
                          {item.note && (
                            <p className="mt-1 text-xs italic text-[#5A5854]">
                              Ghi chú: {item.note}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.lineKey)}
                          aria-label={`Xoá ${item.name} khỏi giỏ hàng`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5A5854] hover:bg-[#EFEFE9] hover:text-[#171614]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#E5E4DF]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.lineKey, -1)}
                            aria-label={`Giảm số lượng ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#171614] hover:bg-[#F7F7F5]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#171614]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.lineKey, 1)}
                            aria-label={`Tăng số lượng ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#171614] hover:bg-[#F7F7F5]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#171614]">
                          {formatVnd(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Promo code */}
              <form
                onSubmit={handleApplyPromo}
                className="mt-5 border-t border-[#E5E4DF] pt-5"
              >
                <label
                  htmlFor="promo-code-input"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Mã ưu đãi (thử LAHAT15 hoặc CHAOBAN)
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Nhập mã giảm giá"
                    className="h-10 flex-1 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3 text-sm uppercase text-[#171614] placeholder:normal-case placeholder:text-[#5A5854]/70 focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={handleClearPromo}
                      className="h-10 rounded-lg border border-[#E5E4DF] px-4 text-xs font-medium text-[#171614] hover:bg-[#F7F7F5] whitespace-nowrap shrink-0"
                    >
                      Gỡ mã
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="h-10 rounded-lg border border-[#171614] px-4 text-xs font-medium text-[#171614] hover:bg-[#171614] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      Áp dụng
                    </button>
                  )}
                </div>

                {promoFeedbackError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{promoFeedbackError}</span>
                  </p>
                )}

                {totals.promoResult.valid && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#1F4D3A]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Đã áp dụng {totals.promoResult.code}: {totals.promoResult.label}
                    </span>
                  </p>
                )}
              </form>
            </div>

            {/* Footer totals & CTA */}
            <div className="border-t border-[#E5E4DF] bg-[#F7F7F5] px-6 py-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#5A5854]">
                  <span>Tạm tính</span>
                  <span data-testid="cart-subtotal" className="tabular-nums">
                    {formatVnd(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-[#1F4D3A]">
                    <span>Ưu đãi ({totals.promoResult.code})</span>
                    <span data-testid="cart-discount" className="tabular-nums font-medium">
                      -{formatVnd(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A5854]">
                  <span>Phí giao hàng</span>
                  <span className="tabular-nums">
                    {totals.shippingFee === 0 ? 'Miễn phí' : formatVnd(totals.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E5E4DF] pt-2.5 text-base font-semibold text-[#171614]">
                  <span>Tổng cộng</span>
                  <span data-testid="cart-total" className="tabular-nums">
                    {formatVnd(totals.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#1F4D3A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#173B2C]"
              >
                Tiến hành đặt hàng
              </button>
            </div>
          </>
        ) : (
          /* Checkout form step */
          <form onSubmit={handleCheckoutSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Họ và tên người nhận
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                />
                {formErrors.customerName && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{formErrors.customerName}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Số điện thoại
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0901 234 567"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm tabular-nums text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                />
                {formErrors.phone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{formErrors.phone}</span>
                  </p>
                )}
              </div>

              {fulfillment === 'delivery' ? (
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Địa chỉ giao hàng tại TP.HCM
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường, quận"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                  />
                  {formErrors.address && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-red-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formErrors.address}</span>
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="checkout-branch"
                      className="block text-xs font-semibold text-[#171614]"
                    >
                      Chọn chi nhánh đến lấy
                    </label>
                    <select
                      id="checkout-branch"
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                    >
                      {STORE_BRANCHES.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pickup-time"
                      className="block text-xs font-semibold text-[#171614]"
                    >
                      Thời gian dự kiến đến lấy
                    </label>
                    <select
                      id="checkout-pickup-time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                    >
                      {PICKUP_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <fieldset className="pt-1">
                <legend className="text-xs font-semibold text-[#171614]">
                  Phương thức thanh toán
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'cod'}
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-11 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#1F4D3A] bg-[#1F4D3A]/8 text-[#171614]'
                        : 'border-[#E5E4DF] bg-white text-[#5A5854]'
                    }`}
                  >
                    Tiền mặt (COD)
                  </button>
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'vietqr'}
                    onClick={() => setPaymentMethod('vietqr')}
                    className={`h-11 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      paymentMethod === 'vietqr'
                        ? 'border-[#1F4D3A] bg-[#1F4D3A]/8 text-[#171614]'
                        : 'border-[#E5E4DF] bg-white text-[#5A5854]'
                    }`}
                  >
                    Chuyển khoản VietQR
                  </button>
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="checkout-note"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Ghi chú giao hàng (tuỳ chọn)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gọi trước khi đến, để tại quầy lễ tân..."
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] px-3.5 text-sm text-[#171614] focus:border-[#1F4D3A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#E5E4DF] bg-[#F7F7F5] px-6 py-5">
              <div className="mb-3 flex items-baseline justify-between text-sm">
                <span className="text-[#5A5854]">
                  Tổng thanh toán ({totals.itemCount} món)
                </span>
                <span className="text-base font-semibold tabular-nums text-[#171614]">
                  {formatVnd(totals.total)}
                </span>
              </div>
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#1F4D3A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#173B2C]"
              >
                Xác nhận đặt hàng · {formatVnd(totals.total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
