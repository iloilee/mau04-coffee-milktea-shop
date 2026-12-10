import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  historyCount: number;
  onOpenCart: () => void;
  onOpenHistory: () => void;
}

export function Header({
  cartCount,
  historyCount,
  onOpenCart,
  onOpenHistory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHistoryClick = () => {
    setMobileMenuOpen(false);
    onOpenHistory();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E4DF] bg-[#F7F7F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-[#171614] whitespace-nowrap shrink-0"
        >
          Lá &amp; Hạt
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5A5854]"
        >
          <a
            href="#menu"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#171614] hover:underline underline-offset-4"
          >
            Thực đơn
          </a>
          <a
            href="#story"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#171614] hover:underline underline-offset-4"
          >
            Câu chuyện
          </a>
          <a
            href="#space"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#171614] hover:underline underline-offset-4"
          >
            Không gian
          </a>
          <button
            type="button"
            onClick={onOpenHistory}
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#171614] hover:underline underline-offset-4"
          >
            {historyCount > 0 ? `Đơn hàng (${historyCount})` : 'Đơn hàng'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action (with mobile nav toggle on narrow viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Đóng điều hướng' : 'Mở điều hướng'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#171614] transition-colors duration-150 hover:bg-[#EFEFE9] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Mở giỏ hàng, hiện có ${cartCount} món`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#173B2C] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Giỏ hàng</span>
            <span
              data-testid="header-cart-count"
              className="tabular-nums font-semibold"
            >
              ({cartCount})
            </span>
          </button>
        </div>
      </div>

      {/* Mobile navigation disclosure */}
      {mobileMenuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-[#E5E4DF] bg-[#FFFFFF] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#menu"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#171614] hover:bg-[#F7F7F5]"
            >
              Thực đơn
            </a>
            <a
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#171614] hover:bg-[#F7F7F5]"
            >
              Câu chuyện
            </a>
            <a
              href="#space"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#171614] hover:bg-[#F7F7F5]"
            >
              Không gian &amp; Đặt bàn
            </a>
            <button
              type="button"
              onClick={handleHistoryClick}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#171614] hover:bg-[#F7F7F5]"
            >
              {historyCount > 0 ? `Đơn hàng & Lịch đặt (${historyCount})` : 'Đơn hàng & Lịch đặt'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
