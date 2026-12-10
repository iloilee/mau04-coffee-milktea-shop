import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/menu';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section id="top" className="mx-auto max-w-7xl px-6 pt-10 pb-14 lg:px-10 lg:pt-14 lg:pb-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        {/* Left editorial column */}
        <div className="flex flex-col justify-between lg:col-span-5 lg:py-4">
          <div className="space-y-6">
            <p className="text-xs font-medium tracking-[0.08em] text-[#5A5854]">
              Cà phê đặc sản · Trà Ô Long thủ công · Sài Gòn
            </p>

            <h1 className="font-serif text-[clamp(2.35rem,4vw,3.6rem)] font-semibold leading-[1.12] tracking-tight text-[#171614]">
              Hạt rang mỗi sáng, lá trà ủ chậm.
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-[#5A5854] lg:text-base">
              Từ hạt Arabica Cầu Đất rang mẻ nhỏ đến lá Ô Long Tứ Quý Bảo Lộc ủ tươi từng bình,
              mỗi ly tại Lá &amp; Hạt được pha chế theo đúng độ ngọt, độ đá và topping bạn chọn.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a
                href="#menu"
                className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#1F4D3A] px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#173B2C] whitespace-nowrap shrink-0"
              >
                <span>Khám phá thực đơn</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#space"
                className="inline-flex h-12 items-center text-sm font-medium text-[#171614] underline decoration-[#171614]/35 underline-offset-4 transition-colors duration-150 hover:decoration-[#171614] whitespace-nowrap shrink-0"
              >
                Đặt bàn tại quán
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E5E4DF] pt-5 text-xs text-[#5A5854]">
            <span className="whitespace-nowrap">Mở cửa 07:00 – 22:00</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">Quận 1 &amp; Thảo Điền</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">Giao nhanh 25 phút</span>
          </div>
        </div>

        {/* Right full-height photography */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EFEFE9] lg:aspect-auto lg:h-full lg:min-h-[460px]">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Cà phê kem muối và trà sữa ô long trân châu đường đen trên quầy đá travertine tại Lá & Hạt"
              fallbackTitle="Quầy pha chế Lá & Hạt"
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Full-width quiet facts strip below the hero split */}
      <div className="mt-12 grid grid-cols-1 gap-6 border-y border-[#E5E4DF] py-6 md:grid-cols-3 md:gap-8">
        <div>
          <p className="text-sm font-semibold text-[#171614]">01. Hạt rang trong 7 ngày</p>
          <p className="mt-1 text-sm text-[#5A5854]">
            Arabica Cầu Đất và Robusta mật ong Buôn Ma Thuột rang mới định kỳ mỗi tuần.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-[#171614]">02. Trà lá ủ mới mỗi 4 giờ</p>
          <p className="mt-1 text-sm text-[#5A5854]">
            Không dùng bột pha sẵn; lá Ô Long và lục trà Nhật được ủ nguyên lá theo mẻ nhỏ.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-[#171614]">03. Miễn phí giao từ 150.000₫</p>
          <p className="mt-1 text-sm text-[#5A5854]">
            Đóng gói tách đá riêng giữ trọn hương vị, hoặc đặt trước đến lấy tại quầy không cần chờ.
          </p>
        </div>
      </div>
    </section>
  );
}
