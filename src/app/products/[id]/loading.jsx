const Loading = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-0 py-6 lg:py-8">
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 p-4 sm:p-6 lg:p-8 animate-pulse">
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[3/2] sm:aspect-[4/3] w-full rounded-xl bg-gray-200 dark:bg-white/10" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 rounded-xl bg-gray-200 dark:bg-white/10" />
            <div className="h-14 rounded-xl bg-gray-200 dark:bg-white/10" />
            <div className="h-14 rounded-xl bg-gray-200 dark:bg-white/10" />
          </div>
        </div>
        <div className="lg:col-span-6 space-y-4">
          <div className="h-4 w-32 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="h-8 w-3/4 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="h-5 w-48 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="h-9 w-40 bg-gray-200 dark:bg-white/10 rounded" />
          <div className="flex gap-2 pt-2">
            <div className="h-9 w-16 bg-gray-200 dark:bg-white/10 rounded-lg" />
            <div className="h-9 w-16 bg-gray-200 dark:bg-white/10 rounded-lg" />
            <div className="h-9 w-16 bg-gray-200 dark:bg-white/10 rounded-lg" />
          </div>
          <div className="flex gap-2.5 pt-2">
            <div className="flex-1 h-11 bg-gray-200 dark:bg-white/10 rounded-xl" />
            <div className="w-11 h-11 bg-gray-200 dark:bg-white/10 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Loading;
