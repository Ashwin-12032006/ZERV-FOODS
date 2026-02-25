"use client";

import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
import { InfoIcon, Store, Phone } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import MapWrapper from "../map-wrapper";
import MoreInfoModal from "../modals/more-info-modal";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";
import { toast } from "sonner";

import { useWebsiteConfig } from "@/context/webconfig-context";

const LocationSection = () => {
  const { config } = useWebsiteConfig();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState({
    lat: 11.0168,
    lng: 76.9558,
  });
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');

  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
  });

  // Calculate distance using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  const handleRequestLocation = () => {
    if (!("geolocation" in navigator)) {
      console.error("Geolocation not supported");
      return;
    }

    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationStatus('granted');
      },
      (error) => {
        console.warn("Geolocation error code:", error.code);
        console.warn("Geolocation error message:", error.message);

        // Handle specific error codes if needed
        if (error.code === error.PERMISSION_DENIED) {
          console.log("User denied location access");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          console.log("Location information is unavailable");
        } else if (error.code === error.TIMEOUT) {
          console.log("Location request timed out");
        }

        setLocationStatus('denied');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000, // Increased timeout from 5s to 10s
        maximumAge: 0
      }
    );
  };

  // Get user location on mount
  useEffect(() => {
    handleRequestLocation();
  }, []);

  // Prepare & sort branches with calculated distances
  const sortedBranches = useMemo(() => {
    const branchesWithDistance = data?.data?.items?.map((branch: IBranch) => {
      let distance = null;
      if (userLocation && branch.location?.coordinates && branch.location.coordinates.length >= 2) {
        distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          branch.location.coordinates[1],
          branch.location.coordinates[0]
        );
      }
      return { ...branch, distance };
    }) || [];

    return [...branchesWithDistance].sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
  }, [data, userLocation]);

  useEffect(() => {
    if (sortedBranches.length > 0) {
      const firstBranch = sortedBranches[0];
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
  }, [sortedBranches]);

  return (
    <section className="px-[5%] w-full py-2 md:pt-20 bg-white overflow-hidden">
      {/* Compact container: Max-width 1400px for perfection */}
      <div className="flex flex-col gap-6 lg:gap-8 max-w-full mx-auto">

        {/* Compact Headline: Fixed 32px size */}
        <h2
          className="text-[32px] font-semibold text-black leading-tight w-full mt-12 md:mt-0"
          style={{ fontFamily: '"Graphik Trial", sans-serif' }}
        >
          Our Branches
        </h2>

        <div className="flex flex-col-reverse lg:flex-row gap-6 lg:gap-8 items-start">

          {/* Branch List Container: flex-1, no border, clean scroll */}
          <div
            className="w-full lg:flex-1 flex-shrink-0 h-auto max-h-[500px] lg:h-[750px] overflow-y-auto pr-1 scrollbar-hide"
            style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
          >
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
                {sortedBranches.map((branch: IBranch & { distance: number | null }, index: number) => {
                  const isSelected = selectedBranchId === branch.branchId;
                  const isNearest = index === 0;

                  return (
                    <div
                      key={branch.branchId}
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
                      className={`
                        flex flex-col cursor-pointer transition-all duration-300 rounded-[16px] overflow-hidden border-2
                        ${isSelected ? "shadow-md bg-white" : "border-[#E5E5E5] hover:shadow-sm bg-[#F9F9F9]"}
                      `}
                      style={{
                        borderColor: isSelected ? (config.theme.primary || '#14A842') : undefined
                      }}
                    >
                      {/* Nearest Banner */}
                      {isNearest && (
                        <div
                          className="w-[calc(100%+6px)] h-[42px] flex items-center px-6 gap-2.5 shrink-0 -mt-[3px] -mx-[3px] relative z-20 rounded-t-[14px]"
                          style={{ backgroundColor: config.theme.primary || '#14A842' }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="text-white text-[13px] lg:text-[14px] font-medium leading-none" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>
                            Nearest available outlet
                          </span>
                        </div>
                      )}

                      {/* Branch Card body */}
                      <div className={`w-full py-[18px] px-6 flex items-center ${isSelected ? "bg-white" : "bg-transparent"}`}>
                        <div className="flex justify-between items-center w-full lg:pr-[12px]">
                          <div className="flex flex-col gap-1.5 lg:gap-2 w-full">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 w-full">
                              <h3 className="text-[16px] lg:text-[17px] font-medium text-black leading-tight" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>
                                {branch.name}, Coimbatore
                              </h3>

                              {/* <div className="w-[52px] lg:w-[56px] h-6 lg:h-[26px] bg-[#14A842] rounded-full flex-shrink-0 flex items-center justify-center gap-[4px] lg:gap-[6px]">
                                <span className="text-white text-[10px] lg:text-[11px] font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>4.0</span>
                                <svg width="10" height="10" viewBox="0 0 17 17" fill="white" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M8.5 1L10.5 6.5H16L11.5 9.5L13.5 14.5L8.5 11.5L3.5 14.5L5.5 9.5L1 6.5H6.5L8.5 1Z" />
                                </svg>
                              </div> */}
                            </div>

                            <div className="flex items-center gap-4 lg:gap-5">
                              {/* <div className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 lg:w-4 lg:h-4" viewBox="0 0 24 24" fill="none" stroke="#727272" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="12" cy="12" r="10" />
                                  <polyline points="12 6 12 12 16 14" />
                                </svg>
                                <span className="text-[#727272] text-[11px] lg:text-[12px]" style={{ fontFamily: 'Inter, sans-serif' }}>25-45 mins</span>
                              </div> */}
                              <div className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 lg:w-4 lg:h-4" viewBox="0 0 24 24" fill="none" stroke="#727272" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                  <circle cx="12" cy="10" r="3" />
                                </svg>
                                {branch.distance ? (
                                  <span className="text-[#727272] text-[11px] lg:text-[12px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                                    {branch.distance.toFixed(1)} km
                                  </span>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (locationStatus === 'denied') {
                                        toast.info("Location access is blocked. Please allow it in your browser settings (click the lock icon in the address bar) and refresh the page to enable location.");
                                      } else {
                                        handleRequestLocation();
                                      }
                                    }}
                                    className="hover:opacity-80 text-[11px] lg:text-[12px] font-medium underline underline-offset-2 transition-colors text-left"
                                    style={{
                                      fontFamily: 'Inter, sans-serif',
                                      color: config.theme.primary || '#14A842'
                                    }}
                                  >
                                    {locationStatus === 'requesting' ? "Requesting..." : "Allow location access to show closest branches"}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            )}
          </div>

          {/* Map Container: 55% width, Balanced height, 27.6px Radius */}
          <div className="w-full lg:w-[55%] h-[500px] lg:h-[750px] relative lg:sticky lg:top-5">
            <div className="relative h-full w-full rounded-[20px] md:rounded-[47.6px] overflow-hidden border-2 shadow-lg" style={{
              borderColor: config.theme.primary || '#14A842'
            }}>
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
