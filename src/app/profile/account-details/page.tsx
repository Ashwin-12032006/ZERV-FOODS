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
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "@/store/system/system.slice";
import { UserService } from "@/services/user.service";

const AccountDetails = () => {
  const customerInfo = useSelector((state: any) => state.system.customerInfo);
  const userId = useSelector((state: any) => state.system.user.user.userId);

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneData, setPhoneData] = useState({ phone: "", country: "" });
  const [date, setDate] = React.useState<Date>();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (customerInfo) {
      setEmail(customerInfo.email || "");
      setFirstName(customerInfo.firstName || "");
      setLastName(customerInfo.lastName || "");
      setPhoneData({
        phone: customerInfo.phoneNumber?.replace("+", "") || "",
        country: "",
      });

      if (customerInfo.birthday) {
        setDate(new Date(customerInfo.birthday));
      }
    }
  }, [customerInfo]);

//   const handleUpdateAccount = async () => {
//     setIsLoading(true);
//   try {
//     const payload = {
//       email,
//       firstName,
//       lastName,
//       phoneNumber: `+${phoneData.phone}`,
//       birthday: date ? date.toISOString().split("T")[0] : null, // Format date as YYYY-MM-DD
//     };

//     const response = await axios.put(
//       `https://api.dev.ohanadashboard.com/api/ohana-user-service/user/${userId}`,
//       payload,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Origin: "https://admin-dev.ohanadashboard.com",
//         },
//       }
//     );

//     console.log("Account updated successfully:", response.data);
//    dispatch(setUser(response.data.data));
//    // Update LocalStorage
// const updatedSystem = JSON.parse(localStorage.getItem('system'));
// if (updatedSystem) {
//   updatedSystem.user = { user: response.data.data, isAuthenticated: true };
//   localStorage.setItem('system', JSON.stringify(updatedSystem));
// }

// localStorage.setItem('user', JSON.stringify(response.data.data));
//     alert("Account details updated successfully!");
//   } catch (error) {
//     console.error("Error updating account:", error);
//     alert("Failed to update account. Please try again.");
//   }
//   finally{
//     setIsLoading(false);
//   }
// };


const handleUpdateAccount = async () => {
  setIsLoading(true);
  try {
    const payload = {
      email,
      firstName,
      lastName,
      phoneNumber: `+${phoneData.phone}`,
      birthday: date ? date.toISOString().split("T")[0] : null, // Format date as YYYY-MM-DD
    };

    // Call the service function instead of making a direct API request
    const response = await UserService.updateUserProfile(userId, payload);

    console.log("Account updated successfully:", response);
    dispatch(setUser(response.data));

    // Update LocalStorage
    // const updatedSystem = JSON.parse(localStorage.getItem("system"));
    const systemData = localStorage.getItem("system");
    const updatedSystem = systemData ? JSON.parse(systemData) : {}; // Ensure it's always an object

    if (updatedSystem) {
      updatedSystem.user = { user: response.data, isAuthenticated: true };
      localStorage.setItem("system", JSON.stringify(updatedSystem));
    }

    localStorage.setItem("user", JSON.stringify(response.data));
    alert("Account details updated successfully!");
  } catch (error) {
    console.error("Error updating account:", error);
    alert("Failed to update account. Please try again.");
  } finally {
    setIsLoading(false);
  }
};


  const handleDeleteAccount = () => {
    console.log("Account deleted");
    setDeleteModalOpen(false);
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
            className="rounded-lg text-base border-2 border-zinc-200"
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
            className="rounded-lg border-2 border-zinc-200"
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
            className="rounded-lg border-2 border-zinc-200"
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
            country={"us"}
            value={phoneData.phone}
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
          <Popover>
            <PopoverTrigger className="w-full" asChild>
              <button
                className={cn(
                  "flex items-center gap-3 font-medium justify-between text-left  border-2 border-zinc-200 font-montserrat text-base rounded-lg p-1 px-2 hover:bg-zinc-200",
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
                captionLayout="dropdown-buttons"
                mode="single"
                selected={date}
                onSelect={setDate}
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
          <button className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
          onClick={handleUpdateAccount} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Changes"}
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
