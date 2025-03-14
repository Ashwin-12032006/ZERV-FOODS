import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { InfoIcon, Phone } from "lucide-react";
import MoreInfoModal from "../modals/more-info-modal";
import { useState } from "react";
import { BranchService } from "@/services/branch.service";
import { useQuery } from "@tanstack/react-query";
import { IBranch } from "@/interfaces/branch.interface";
import MapWrapper from "../map-wrapper";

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
    queryFn: BranchService.getAllBranches,
  });

  useState(() => {
    if (data?.data?.items?.length > 0) {
      const firstBranch = data.data.items[0];
      if (firstBranch.location?.coordinates) {
        setMapCenter({
          lat: firstBranch.location.coordinates[1],
          lng: firstBranch.location.coordinates[0],
        });
      }
    }
  }, [data]);

  return (
    <section className="px-4 md:px-0 mb-10">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="font-montserrat text-2xl md:text-3xl font-semibold">
            Our Location<span className="text-red-700">!</span>
          </div>
          <p className="font-inter text-sm md:text-base">
            Crave It. Order It. Love It.
          </p>
        </div>

        <MapWrapper
          center={mapCenter}
          zoom={11}
          markers={data?.data?.items?.map((branch: IBranch) => ({
            position: {
              lat: branch.location.coordinates[1],
              lng: branch.location.coordinates[0],
            },
            title: branch.name,
          }))}
        />
      </div>

      <div className="my-4">
        {isLoading ? (
          <div>Loading branches...</div>
        ) : error ? (
          <div>Error loading branches</div>
        ) : !data?.data?.items ? (
          <div>No branches available</div>
        ) : (
          <div className="space-y-2">
            {data.data.items.map((branch: IBranch) => (
              <div
                key={branch._id}
                className={`bg-white rounded-lg p-4 cursor-pointer transition-all ${
                  selectedBranchId === branch._id
                    ? "border-2 border-white shadow-[0_0_15px_rgba(42,99,92,0.4)] bg-gray-50"
                    : "border border-white hover:border-primary/20"
                }`}
                onClick={() => {
                  setSelectedBranch(branch);
                  setSelectedBranchId(branch._id);
                  setMapCenter({
                    lat: branch.location.coordinates[1],
                    lng: branch.location.coordinates[0],
                  });
                }}
              >
                <div className="font-inter">
                  <div className="flex flex-col md:flex-row gap-3 items-start justify-between py-1">
                    <div className="flex flex-col min-w-[200px] md:min-w-[300px]">
                      <span className="text-base md:text-lg font-montserrat font-semibold">
                        {branch.name}
                      </span>
                      <span className="text-sm">{branch.address}</span>
                    </div>

                    <div className="text-sm md:text-base flex items-center gap-1 flex-shrink-0">
                      <Phone className="w-4 h-4 md:w-5 md:h-5" />
                      <span>{branch.phone}</span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedBranch(branch);
                        setSelectedBranchId(branch._id);
                        setMapCenter({
                          lat: branch.location.coordinates[1],
                          lng: branch.location.coordinates[0],
                        });
                        setIsModalOpen(true);
                      }}
                      className="flex items-center gap-1 border-2 py-1 px-3 border-zinc-300 h-fit rounded-lg transition-colors hover:bg-primary hover:border-transparent hover:text-white font-montserrat text-sm md:text-base flex-shrink-0"
                    >
                      <InfoIcon className="w-4 h-4 md:w-5 md:h-5" />
                      <span>More Info</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <MoreInfoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          branch={selectedBranch}
        />
      </div>
    </section>
  );
};

export default LocationSection;
