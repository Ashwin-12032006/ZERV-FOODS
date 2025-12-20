"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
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
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "@/store/system/system.slice";
import { UserService } from "@/services/user.service";
import { toast } from "sonner";
import { resetStore } from "@/store/store";

const AccountDetails = () => {
  const customerInfo = useSelector((state: any) => state?.system?.customerInfo);
  const userId = useSelector((state: any) => state?.system?.user?.user?.userId);

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneData, setPhoneData] = useState({ phone: "", country: "" });
  const [date, setDate] = useState<Date>();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    if (customerInfo && !email && !firstName && !lastName && !date) {
      setEmail(customerInfo.email || "");
      setFirstName(customerInfo.firstName || "");
      setLastName(customerInfo.lastName || "");
      setPhoneData({
        phone: customerInfo.phoneNumber?.replace("+", "") || "",
        country: "",
      });

      if (customerInfo.birthday) {
        const birthdayDate = new Date(customerInfo.birthday);
        birthdayDate.setMinutes(birthdayDate.getMinutes() + birthdayDate.getTimezoneOffset());
        setDate(birthdayDate);
      }
    }
  }, [customerInfo, email, firstName, lastName, date]);

  const handleUpdateAccount = async () => {
    setIsLoading(true);
    try {
      const payload = {
        email,
        firstName,
        lastName,
        phoneNumber: `+${phoneData.phone}`,
        birthday: date ? format(date, "yyyy-MM-dd") : null,
      };

      const response = await UserService.updateUserProfile(userId, payload);

      console.log("Account updated successfully:", response);
      dispatch(setUser(response.data));

      const systemData = localStorage.getItem("system");
      const updatedSystem = systemData ? JSON.parse(systemData) : {};

      if (updatedSystem) {
        updatedSystem.user = { user: response.data, isAuthenticated: true };
        localStorage.setItem("system", JSON.stringify(updatedSystem));
      }

      localStorage.setItem("user", JSON.stringify(response.data));
      toast.success("Account details updated successfully!");
    } catch (error) {
      console.error("Error updating account:", error);
      toast.error("Failed to update account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      toast.loading("Deleting account...");

      await UserService.deleteUser(userId);

      toast.dismiss();
      toast.success("Account deleted successfully");

      dispatch(resetStore());
      localStorage.removeItem("user");
      localStorage.removeItem("system");

      window.location.href = "/";
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.dismiss();
      toast.error("Failed to delete account. Please try again.");
      setDeleteModalOpen(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-montserrat text-3xl font-semibold">
        Account Details
      </h1>

      <div className="space-y-6 font-montserrat font-medium">
        <div className="flex flex-col gap-2 text-base">
          <label htmlFor="email" className="font-medium font-inter text-base">
            Email Address
            <span className="text-red-600"> *</span>
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="rounded-lg text-base border-2 border-zinc-200 shadow-none bg-white"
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
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Enter first name"
            className="rounded-lg border-2 border-zinc-200 shadow-none bg-white"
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
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Enter last name"
            className="rounded-lg border-2 border-zinc-200 shadow-none bg-white"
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
          <PhoneInput
            country={"in"}
            value={phoneData.phone}
            disabled={true}
            onChange={(phone, country) => {
              setPhoneData({
                phone: phone,
                country: (country as any).countryCode,
              });
            }}
            containerClass="!w-full !font-montserrat !font-medium !text-zinc-700 !rounded-lg"
            inputClass="!w-full !h-[34px] !text-base !border-2 !border-zinc-200 !rounded-lg"
            buttonClass="!border-2 !border-zinc-200 !rounded-l-lg"
            inputStyle={{
              width: "100%",
            }}
            dropdownStyle={{
              width: "300px",
              maxHeight: "300px",
              borderRadius: "8px",
            }}
            enableSearch={true}
            searchPlaceholder="Search for your country"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium font-inter text-base">
            Birthday
            <span className="text-red-600"> *</span>
          </label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger className="w-full" asChild>
              <button
                className={cn(
                  "flex items-center gap-3 font-medium justify-between text-left border-2 border-zinc-200 font-montserrat text-base rounded-lg p-1 px-2 hover:bg-zinc-200 shadow-none bg-white",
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
                defaultMonth={date}
                classNames={{
                  day_today: `bg-zinc-200`,
                  day_selected:
                    "bg-primary text-neutral-50 hover:bg-primary hover:text-neutral-50 focus:bg-primary focus:text-neutral-50 dark:bg-neutral-50 dark:text-primary dark:hover:bg-neutral-50 dark:hover:text-primary dark:focus:bg-neutral-50 dark:focus:text-primary rounded-full",
                }}
                captionLayout="dropdown-buttons"
                mode="single"
                selected={date}
                onSelect={(newDate) => {
                  setDate(newDate);
                  setCalendarOpen(false);
                }}
                fromYear={1960}
                toYear={new Date().getFullYear()}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex gap-2">
          <button className="w-full rounded-lg py-2 bg-zinc-400 text-white font-montserrat hover:bg-primary-hover text-base font-medium">
            Discard
          </button>
          <button
            className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary"
            onClick={handleUpdateAccount}
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>

        <div className="space-y-1 pt-10 md:pt-4">
          <div className="font-medium font-montserrat text-lg md:text-xl">
            Other Actions
          </div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-1 md:gap-2 font-inter text-gray-500 text-sm md:text-base">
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
