import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

const CATEGORIES = [
  {
    title: "Men Wear",
    subtitle: "Shirts, layers & staples",
    path: "/men",
    image: "/assets/image1.jpg",
    spanClass: "col-span-2 sm:col-span-1",
    objectPos: "object-[center_20%]",
  },
  {
    title: "Ladies Wear",
    subtitle: "Refined seasonal edits",
    path: "/ladies",
    image: "/assets/image2.jpg",
    spanClass: "col-span-1",
    objectPos: "object-[center_20%]",
  },
  {
    title: "Kids Wear",
    subtitle: "Soft & playful styles",
    path: "/kids",
    image: "/assets/image3.jpg",
    spanClass: "col-span-1",
    objectPos: "object-[center_20%]",
  },
];

const CategoryCards = () => {
  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-7xl mx-auto">
        {/* Compact Masthead */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 lg:mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-[2px] w-6 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">
                Shop by Category
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em] leading-tight">
              Dress for every{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                chapter.
              </span>
            </h2>
          </div>

          <Link
            href="/products"
            className="group inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-200 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors w-fit"
          >
            <span className="border-b border-gray-800 dark:border-gray-400 group-hover:border-[#EA580C] dark:group-hover:border-[#FB923C] pb-0.5 transition-colors">
              View All
            </span>
            <FiArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Sleek Compact Category Banners */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.path}
              href={cat.path}
              className={`${cat.spanClass} group relative rounded-xl overflow-hidden bg-[#0F1114] h-[160px] min-[380px]:h-[175px] sm:h-[225px] lg:h-[270px] block shadow-sm hover:shadow-lg transition-shadow duration-300`}
            >
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                loading={cat.image === "/assets/image1.jpg" ? "eager" : "lazy"}
                sizes="(max-width: 640px) 100vw, 33vw"
                className={`object-cover ${cat.objectPos} transition-transform duration-500 ease-out group-hover:scale-105`}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />

              <div className="absolute bottom-0 left-0 right-0 z-10 p-2.5 min-[380px]:p-3.5 sm:p-4 lg:p-5 flex items-end justify-between gap-1.5 sm:gap-2">
                <div className="min-w-0">
                  <h3 className="text-[13px] min-[380px]:text-[15px] sm:text-lg lg:text-xl font-extrabold text-white tracking-tight leading-tight truncate">
                    {cat.title}
                  </h3>
                  <p className="hidden sm:block text-[11.5px] text-gray-200 mt-0.5 truncate">
                    {cat.subtitle}
                  </p>
                </div>

                <span className="shrink-0 h-6 w-6 min-[380px]:h-7 min-[380px]:w-7 sm:h-8 sm:w-8 rounded-full bg-white text-gray-900 group-hover:bg-gradient-to-r group-hover:from-[#F97316] group-hover:to-[#EA580C] group-hover:text-white flex items-center justify-center transition-all duration-200">
                  <FiArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryCards;
