import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../ui/input-otp";
import SignUpForm from "./sign-up-form";

const countryCodes = [
  { value: "+1", label: "US (+1)" },
  { value: "+44", label: "UK (+44)" },
  { value: "+91", label: "IN (+91)" },
];

export function SignInModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [step, setStep] = useState("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const resetStates = () => {
    setStep("phone");
    setPhoneNumber("");
    setCountryCode("+1");
    setOtp("");
    setName("");
    setEmail("");
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetStates();
    }
    onOpenChange(open);
  };

  const checkAccount = () => {
    return phoneNumber.startsWith("1");
  };

  const handleGetOTP = () => {
    const accountExists = checkAccount();
    if (accountExists) {
      setStep("otp");
    } else {
      setStep("create-account");
    }
  };

  const handleVerifyOTP = () => {
    console.log("OTP Verified");
    router.push("/profile");
    onOpenChange(false);
  };

  const handleCreateAccount = () => {
    console.log("Account Created");
    onOpenChange(false);
  };

  const renderPhoneStep = () => (
    <>
      <DialogHeader>
        <DialogTitle className="font-montserrat font-bold text-2xl">
          Continue with Mobile Number
        </DialogTitle>
        <DialogDescription className="font-inter text-base">
          If your number is registered, you'll be logged in. Otherwise, you'll
          set up a new account.
        </DialogDescription>
      </DialogHeader>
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
      <button
        onClick={handleGetOTP}
        className="mt-4 w-full py-2 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
      >
        Get OTP
      </button>
    </>
  );

  const renderOTPStep = () => (
    <>
      <DialogHeader>
        <DialogTitle className="font-montserrat gap-1 flex items-center font-bold text-2xl">
          Welcome Back!{" "}
          <span className="text-3xl animate-wave-animation origin-[70%_70%] inline-block">
            👋
          </span>
        </DialogTitle>
        <DialogDescription className="text-zinc-600 font-inter text-base">
          We've sent a 5-digit code to your mobile number +1 123 456 7890.
          Please enter it below.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col gap-1 w-full">
          <label
            htmlFor="phone-input"
            className="text-zinc-500 self-start font-medium font-inter text-base"
          >
            OTP
            <span className="text-red-600"> *</span>
          </label>
          <InputOTP
            id="otp-input"
            className="text-xl"
            containerClassName="flex text-2xl items-center w-full justify-between"
            maxLength={5}
          >
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={0}
              />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={1}
              />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={2}
              />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={3}
              />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={4}
              />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <div className="text-zinc-600 self-start font-inter">
          Entered the wrong number?{" "}
          <span
            onClick={() => setStep("phone")}
            className="cursor-pointer hover:underline text-primary"
          >
            Edit Phone Number
          </span>
        </div>

        <button
          onClick={handleVerifyOTP}
          className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
        >
          Verify OTP
        </button>
      </div>
    </>
  );

  const renderCreateAccountStep = () => (
    <>
      <SignUpForm
        onSubmit={handleCreateAccount}
        countryCodes={countryCodes}
        onBack={() => setStep("phone")}
      />
    </>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] ">
        {step === "phone" && renderPhoneStep()}
        {step === "otp" && renderOTPStep()}
        {step === "create-account" && renderCreateAccountStep()}
      </DialogContent>
    </Dialog>
  );
}

export default SignInModal;
