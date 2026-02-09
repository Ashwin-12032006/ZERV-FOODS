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
    lat: 39.85828777169613,
    lng: -104.94461963205737,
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
        firstBranch.location.coordinates.length >= 2 &&
        Number.isFinite(firstBranch.location.coordinates[1]) &&
        Number.isFinite(firstBranch.location.coordinates[0])
      ) {
        setMapCenter({
          lat: firstBranch.location.coordinates[1],
          lng: firstBranch.location.coordinates[0],
        });
      }
    }
  }, [data]);

  return (
    <section className="px-2 md:px-4 mb-20 w-full pb-16">
      <div className="flex flex-col gap-0.5 mb-10 max-w-7xl">
        <div className="font-montserrat text-3xl md:text-4xl font-black text-zinc-900 tracking-tight">
          Our Location<span className="text-red-700"> !</span>
        </div>
        <p className="font-inter text-zinc-500 text-base md:text-lg">
          Crave It. Order It. Love It.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Branch List - Scrollable (Order 2 on mobile, 1 on desktop) */}
        <div className="w-full lg:w-[40%] h-[600px] lg:h-[70vh] overflow-y-auto pr-3 custom-scrollbar flex-shrink-0 order-2 lg:order-1">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-40 bg-zinc-100 rounded-[2rem]" />
              ))}
            </div>
          ) : error ? (
            <div className="p-12 text-center bg-red-50 text-red-600 rounded-[2rem] border border-red-100 font-medium">
              Unable to load branch locations.
            </div>
          ) : !data?.data?.items ? (
            <div className="p-12 text-center bg-zinc-50 text-zinc-400 rounded-[2rem] border border-zinc-100 font-medium">
              No branch locations found.
            </div>
          ) : (
            <div className="space-y-4 pb-10 p-4">
              {data.data.items.map((branch: IBranch) => (
                <div
                  key={branch.branchId}
                  className={`group relative bg-white rounded-[1.25rem] lg:rounded-[2rem] p-4 lg:p-6 cursor-pointer transition-all duration-400 ${selectedBranchId === branch.branchId
                      ? "ring-2 ring-primary bg-primary/[0.02] shadow-2xl shadow-primary/10"
                      : "border border-zinc-100 hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-200/50"
                    }`}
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
                  <div className="flex flex-col gap-3 lg:gap-5">
                    <div className="flex items-start justify-between gap-3 lg:gap-4">
                      <div className="space-y-1 lg:space-y-1.5">
                        <h4 className="font-montserrat font-black text-base lg:text-xl text-zinc-900 group-hover:text-primary transition-colors">
                          {branch.name}
                        </h4>
                        <p className="text-xs lg:text-sm text-zinc-500 font-inter leading-relaxed">
                          {branch.address}
                        </p>
                      </div>
                      <div className={`p-2 lg:p-3 rounded-xl lg:rounded-2xl transition-all duration-300 flex-shrink-0 ${selectedBranchId === branch.branchId ? "bg-primary text-white" : "bg-zinc-50 text-zinc-400 group-hover:bg-zinc-100"
                        }`}>
                        <Store className="w-5 h-5 lg:w-6 lg:h-6" />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 lg:gap-4 pt-3 lg:pt-5 border-t border-zinc-50">
                      <a
                        href={`tel:${branch.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs lg:text-sm font-bold text-zinc-600 hover:text-primary transition-colors inline-flex items-center gap-2"
                      >
                        <Phone className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        {formatPhoneNumber(branch.phone)}
                      </a>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBranch(branch);
                          setSelectedBranchId(branch.branchId);
                          setIsModalOpen(true);
                        }}
                        className={`text-[10px] lg:text-xs font-black uppercase tracking-widest px-4 lg:px-5 py-2 lg:py-2.5 rounded-lg lg:rounded-xl transition-all ${selectedBranchId === branch.branchId
                            ? "bg-primary text-white shadow-lg shadow-primary/30"
                            : "bg-zinc-900 text-white hover:bg-black"
                          }`}
                      >
                        More Info
                      </button>
                    </div>
                  </div>

                  {selectedBranchId === branch.branchId && (
                    <div className="absolute top-4 right-4 animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map Container - Full View (Order 1 on mobile, 2 on desktop) */}
        <div className="w-full lg:w-[60%] lg:sticky lg:top-5 h-[400px] lg:h-[70vh] order-1 lg:order-2">
          <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden border border-zinc-100 shadow-2xl">
            <MapWrapper
              center={mapCenter}
              zoom={13}
              markers={data?.data?.items
                ?.filter(
                  (branch: IBranch) =>
                    branch?.location?.coordinates &&
                    branch.location.coordinates.length >= 2
                )
                .map((branch: IBranch) => ({
                  position: {
                    lat: branch.location.coordinates[1],
                    lng: branch.location.coordinates[0],
                  },
                  title: branch?.name,
                }))}
            />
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
