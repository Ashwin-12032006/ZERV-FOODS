"use client";
import React, { useState, useRef, useEffect } from "react";
import moment from "moment";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import { MailService } from "@/services/mail.service";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check } from "lucide-react";
import { toast } from "sonner";

const CateringForm: React.FC = () => {
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">(
    "pickup"
  );
  const today = moment().format("YYYY-MM-DD");
  const [branch, setBranch] = useState("");
  const [notes, setNotes] = useState("");
  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
  });
  const [branchPopoverOpen, setBranchPopoverOpen] = useState(false);
  const [deliveryPopoverOpen, setDeliveryPopoverOpen] = useState(false);
  const initialFormState = {
    name: "",
    email: "",
    phone: "",
    guests: 1,
    orderItems: "",
    eventDate: today,
    address: "",
  };
  const [formState, setFormState] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  type RefKeys = "branch" | "name" | "email" | "phone" | "guests" | "orderItems" | "eventDate" | "address";
  const refs: Record<RefKeys, React.RefObject<any>> = {
    branch: useRef<HTMLDivElement>(null),
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    guests: useRef<HTMLInputElement>(null),
    orderItems: useRef<HTMLTextAreaElement>(null),
    eventDate: useRef<HTMLInputElement>(null),
    address: useRef<HTMLTextAreaElement>(null),
  };
  const selectedBranchObj = data?.data?.items?.find(
    (b: any) => b.branchId === branch
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: name === "guests" ? Number(value) : value,
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!branch) newErrors.branch = "Branch is required.";
    if (!formState.name) newErrors.name = "Name is required.";
    if (!formState.email) newErrors.email = "Email is required.";
    if (!formState.phone) newErrors.phone = "Phone number is required.";
    if (!formState.guests || formState.guests < 1) newErrors.guests = "Number of guests must be at least 1.";
    if (!formState.orderItems) newErrors.orderItems = "Order items are required.";
    if (!formState.eventDate) newErrors.eventDate = "Event date is required.";
    if (deliveryType === "delivery" && !formState.address) newErrors.address = "Address is required for delivery.";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorKey = Object.keys(refs).find((key) => validationErrors[key as RefKeys]) as RefKeys | undefined;
      if (firstErrorKey && refs[firstErrorKey]?.current) {
        refs[firstErrorKey].current.scrollIntoView({ behavior: "smooth", block: "center" });
        if (refs[firstErrorKey].current instanceof HTMLElement) {
          refs[firstErrorKey].current.focus?.();
        }
      }
      return;
    }
    setSubmitting(true);
    try {
      await MailService.sendOrderMail({
        name: formState.name,
        email: formState.email,
        phone: formState.phone,
        guests: formState.guests,
        orderItems: formState.orderItems,
        eventDate: formState.eventDate,
        deliveryType,
        address: deliveryType === "delivery" ? formState.address : "",
        notes,
        branchId: branch,
        branchName: selectedBranchObj?.name || "",
      });
      toast.success("Your catering request has been submitted!");
      setFormState({ ...initialFormState, eventDate: today });
      setNotes("");
      setBranch("");
      setDeliveryType("pickup");
      setErrors({});
    } catch (error) {
      toast.error("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  
  useEffect(() => {
    if (
      !branch &&
      data?.data?.items &&
      Array.isArray(data.data.items) &&
      data.data.items.length === 1
    ) {
      setBranch(data.data.items[0].branchId);
    }
  }, [data, branch]);

  return (
    <div className="w-full md:max-w-xl md:w-[700px] mx-auto flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6 text-gray-800 text-center">
        Catering Booking Form
      </h1>
      <div className="bg-white p-8 rounded-lg shadow-md mb-8 w-full md:min-w-[700px]">
        <h2 className="text-2xl font-bold mb-2 text-gray-800">
          Gathering Info
        </h2>
        <p className="mb-6 text-gray-600">
          Please select the branch you'd like to order from. This helps us
          prepare and deliver your order smoothly.
        </p>
        <div className="relative" ref={refs.branch}>
          <label
            htmlFor="branch"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Branch: <span className="text-red-500">*</span>
          </label>
          <Popover open={branchPopoverOpen} onOpenChange={setBranchPopoverOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="w-full border border-gray-300 rounded-md px-3 pr-8 py-2 text-left focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary flex items-center justify-between"
                aria-haspopup="listbox"
                disabled={!!isLoading || !!error}
              >
                <span>
                  {selectedBranchObj
                    ? selectedBranchObj.name
                    : isLoading
                    ? "Loading branches..."
                    : error
                    ? "Error loading branches"
                    : "Select a branch"}
                </span>
                <svg
                  width="20"
                  height="20"
                  fill="none"
                  viewBox="0 0 20 20"
                  className="ml-2 text-gray-400"
                >
                  <path
                    d="M6 8l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
              <ul className="max-h-60 overflow-auto py-1">
                {data?.data?.items?.map((b: any) => (
                  <li
                    key={b.branchId}
                    className={`flex items-center px-4 py-2 cursor-pointer ${
                      branch === b.branchId
                        ? "bg-gray-100 font-semibold"
                        : "hover:bg-primary hover:text-white"
                    }`}
                    onClick={() => {
                      setBranch(b.branchId);
                      setBranchPopoverOpen(false);
                    }}
                  >
                    {branch === b.branchId ? (
                      <Check className="mr-2 h-4 w-4 text-primary" />
                    ) : (
                      <span className="mr-6" />
                    )}
                    <span>{b.name}</span>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
          {errors.branch && (
            <p className="text-red-500 text-xs mt-1">{errors.branch}</p>
          )}
        </div>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md w-full md:min-w-[700px]">
        <h2 className="text-2xl font-bold mb-2 text-gray-800">
          Your Contact Info
        </h2>
        <p className="mb-6 text-gray-600">
          Please provide the necessary details to ensure accurate and timely
          catering service.
        </p>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name: <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              ref={refs.name}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              value={formState.name}
              onChange={handleChange}
              required
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email: <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              ref={refs.email}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              value={formState.email}
              onChange={handleChange}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Phone Number: <span className="text-red-500">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              ref={refs.phone}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              value={formState.phone}
              onChange={handleChange}
              required
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="guests"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Number of Guests: <span className="text-red-500">*</span>
            </label>
            <input
              id="guests"
              name="guests"
              type="number"
              min={1}
              ref={refs.guests}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              value={formState.guests}
              onChange={handleChange}
              required
            />
            {errors.guests && (
              <p className="text-red-500 text-xs mt-1">{errors.guests}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="orderItems"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Order Items: <span className="text-red-500">*</span>
            </label>
            <textarea
              id="orderItems"
              name="orderItems"
              ref={refs.orderItems}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              rows={3}
              value={formState.orderItems}
              onChange={handleChange}
              required
            />
            {errors.orderItems && (
              <p className="text-red-500 text-xs mt-1">{errors.orderItems}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="eventDate"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Event Date: <span className="text-red-500">*</span>
            </label>
            <input
              id="eventDate"
              name="eventDate"
              type="date"
              min={today}
              ref={refs.eventDate}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              value={formState.eventDate}
              onChange={handleChange}
              required
            />
            {errors.eventDate && (
              <p className="text-red-500 text-xs mt-1">{errors.eventDate}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="deliveryType"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Delivery or Pickup: <span className="text-red-500">*</span>
            </label>
            <Popover
              open={deliveryPopoverOpen}
              onOpenChange={setDeliveryPopoverOpen}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="w-full border border-gray-300 rounded-md px-3 pr-8 py-2 text-left focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary flex items-center justify-between"
                  aria-haspopup="listbox"
                >
                  <span>
                    {deliveryType === "pickup" ? "Pickup" : "Delivery"}
                  </span>
                  <svg
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                    className="ml-2 text-gray-400"
                  >
                    <path
                      d="M6 8l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                <ul className="max-h-60 overflow-auto py-1">
                  {["pickup", "delivery"].map((type) => (
                    <li
                      key={type}
                      className={`flex items-center px-4 py-2 cursor-pointer ${
                        deliveryType === type
                          ? "bg-gray-100 font-semibold"
                          : "hover:bg-primary hover:text-white"
                      }`}
                      onClick={() => {
                        setDeliveryType(type as "delivery" | "pickup");
                        setDeliveryPopoverOpen(false);
                      }}
                    >
                      {deliveryType === type ? (
                        <Check className="mr-2 h-4 w-4 text-primary" />
                      ) : (
                        <span className="mr-6" />
                      )}
                      <span>{type === "pickup" ? "Pickup" : "Delivery"}</span>
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
            <input type="hidden" name="deliveryType" value={deliveryType} />
          </div>
          {deliveryType === "delivery" && (
            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Address: <span className="text-red-500">*</span>
              </label>
              <textarea
                id="address"
                name="address"
                ref={refs.address}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                rows={3}
                value={formState.address}
                onChange={handleChange}
                required
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">{errors.address}</p>
              )}
            </div>
          )}
          <div>
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Additional Notes:
            </label>
            <div className="relative">
              <textarea
                id="notes"
                name="notes"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary pr-16"
                rows={3}
                maxLength={100}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <span className="absolute left-3 bottom-2 text-xs text-gray-500 pointer-events-none">
                {notes.length}/100
              </span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-white font-semibold py-2 px-4 rounded-md hover:bg-primary transition"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CateringForm;
