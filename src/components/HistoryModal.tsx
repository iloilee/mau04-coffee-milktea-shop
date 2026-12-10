import { useEffect, useState } from 'react';
import { Calendar, Receipt, X } from 'lucide-react';
import type { OrderRecord, ReservationRecord } from '../types/shop';
import { formatVnd } from '../utils/shopLogic';

interface HistoryModalProps {
  open: boolean;
  orders: OrderRecord[];
  reservations: ReservationRecord[];
  onClose: () => void;
}

export function HistoryModal({
  open,
  orders,
  reservations,
  onClose,
}: HistoryModalProps) {
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/50 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white"
      >
        <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
          <h2
            id="history-modal-title"
            className="font-serif text-xl font-semibold text-[#171614]"
          >
            Lịch sử đặt món &amp; giữ bàn
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch sử đơn hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A5854] hover:bg-[#EFEFE9] hover:text-[#171614]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#E5E4DF] px-6 py-3">
          <div className="inline-flex gap-1 rounded-xl bg-[#EFEFE9] p-1">
            <button
              type="button"
              aria-pressed={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'orders'
                  ? 'bg-white text-[#171614] shadow-xs'
                  : 'text-[#5A5854] hover:text-[#171614]'
              }`}
            >
              Đơn đặt món ({orders.length})
            </button>
            <button
              type="button"
              aria-pressed={tab === 'reservations'}
              onClick={() => setTab('reservations')}
              className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'reservations'
                  ? 'bg-white text-[#171614] shadow-xs'
                  : 'text-[#5A5854] hover:text-[#171614]'
              }`}
            >
              Lịch đặt bàn ({reservations.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="py-12 text-center">
                <Receipt
                  className="mx-auto h-8 w-8 stroke-[1.5] text-[#5A5854]"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-lg text-[#171614]">Chưa có đơn hàng nào</p>
                <p className="mt-1 text-sm text-[#5A5854]">
                  Các đơn cà phê &amp; trà sữa bạn đặt sẽ được lưu lại tại đây.
                </p>
              </div>
            ) : (
              <div data-testid="orders-history-list" className="divide-y divide-[#E5E4DF]">
                {orders.map((order) => (
                  <article key={order.id} className="py-4 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#171614]">
                        Đơn #{order.id}
                        <span className="ml-2 font-normal text-[#5A5854]">
                          · {order.status}
                        </span>
                      </p>
                      <span className="text-sm font-semibold tabular-nums text-[#171614]">
                        {formatVnd(order.total)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#5A5854]">
                      {order.customerName} · {order.phone} ·{' '}
                      {order.fulfillment === 'delivery'
                        ? `Giao tới ${order.address}`
                        : `Lấy tại ${order.branchName}`}
                    </p>

                    <ul className="mt-2.5 space-y-1 text-xs text-[#171614]">
                      {order.items.map((line) => {
                        const opts = [
                          line.sugar || line.ice ? `Size ${line.size}` : null,
                          line.sugar ? `${line.sugar} đường` : null,
                          line.ice ?? null,
                          line.toppings.length > 0
                            ? `+ ${line.toppings.map((t) => t.name).join(', ')}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <li key={line.lineKey} className="flex justify-between gap-2">
                            <span>
                              {line.quantity} × {line.name}
                              {opts ? ` (${opts})` : ''}
                            </span>
                            <span className="shrink-0 tabular-nums text-[#5A5854]">
                              {formatVnd(line.unitPrice * line.quantity)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            )
          ) : reservations.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar
                className="mx-auto h-8 w-8 stroke-[1.5] text-[#5A5854]"
                aria-hidden="true"
              />
              <p className="mt-3 font-serif text-lg text-[#171614]">Chưa có lịch đặt bàn</p>
              <p className="mt-1 text-sm text-[#5A5854]">
                Bạn có thể đặt trước chỗ ngồi tại mục Không gian ở cuối trang.
              </p>
            </div>
          ) : (
            <div data-testid="reservations-history-list" className="divide-y divide-[#E5E4DF]">
              {reservations.map((res) => (
                <article key={res.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#171614]">
                      Mã đặt bàn #{res.id}
                    </p>
                    <span className="text-xs font-medium tabular-nums text-[#1F4D3A]">
                      {res.timeSlot} · {res.date}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#171614]">{res.branchName}</p>
                  <p className="mt-1 text-xs text-[#5A5854]">
                    {res.guestName} · {res.phone} · {res.guests} khách
                    {res.note ? ` · ${res.note}` : ''}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
