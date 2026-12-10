import { Plus, Search, X } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menu';
import type { MenuFilterCategory, MenuItem, MenuSort } from '../types/shop';
import { formatVnd } from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';

interface MenuSectionProps {
  items: MenuItem[];
  activeCategory: MenuFilterCategory;
  searchQuery: string;
  sortBy: MenuSort;
  onCategoryChange: (category: MenuFilterCategory) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: MenuSort) => void;
  onResetFilters: () => void;
  onSelectItem: (item: MenuItem) => void;
}

export function MenuSection({
  items,
  activeCategory,
  searchQuery,
  sortBy,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectItem,
}: MenuSectionProps) {
  const featuredItems = items.filter((item) => item.featured);
  const ledgerItems = items.filter((item) => !item.featured);

  return (
    <section id="menu" className="mx-auto max-w-7xl scroll-mt-16 px-6 py-12 lg:px-10 lg:py-16">
      {/* Header & Controls */}
      <div className="flex flex-col gap-6 border-b border-[#E5E4DF] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#171614] lg:text-4xl">
            Thực đơn hôm nay
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5A5854] lg:text-[15px]">
            Chọn món để tuỳ chỉnh kích cỡ, mức đường, mức đá và topping thủ công nấu mới mỗi ngày.
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <label htmlFor="menu-search" className="sr-only">
              Tìm kiếm đồ uống hoặc bánh ngọt
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A5854]"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm cà phê, ô long, matcha"
              className="h-11 w-full rounded-lg border border-[#E5E4DF] bg-white pr-9 pl-10 text-sm text-[#171614] placeholder:text-[#5A5854]/70 focus:border-[#1F4D3A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xoá từ khoá tìm kiếm"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#5A5854] hover:text-[#171614]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div>
            <label htmlFor="menu-sort" className="sr-only">
              Sắp xếp thực đơn
            </label>
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as MenuSort)}
              className="h-11 w-full rounded-lg border border-[#E5E4DF] bg-white px-3.5 text-sm font-medium text-[#171614] focus:border-[#1F4D3A] focus:outline-none sm:w-auto"
            >
              <option value="popular">Phổ biến nhất</option>
              <option value="price-asc">Giá thấp đến cao</option>
              <option value="price-desc">Giá cao đến thấp</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category segmented filter bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Lọc theo danh mục"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl bg-[#EFEFE9] p-1"
        >
          {MENU_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(category.id)}
                className={`h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#5A5854] hover:text-[#171614]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#5A5854] tabular-nums">
          Hiển thị {items.length} món
        </p>
      </div>

      {/* Empty state */}
      {items.length === 0 ? (
        <div
          data-testid="menu-empty-state"
          className="mt-12 rounded-2xl border border-[#E5E4DF] bg-white px-6 py-16 text-center"
        >
          <p className="font-serif text-xl font-medium text-[#171614]">
            Không tìm thấy món phù hợp
          </p>
          <p className="mt-2 text-sm text-[#5A5854]">
            Không có đồ uống hoặc bánh nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#1F4D3A] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#173B2C]"
          >
            Xem toàn bộ thực đơn
          </button>
        </div>
      ) : (
        <>
          {/* Featured Signature Photo Grid */}
          {featuredItems.length > 0 && (
            <div className="mt-10">
              <div className="mb-5 flex items-baseline justify-between">
                <h3 className="font-serif text-xl font-semibold text-[#171614]">
                  Món đặc trưng tại quầy
                </h3>
                <span className="text-xs text-[#5A5854]">Pha mới theo từng đơn</span>
              </div>

              <div
                data-testid="featured-menu-grid"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
              >
                {featuredItems.map((item) => (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E4DF] bg-white transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEFE9]">
                      <ResilientImage
                        src={item.image ?? ''}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-xs font-medium text-[#5A5854]">
                          {item.categoryLabel}
                          {item.originNote ? ` · ${item.originNote}` : ''}
                        </p>
                        <h4 className="mt-1.5 text-base font-semibold text-[#171614]">
                          {item.name}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5A5854]">
                          {item.tastingNotes}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#E5E4DF] pt-4">
                        <span className="text-[15px] font-semibold text-[#171614] tabular-nums">
                          {formatVnd(item.basePrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          aria-label={`Tuỳ chỉnh và chọn ${item.name}`}
                          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#173B2C] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tuỳ chỉnh</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Editorial Bar Menu Ledger */}
          {ledgerItems.length > 0 && (
            <div className={featuredItems.length > 0 ? 'mt-14' : 'mt-10'}>
              <div className="mb-4 flex items-baseline justify-between border-b border-[#E5E4DF] pb-3">
                <h3 className="font-serif text-xl font-semibold text-[#171614]">
                  {featuredItems.length > 0 ? 'Danh mục quầy pha chế & bánh kèm' : 'Danh sách món'}
                </h3>
                <span className="text-xs text-[#5A5854]">Giá đã bao gồm VAT</span>
              </div>

              <div
                data-testid="ledger-menu-list"
                className="grid grid-cols-1 gap-x-12 md:grid-cols-2"
              >
                {ledgerItems.map((item) => (
                  <article
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-[#E5E4DF] py-5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#5A5854]">{item.categoryLabel}</p>
                      <h4 className="mt-1 text-base font-semibold text-[#171614]">
                        {item.name}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-[#5A5854]">
                        {item.description}
                      </p>
                      <p className="mt-1.5 text-xs text-[#5A5854]/90">{item.tastingNotes}</p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-3 pt-1">
                      <span className="text-[15px] font-semibold text-[#171614] tabular-nums">
                        {formatVnd(item.basePrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-label={`Chọn ${item.name}`}
                        className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#171614]/20 bg-white px-3.5 text-xs font-medium text-[#171614] transition-colors duration-150 hover:border-[#1F4D3A] hover:bg-[#1F4D3A] hover:text-white whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.customizable ? 'Tuỳ chỉnh' : 'Thêm'}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
