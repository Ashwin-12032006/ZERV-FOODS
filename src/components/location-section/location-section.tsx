import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { InfoIcon, PhoneCall } from "lucide-react";
import MoreInfoModal from "../modals/more-info-modal";
import { useState } from "react";

const LocationSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <section className="px-4 md:px-0">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h4 className="font-montserrat text-2xl font-semibold">
            We’re Here<span className="text-red-700">!</span>
          </h4>
          <p className="font-inter text-base">Crave It. Order It. Love It.</p>
        </div>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d42407.81655406818!2d-86.77766844889118!3d36.15065208874243!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8864688664480277%3A0x91ffc7cb5291f1c6!2sShelby%20Park!5e1!3m2!1sen!2sus!4v1738772204785!5m2!1sen!2sus"
          width="100%"
          height="200"
          style={{ border: 0, borderRadius: 10 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="py-4">
        <Accordion className="space-y-2" type="single" collapsible>
          <AccordionItem className="bg-white rounded-lg" value="item-1">
            <AccordionTrigger className="font-montserrat text-lg">
              US Downtown
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex justify-between border-t border-zinc-300 py-2">
                <div className="flex flex-col">
                  <span className="text-lg">The Taste of Italy</span>
                  <span className="text-sm">
                    123 Main Street, Chicago, IL 60601, United States
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <PhoneCall />
                  <span>+1 (555) 123-4567</span>
                </div>

                <>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-1 border-2 border-zinc-300 px-3 py-2 rounded-lg transition-colors hover:bg-[#2A635C] hover:text-white"
                  >
                    <InfoIcon />
                    <span>More Info</span>
                  </button>

                  <MoreInfoModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                  />
                </>
              </div>
              <div className="flex justify-between border-t border-zinc-300 py-2">
                <div className="flex flex-col">
                  <span className="text-lg">The Taste of Italy</span>
                  <span className="text-sm">
                    123 Main Street, Chicago, IL 60601, United States
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <PhoneCall />
                  <span>+1 (555) 123-4567</span>
                </div>

                <div className="flex items-center gap-1 border-2 border-zinc-300 px-3 py-2 rounded-lg">
                  <InfoIcon />
                  <span>More Info</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <Accordion className="space-y-2" type="single" collapsible>
          <AccordionItem className="bg-white rounded-lg" value="item-1">
            <AccordionTrigger className="font-montserrat text-lg">
              Suburbs
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex justify-between border-t border-zinc-300 py-2">
                <div className="flex flex-col">
                  <span className="text-lg">The Taste of Italy</span>
                  <span className="text-sm">
                    123 Main Street, Chicago, IL 60601, United States
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <PhoneCall />
                  <span>+1 (555) 123-4567</span>
                </div>

                <div className="flex items-center gap-1 border-2 border-zinc-300 px-3 py-2 rounded-lg">
                  <InfoIcon />
                  <span>More Info</span>
                </div>
              </div>
              <div className="flex justify-between border-t border-zinc-300 py-2">
                <div className="flex flex-col">
                  <span className="text-lg">The Taste of Italy</span>
                  <span className="text-sm">
                    123 Main Street, Chicago, IL 60601, United States
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <PhoneCall />
                  <span>+1 (555) 123-4567</span>
                </div>

                <div className="flex items-center gap-1 border-2 border-zinc-300 px-3 py-2 rounded-lg">
                  <InfoIcon />
                  <span>More Info</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
};

export default LocationSection;
