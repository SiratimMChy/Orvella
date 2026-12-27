import { FiRotateCcw, FiShield, FiTruck } from "react-icons/fi";

export const ProductTrustStrip = () => (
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
);

export const ProductSpecsSection = ({
  description,
  material,
  fit,
  gender,
  brand,
  washCare = [],
  qna = [],
  tags = [],
}) => {
  const specs = [
    ["Material", material],
    ["Fit", fit],
    ["Gender", gender],
    ["Brand", brand],
  ].filter(([, val]) => Boolean(val));

  return (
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

      {specs.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-2">
            Specifications
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
            {specs.map(([label, val]) => (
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
      )}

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
  );
};
