"use client";

import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
import { InfoIcon, Store, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import MapWrapper from "../map-wrapper";
import MoreInfoModal from "../modals/more-info-modal";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";

const LocationSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState({
    lat: 11.0168,
    lng: 76.9558,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
  });

  useEffect(() => {
    if (data?.data?.items && data.data.items.length > 0) {
      const firstBranch = data.data.items[0];
      setSelectedBranch(firstBranch);
      setSelectedBranchId(firstBranch.branchId);

      if (
        firstBranch.location?.coordinates &&
        firstBranch.location.coordinates.length >= 2
      ) {
        setMapCenter({
          lat: firstBranch.location.coordinates[1],
          lng: firstBranch.location.coordinates[0],
        });
      }
    }
  }, [data]);

  return (
    <section className="px-6 md:px-[60px] mb-20 w-full pb-16 bg-white overflow-hidden">
      {/* Compact container: Max-width 1400px for perfection */}
      <div className="flex flex-col gap-6 lg:gap-8 max-w-[1400px] mx-auto">

        {/* Compact Headline: Fixed 32px size */}
        <h2
          className="text-[32px] font-semibold text-black leading-tight w-full"
          style={{ fontFamily: '"Graphik Trial", sans-serif' }}
        >
          Our Branches
        </h2>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">

          {/* Branch List Container: flex-1, no border, clean scroll */}
          <div className="w-full lg:flex-1 flex-shrink-0 h-[500px] lg:h-[700px] overflow-y-auto pr-1 custom-scrollbar">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-zinc-50 rounded-[12px]" />
                ))}
              </div>
            ) : error ? (
              <div className="p-10 text-center text-red-500 font-medium text-base">Unable to load branches.</div>
            ) : (
              <div className="flex flex-col gap-5 pt-1">
                {data?.data?.items.map((branch: IBranch, index: number) => (
                  <div key={branch.branchId} className="flex flex-col">

                    {/* Nearest Banner: Matches Card Width */}
                    {index === 0 && (
                      <div className="w-full h-[40px] bg-[#14A842] rounded-t-[16px] flex items-center px-6 gap-2.5 shadow-sm relative z-10">
                        {/* typcn:flash icon */}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="text-white text-[13px] lg:text-[14px] font-medium leading-none" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>
                          Nearest available outlet
                        </span>
                      </div>
                    )}

                    {/* Branch Card: Clean White Look */}
                    <div
                      className={`w-full min-h-[80px] py-5 bg-[#F9F9F9] border border-[#E5E5E5] flex items-center px-6 cursor-pointer transition-all duration-300 ${index === 0 ? "rounded-b-[16px] border-t-0" : "rounded-[16px]"
                        } ${selectedBranchId === branch.branchId ? "ring-[2px] ring-[#14A842] shadow-md bg-white" : "hover:border-[#14A842]/50 hover:shadow-sm"}`}
                      onClick={() => {
                        setSelectedBranch(branch);
                        setSelectedBranchId(branch.branchId);
                        if (branch.location?.coordinates) {
                          setMapCenter({
                            lat: branch.location.coordinates[1],
                            lng: branch.location.coordinates[0],
                          });
                        }
                      }}
                    >
                      <div className="flex justify-between items-center w-full lg:pr-[12px]">
                        <div className="flex flex-col gap-2 lg:gap-[8px] w-full">
                          {/* Branch Name Row: Reduced to 18px */}
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
                            <h3 className="text-[16px] lg:text-[18px] font-medium text-black leading-tight" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>
                              {branch.name} , Coimbatore
                            </h3>

                            {/* Rating Badge: Scaled down */}
                            <div className="w-[56px] lg:w-[60px] h-[26px] lg:h-[28px] bg-[#14A842] rounded-full flex-shrink-0 flex items-center justify-center gap-[6.33px]">
                              <span className="text-white text-[11px] lg:text-[12px] font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>4.0</span>
                              <svg width="11" height="11" viewBox="0 0 17 17" fill="white" xmlns="http://www.w3.org/2000/svg">
                                <path d="M8.5 1L10.5 6.5H16L11.5 9.5L13.5 14.5L8.5 11.5L3.5 14.5L5.5 9.5L1 6.5H6.5L8.5 1Z" />
                              </svg>
                            </div>
                          </div>

                          {/* Meta Row: Reduced to 12px text */}
                          <div className="flex items-center gap-4 lg:gap-[20px]">
                            <div className="flex items-center gap-1.5 lg:gap-[8px]">
                              <svg className="w-3.5 h-3.5 lg:w-[16px] lg:h-[16px]" viewBox="0 0 24 24" fill="none" stroke="#727272" strokeWidth="1.38" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                              </svg>
                              <span className="text-[#727272] text-[11px] lg:text-[12px]" style={{ fontFamily: 'Inter, sans-serif' }}>25-45 mins</span>
                            </div>
                            <div className="flex items-center gap-1.5 lg:gap-[8px]">
                              <svg className="w-3.5 h-3.5 lg:w-[16px] lg:h-[16px]" viewBox="0 0 24 24" fill="none" stroke="#727272" strokeWidth="1.38" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              <span className="text-[#727272] text-[11px] lg:text-[12px]" style={{ fontFamily: 'Inter, sans-serif' }}>1.5 km</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Map Container: 55% width, Fixed 750px height, 27.6px Radius */}
          <div className="w-full lg:w-[55%] h-[350px] lg:h-[750px] relative lg:sticky lg:top-5">
            <div className="relative h-full w-full rounded-[27.6px] overflow-hidden border border-[#EEEEEE] shadow-lg">
              <MapWrapper
                center={mapCenter}
                zoom={13}
                markers={data?.data?.items
                  ?.filter((b: IBranch) => b?.location?.coordinates?.length >= 2)
                  .map((b: IBranch) => ({
                    position: { lat: b.location.coordinates[1], lng: b.location.coordinates[0] },
                    title: b.name,
                  }))}
              />
              <div className="absolute inset-0 pointer-events-none bg-black/5" />
            </div>
          </div>
        </div>
      </div>

      <MoreInfoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        branch={selectedBranch}
      />
    </section>
  );
};

export default LocationSection;
