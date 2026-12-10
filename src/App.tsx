import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { DrinkCustomizerModal } from './components/DrinkCustomizerModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HistoryModal } from './components/HistoryModal';
import { MenuSection } from './components/MenuSection';
import { StoryAndSpaceSection } from './components/StoryAndSpaceSection';
import { MENU_ITEMS, STORE_BRANCHES } from './data/menu';
import type {
  CartItem,
  CheckoutFormInput,
  MenuFilterCategory,
  MenuItem,
  MenuSort,
  OrderRecord,
  ReservationInput,
  ReservationRecord,
} from './types/shop';
import {
  calculateCartTotals,
  filterAndSortMenu,
  generateReferenceCode,
} from './utils/shopLogic';
import {
  loadCart,
  loadOrders,
  loadReservations,
  saveCart,
  saveOrders,
  saveReservations,
} from './utils/storage';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<MenuFilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<MenuSort>('popular');

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    loadReservations()
  );

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveReservations(reservations);
  }, [reservations]);

  const filteredMenu = useMemo(
    () => filterAndSortMenu(MENU_ITEMS, activeCategory, searchQuery, sortBy),
    [activeCategory, searchQuery, sortBy]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (incoming: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.lineKey === incoming.lineKey);
      if (existingIndex === -1) {
        return [...prev, incoming];
      }
      return prev.map((item, index) =>
        index === existingIndex
          ? { ...item, quantity: item.quantity + incoming.quantity }
          : item
      );
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (lineKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (lineKey: string) => {
    setCart((prev) => prev.filter((item) => item.lineKey !== lineKey));
  };

  const handlePlaceOrder = (
    form: CheckoutFormInput,
    promoCode: string
  ): OrderRecord => {
    const totals = calculateCartTotals(cart, form.fulfillment, promoCode);
    const branch = STORE_BRANCHES.find((b) => b.id === form.branchId);
    const order: OrderRecord = {
      id: generateReferenceCode('LH', orders.length),
      createdAt: new Date().toISOString(),
      status: 'Đang pha chế',
      items: cart,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: totals.shippingFee,
      total: totals.total,
      promoCode: totals.promoResult.valid ? totals.promoResult.code : null,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      fulfillment: form.fulfillment,
      address: form.fulfillment === 'delivery' ? form.address.trim() : undefined,
      branchName: form.fulfillment === 'pickup' ? branch?.name : undefined,
      pickupTime: form.fulfillment === 'pickup' ? form.pickupTime : undefined,
      paymentMethod: form.paymentMethod,
      orderNote: form.orderNote.trim() || undefined,
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  };

  const handleCreateReservation = (input: ReservationInput): ReservationRecord => {
    const branch =
      STORE_BRANCHES.find((b) => b.id === input.branchId) ?? STORE_BRANCHES[0];
    const record: ReservationRecord = {
      id: generateReferenceCode('DB', reservations.length),
      createdAt: new Date().toISOString(),
      guestName: input.guestName.trim(),
      phone: input.phone.trim(),
      branchId: branch.id,
      branchName: branch.name,
      date: input.date,
      timeSlot: input.timeSlot,
      guests: input.guests,
      note: input.note.trim(),
    };
    setReservations((prev) => [record, ...prev]);
    return record;
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#171614]">
      <Header
        cartCount={totalCartItems}
        historyCount={orders.length + reservations.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main>
        <HeroSection />
        <MenuSection
          items={filteredMenu}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onResetFilters={() => {
            setActiveCategory('all');
            setSearchQuery('');
            setSortBy('popular');
          }}
          onSelectItem={setSelectedItem}
        />
        <StoryAndSpaceSection onCreateReservation={handleCreateReservation} />
      </main>

      <Footer />

      <DrinkCustomizerModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <HistoryModal
        open={historyOpen}
        orders={orders}
        reservations={reservations}
        onClose={() => setHistoryOpen(false)}
      />
    </div>
  );
}
