"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, EffectFade } from "swiper/modules";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const SLIDES = [
  {
    img: "/assets/image1.jpg",
    eyebrow: "New Season 2026 • Up to 25% Off",
    titleTop: "Made for Your",
    titleAccent: "Everyday Look.",
    subtitle: "Elevated essentials crafted for effortless comfort and daily confidence.",
    ctaHref: "/products",
    ctaLabel: "Shop Collection",
    secondaryHref: "/men",
    secondaryLabel: "Men Wear",
  },
  {
    img: "/assets/image2.jpg",
    eyebrow: "Ladies Edit • Fresh Silhouettes",
    titleTop: "Style You'll",
    titleAccent: "Love to Wear.",
    subtitle: "Refined cuts, breathable fabrics, and modern tones for every occasion.",
    ctaHref: "/ladies",
    ctaLabel: "Explore Ladies",
    secondaryHref: "/products",
    secondaryLabel: "All Products",
  },
  {
    img: "/assets/image3.jpg",
    eyebrow: "Kids Collection • Soft & Durable",
    titleTop: "Made for Moments",
    titleAccent: "That Matter.",
    subtitle: "Play-ready pieces designed to stay soft, bright, and comfortable all day.",
    ctaHref: "/kids",
    ctaLabel: "Shop Kids",
    secondaryHref: "/products",
    secondaryLabel: "All Products",
  },
  {
    img: "/assets/image4.jpg",
    eyebrow: "Curated Wardrobe • Limited Drop",
    titleTop: "Curated Style,",
    titleAccent: "Effortless Living.",
    subtitle: "Thoughtfully selected seasonal pieces built to mix, match, and last.",
    ctaHref: "/products",
    ctaLabel: "Browse Drops",
    secondaryHref: "/about",
    secondaryLabel: "Our Story",
  },
  {
    img: "/assets/image5.jpg",
    eyebrow: "Signature Selection • Best Sellers",
    titleTop: "Dress With",
    titleAccent: "Attitude.",
    subtitle: "Discover customer-favorite staples with fast nationwide delivery.",
    ctaHref: "/products",
    ctaLabel: "Shop Now",
    secondaryHref: "/contact",
    secondaryLabel: "Contact Us",
  },
];

const Hero = () => {
  return (
    <div className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 pt-4 sm:pt-6 pb-2">
      <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-[0_24px_64px_-24px_rgba(0,0,0,0.3)] group/hero">
        <Swiper
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          speed={700}
          navigation={{
            prevEl: ".orvella-hero-prev",
            nextEl: ".orvella-hero-next",
          }}
          pagination={{
            el: ".orvella-hero-pagination",
            clickable: true,
            renderBullet: (_, className) =>
              `<span class="${className} !h-1.5 !rounded-full !transition-all !duration-300"></span>`,
          }}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          modules={[Navigation, Pagination, Autoplay, EffectFade]}
          className="w-full"
        >
          {SLIDES.map((slide, index) => (
            <SwiperSlide key={slide.img}>
              <div className="relative h-[300px] min-[380px]:h-[320px] sm:h-[360px] md:h-[400px] lg:h-[525px] xl:h-[550px] w-full bg-[#0F1114]">
                <Image
                  src={slide.img}
                  alt={`${slide.titleTop} ${slide.titleAccent}`}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  preload={index === 0}
                  sizes="(max-width: 768px) 100vw, 1280px"
                  className="object-cover object-[center_25%]"
                />

                {/* Editorial Dark Scrim */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/15" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                {/* Left-Aligned Content */}
                <div className="relative z-10 h-full flex flex-col justify-end md:justify-center px-4 sm:px-10 lg:px-16 pb-12 sm:pb-14 md:pb-8 max-w-2xl">
                  <div className="flex items-center gap-2 mb-2.5 sm:mb-4">
                    <span className="h-[2px] w-5 sm:w-7 bg-gradient-to-r from-[#F97316] to-[#EA580C] shrink-0" />
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#FB923C] truncate">
                      {slide.eyebrow}
                    </span>
                  </div>

                  <h1 className="text-[26px] min-[380px]:text-3xl sm:text-5xl lg:text-[58px] font-extrabold text-white tracking-[-0.03em] leading-[1.06] mb-2.5 sm:mb-4">
                    {slide.titleTop}
                    <br />
                    <span className="bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                      {slide.titleAccent}
                    </span>
                  </h1>

                  <p className="text-xs min-[380px]:text-[13px] sm:text-base text-gray-200 leading-relaxed max-w-md mb-4 sm:mb-7">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-nowrap items-center gap-2 sm:gap-3">
                    <Link
                      href={slide.ctaHref}
                      className="group/btn inline-flex items-center justify-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 min-[380px]:px-4 sm:px-5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[11.5px] min-[380px]:text-xs sm:text-[13px] font-bold whitespace-nowrap shrink-0 shadow-md shadow-orange-500/25 transition-all duration-200"
                    >
                      {slide.ctaLabel}
                      <FiArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>

                    <Link
                      href={slide.secondaryHref}
                      className="inline-flex items-center justify-center h-9 sm:h-10 px-3 min-[380px]:px-3.5 sm:px-5 rounded-full bg-white/12 hover:bg-white/22 border border-white/30 text-white text-[11.5px] min-[380px]:text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 backdrop-blur-sm transition-all duration-200"
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Bottom Controls Bar */}
        <div className="pointer-events-none absolute bottom-4 sm:bottom-5 left-4 right-4 sm:left-10 sm:right-10 lg:left-16 lg:right-16 z-20 flex items-center justify-between">
          <div className="orvella-hero-pagination pointer-events-auto flex items-center gap-2 [&_.swiper-pagination-bullet]:!w-2 [&_.swiper-pagination-bullet]:!bg-white/45 [&_.swiper-pagination-bullet]:!opacity-100 [&_.swiper-pagination-bullet]:!m-0 [&_.swiper-pagination-bullet-active]:!w-8 [&_.swiper-pagination-bullet-active]:!bg-gradient-to-r [&_.swiper-pagination-bullet-active]:!from-[#F97316] [&_.swiper-pagination-bullet-active]:!to-[#EA580C]" />

          <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              aria-label="Previous slide"
              className="orvella-hero-prev h-9 w-9 rounded-full bg-white/12 hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] border border-white/25 hover:border-transparent text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              className="orvella-hero-next h-9 w-9 rounded-full bg-white/12 hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] border border-white/25 hover:border-transparent text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
