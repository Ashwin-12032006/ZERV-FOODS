import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { InfoIcon, Phone, PhoneCall } from "lucide-react";
import MoreInfoModal from "../modals/more-info-modal";
import { useState } from "react";
import { BranchService } from "@/services/branch.service";
import { useQuery } from "@tanstack/react-query";
import { IBranch } from "@/interfaces/branch.interface";

const LocationSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: BranchService.getAllBranches,
  });

  console.log("Branch Data is", data);

  return (
    <section className="px-4 md:px-0">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="font-montserrat text-2xl md:text-3xl font-semibold">
            Our Location<span className="text-red-700">!</span>
          </div>
          <p className="font-inter text-sm md:text-base">
            Crave It. Order It. Love It.
          </p>
        </div>

        <iframe
          src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d24313.68265479604!2d-104.94461963205737!3d39.85828777169613!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1741857535880!5m2!1sen!2sin"
          width="100%"
          height="200"
          style={{ border: 0, borderRadius: 10 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="py-4">
        {isLoading ? (
          <div>Loading branches...</div>
        ) : error ? (
          <div>Error loading branches</div>
        ) : (
          data?.data?.items?.map((branch: IBranch) => (
            <Accordion
              key={branch._id}
              className="space-y-2 mb-2"
              type="single"
              collapsible
            >
              <AccordionItem className="bg-white rounded-lg" value="item-1">
                <AccordionTrigger className="font-montserrat text-lg">
                  {branch.name}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="px-4 font-inter">
                    <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between border-t border-zinc-300 py-4">
                      <div className="flex flex-col">
                        <span className="text-base md:text-lg font-montserrat font-semibold">
                          {branch.name}
                        </span>
                        <span className="text-sm">{branch.address}</span>
                      </div>

                      <div className="text-sm md:text-base flex items-center gap-1">
                        <Phone className="w-4 h-4 md:w-5 md:h-5" />
                        <span>{branch.phone}</span>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedBranch(branch);
                          setIsModalOpen(true);
                        }}
                        className="flex items-center gap-1 border-2 py-1 px-3 border-zinc-300 h-fit rounded-lg transition-colors hover:bg-primary hover:border-transparent hover:text-white font-montserrat text-sm md:text-base"
                      >
                        <InfoIcon className="w-4 h-4 md:w-5 md:h-5" />
                        <span>More Info</span>
                      </button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ))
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
