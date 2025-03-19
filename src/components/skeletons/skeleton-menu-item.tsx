const SkeletonMenuItem = () => {
  return (
    <div className="bg-white rounded-lg flex items-center justify-between gap-1 max-w-[500px] md:max-w-[600px] max-h-[180px] p-3 animate-pulse">
      <div className="flex flex-col gap-3 flex-1">
        <div className="h-6 bg-gray-200 rounded-lg w-3/4"></div>
        <div className="h-6 bg-gray-200 rounded-lg w-1/4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded-lg w-full"></div>
          <div className="h-4 bg-gray-200 rounded-lg w-4/5"></div>
        </div>
      </div>
      <div className="relative">
        <div className="aspect-square flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[120px] md:min-h-[120px] rounded-lg bg-gray-200" />
      </div>
    </div>
  );
};

export default SkeletonMenuItem;
