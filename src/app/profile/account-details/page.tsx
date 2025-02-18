"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import ConfirmDeleteAccountModal from "@/components/modals/confirm-delete-account-modal";

const countryCodes = [
  { value: "+1", label: "US (+1)" },
  { value: "+44", label: "UK (+44)" },
  { value: "+91", label: "IN (+91)" },
];

const AccountDetails = () => {
  const [date, setDate] = React.useState<Date>();
  const [countryCode, setCountryCode] = React.useState("+1");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleDeleteAccount = () => {
    console.log("Account deleted");
    setDeleteModalOpen(false);
  };

  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-montserrat text-3xl font-semibold">
        Account Details
      </h1>

      <div className="space-y-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="font-medium font-inter text-base">
            Email Address
            <span className="text-red-600"> *</span>
          </label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            className="rounded-lg"
          />
        </div>

        <div className="flex flex-col gap-2 flex-1">
          <label
            htmlFor="firstName"
            className="font-medium font-inter text-base"
          >
            First Name
            <span className="text-red-600"> *</span>
          </label>
          <Input
            id="firstName"
            type="text"
            placeholder="Enter first name"
            className="rounded-lg"
          />
        </div>

        <div className="flex flex-col gap-2 flex-1">
          <label
            htmlFor="lastName"
            className="font-medium font-inter text-base"
          >
            Last Name
            <span className="text-red-600"> *</span>
          </label>
          <Input
            id="lastName"
            type="text"
            placeholder="Enter last name"
            className="rounded-lg"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="phone-input"
            className="font-medium font-inter text-base"
          >
            Phone Number
            <span className="text-red-600"> *</span>
          </label>
          <div className="flex items-start border-2 rounded-lg p-1 border-gray-200">
            <Select value={countryCode} onValueChange={setCountryCode}>
              <SelectTrigger className="w-fit gap-1 border-none focus:ring-0 focus:ring-offset-0">
                <SelectValue placeholder="Code" />
              </SelectTrigger>
              <SelectContent>
                {countryCodes.map((code) => (
                  <SelectItem key={code.value} value={code.value}>
                    {code.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              id="phone-input"
              type="tel"
              placeholder="eg: +1 (555) 000-0000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="flex-1 border-none focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium font-inter text-base">
            Birthday
            <span className="text-red-600"> *</span>
          </label>
          <Popover>
            <PopoverTrigger className="w-full" asChild>
              <button
                className={cn(
                  "flex items-center gap-3 font-inter justify-between text-left font-normal border border-zinc-200 rounded-lg p-2 hover:bg-zinc-200",
                  !date && "text-muted-foreground"
                )}
              >
                {date ? (
                  format(date, "PPP")
                ) : (
                  <span className="font-inter">Pick a date</span>
                )}
                <CalendarIcon className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                classNames={{
                  day_today: `bg-zinc-200`,
                  day_selected:
                    "bg-primary text-neutral-50 hover:bg-primary hover:text-neutral-50 focus:bg-primary focus:text-neutral-50 dark:bg-neutral-50 dark:text-primary dark:hover:bg-neutral-50 dark:hover:text-primary dark:focus:bg-neutral-50 dark:focus:text-primary rounded-full",
                }}
                mode="single"
                selected={date}
                onSelect={setDate}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex gap-2">
          <button className="w-full rounded-lg py-2 bg-zinc-400 text-white font-montserrat hover:bg-primary-hover text-base font-medium">
            Discard
          </button>
          <button className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium">
            Save Changes
          </button>
        </div>

        <div className="space-y-1">
          <div className="font-medium font-montserrat text-xl">
            Other Actions
          </div>
          <div className="flex items-center gap-2 font-inter text-gray-500">
            Permanently remove your account and data?
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="flex items-center gap-1 text-red-600 font-inter hover:underline"
            >
              <Trash2 className="w-4 h-4" />
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <ConfirmDeleteAccountModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        onConfirm={handleDeleteAccount}
      />
    </main>
  );
};

export default AccountDetails;
