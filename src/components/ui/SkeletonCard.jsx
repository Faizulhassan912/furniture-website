function SkeletonCard() {
  return (
    <div className="bg-white rounded-[20px] overflow-hidden shadow-sm animate-pulse border border-[#E0F2FE] flex flex-col h-full">
      <div className="w-full aspect-square bg-[#F0F9FF] flex items-center justify-center">
        <svg className="w-10 h-10 text-[#E0F2FE]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <div className="p-3 md:p-[14px] space-y-2.5 flex-1 flex flex-col">
        <div className="h-2.5 bg-[#E0F2FE] w-1/3 rounded-full" />
        <div className="h-4 bg-[#E0F2FE] w-4/5 rounded-full" />
        <div className="mt-auto pt-2 flex items-center justify-between">
          <div className="h-4 bg-[#E0F2FE] w-20 rounded-full" />
          <div className="flex gap-2">
            <div className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-[#F0F9FF]" />
            <div className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-[#F0F9FF]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SkeletonCard;
