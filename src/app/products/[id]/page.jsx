import { getSingleProduct } from "@/actions/server/Product";
import ProductDetailsClient from "@/components/products/ProductDetailsClient";
import Image from "next/image";
import Link from "next/link";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { FiCheckCircle, FiRotateCcw, FiShield, FiTruck } from "react-icons/fi";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getSingleProduct(id);

  if (!product || !product.title) {
    return {
      title: "Product Not Found | Orvella",
      description: "The product you are looking for does not exist on Orvella.",
    };
  }

  const { title, description, image, brand, category } = product;

  return {
    title: `${title} | Orvella Fashion`,
    description:
      description?.slice(0, 160) ||
      "Shop premium fashion at Orvella. Quality clothing for men, women & kids with fast delivery.",
    keywords: [title, brand, category, "Orvella", "fashion Bangladesh"].filter(Boolean),
    openGraph: {
      title,
      description: description?.slice(0, 160) || "Premium quality product from Orvella.",
      url: `https://orvella-zeta.vercel.app/products/${id}`,
      siteName: "Orvella Fashion Store",
      images: [{ url: image || "https://i.ibb.co.com/bjYxg5HB/image.png", width: 1200, height: 630, alt: title }],
      type: "website",
    },
  };
}

const ProductDetailsPage = async ({ params }) => {
  const { id } = await params;
  const product = await getSingleProduct(id);

  if (!product || !product.title) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Product Not Found</h1>
        <p className="text-sm text-gray-500 mt-2 mb-6">
          The product you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-sm font-bold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const {
    title = "",
    image = "/placeholder-product.svg",
    ratings = 0,
    reviews = 0,
    price = 0,
    finalPrice,
    discount = 0,
    sold = 0,
    brand = "",
    description = "",
    category = "",
    subcategory = "",
    material = "",
    fit = "",
    sizes = [],
    colors = [],
    stock = 0,
    washCare = [],
    tags = [],
    gender = "",
    qna = [],
  } = product;

  const displayPrice =
    typeof finalPrice === "number"
      ? finalPrice
      : Math.round(price - (price * discount) / 100);

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-5 sm:py-6 lg:py-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 text-xs font-semibold">
          <ol className="flex flex-wrap items-center gap-2 text-gray-500">
            <li>
              <Link href="/" className="hover:text-[#EA580C] transition-colors">
                Home
              </Link>
            </li>
            <li className="text-gray-300">/</li>
            <li>
              <Link href="/products" className="hover:text-[#EA580C] transition-colors">
                Products
              </Link>
            </li>
            <li className="text-gray-300">/</li>
            <li className="text-gray-900 dark:text-white truncate max-w-[240px] sm:max-w-md">
              {title}
            </li>
          </ol>
        </nav>

        {/* Main Product Panel */}
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-10 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 shadow-xs p-3.5 sm:p-6 lg:p-8">
          {/* Left: Product Image */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/2] sm:aspect-[4/3] w-full rounded-xl overflow-hidden bg-gray-100 dark:bg-[#1C1F26]">
              <Image
                src={image || "/placeholder-product.svg"}
                alt={title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                unoptimized={/^https?:\/\//i.test(image || "")}
                className="object-cover object-center"
                priority
              />
              {discount > 0 && (
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-bold shadow-sm">
                  -{discount}% OFF
                </span>
              )}
            </div>

            {/* Compact Trust Strip */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              <div className="flex flex-col items-center text-center p-2 sm:p-3 rounded-xl bg-orange-50/60 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                <FiTruck className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] mb-1" />
                <span className="text-[10px] sm:text-[11px] font-bold text-gray-800 dark:text-gray-200 leading-tight">
                  Free over ৳5,000
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-2 sm:p-3 rounded-xl bg-orange-50/60 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                <FiShield className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] mb-1" />
                <span className="text-[10px] sm:text-[11px] font-bold text-gray-800 dark:text-gray-200 leading-tight">
                  Secure Payment
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-2 sm:p-3 rounded-xl bg-orange-50/60 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                <FiRotateCcw className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] mb-1" />
                <span className="text-[10px] sm:text-[11px] font-bold text-gray-800 dark:text-gray-200 leading-tight">
                  7-Day Returns
                </span>
              </div>
            </div>
          </div>

          {/* Right: Info & Interactive Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {brand && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                  {brand}
                </span>
              )}
              {(brand && (category || subcategory)) && (
                <span className="text-gray-300">&bull;</span>
              )}
              <span className="text-xs font-medium text-gray-500">
                {[category, subcategory].filter(Boolean).join(" / ")}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-snug mb-2.5">
              {title}
            </h1>

            {/* Ratings */}
            <div className="flex flex-wrap items-center gap-2.5 pb-4 mb-4 border-b border-gray-100 dark:border-white/10 text-xs sm:text-sm">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => {
                  const starValue = i + 1;
                  if (ratings >= starValue) {
                    return <FaStar key={i} className="text-[#F97316]" />;
                  }
                  if (ratings >= starValue - 0.5) {
                    return <FaStarHalfAlt key={i} className="text-[#F97316]" />;
                  }
                  return <FaRegStar key={i} className="text-gray-300" />;
                })}
              </div>
              <span className="font-bold text-gray-900 dark:text-white">{ratings}</span>
              <span className="text-gray-400">({reviews} reviews)</span>
              <span className="text-gray-300 dark:text-white/20">|</span>
              <span className="font-semibold text-gray-600 dark:text-gray-300">{sold}+ sold</span>
            </div>

            {/* Price & Stock */}
            <div className="mb-5">
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  ৳{displayPrice.toLocaleString()}
                </span>
                {discount > 0 && (
                  <span className="text-base text-gray-400 line-through font-medium">
                    ৳{price.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                {discount > 0 && (
                  <span className="text-xs font-bold text-[#EA580C]">
                    Save ৳{(price - displayPrice).toLocaleString()} ({discount}% off)
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${
                    stock > 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  <FiCheckCircle className="w-3.5 h-3.5" />
                  {stock > 0 ? "In Stock" : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Interactive Controls */}
            <ProductDetailsClient
              product={product}
              colors={colors}
              sizes={sizes}
              stock={stock}
            />

            {/* Description & Specs */}
            <div className="border-t border-gray-100 dark:border-white/10 mt-6 pt-5 space-y-5">
              {description && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-1.5">
                    Description
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                    {description}
                  </p>
                </div>
              )}

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-2">
                  Specifications
                </h2>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
                  {[
                    ["Material", material],
                    ["Fit", fit],
                    ["Gender", gender],
                    ["Brand", brand],
                  ]
                    .filter(([, val]) => Boolean(val))
                    .map(([label, val]) => (
                      <div
                        key={label}
                        className="flex justify-between py-1.5 border-b border-gray-100 dark:border-white/10"
                      >
                        <span className="text-gray-500 dark:text-gray-400">{label}</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{val}</span>
                      </div>
                    ))}
                </div>
              </div>

              {washCare.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-1.5">
                    Care Instructions
                  </h2>
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                    {washCare.map((instruction, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#EA580C] font-bold">&bull;</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {qna.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-2">
                    Q &amp; A
                  </h2>
                  <div className="space-y-2.5">
                    {qna.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-gray-200/80 dark:border-white/10 p-3.5 bg-gray-50/50 dark:bg-white/[0.04]"
                      >
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          {item.question}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/[0.08] text-gray-600 dark:text-gray-300 text-[11px] font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetailsPage;
