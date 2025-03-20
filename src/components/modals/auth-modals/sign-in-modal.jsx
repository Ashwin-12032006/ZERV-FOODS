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
import { useMutation } from "@tanstack/react-query";
import { authService, SendOTPResponse } from "@/services/auth.service";
import { toast } from "sonner";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useDispatch, useSelector } from "react-redux";
import {
  setUser,
  setAuthSession,
  setAuthTokens,
} from "@/store/system/system.slice";

const countryCodes = [
  { value: "+1", label: "US (+1)" },
  { value: "+44", label: "UK (+44)" },
  { value: "+91", label: "IN (+91)" },
];

export function SignInModal({ open, onOpenChange }) {
  const router = useRouter();
  const [step, setStep] = useState("phone");
  const [phoneData, setPhoneData] = useState({ phone: "", country: "" });
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const dispatch = useDispatch();
  const authSession = useSelector((state) => state.system.authSession);

  const resetStates = () => {
    setStep("phone");
    setPhoneData({ phone: "", country: "" });
    setOtp("");
    setName("");
    setEmail("");
  };

  const handleOpenChange = (open) => {
    if (!open) {
      resetStates();
    }
    onOpenChange(open);
  };

  const sendOTPMutation = useMutation({
    mutationFn: authService.sendOTP,
    onSuccess: (data) => {
      dispatch(setAuthSession(data?.data?.session));
      toast.success("OTP sent successfully");
      setStep("otp");
    },
    onError: (error) => {
      if (
        error.response?.status === 400 &&
        error.response?.data?.message === "User does not exist"
      ) {
        setStep("create-account");
        toast.info("Please create an account to continue");
      } else {
        toast.error(error.response?.data?.message || "Failed to send OTP");
      }
    },
  });

  const verifyOTPMutation = useMutation({
    mutationFn: authService.verifyOTP,
    onSuccess: (response) => {
      dispatch(
        setAuthTokens({
          accessToken: response.data.accessToken,
          idToken: response.data.idToken,
          refreshToken: response.data.refreshToken,
        })
      );

      dispatch(setUser(response.data.user));

      toast.success(response.data.message || "Successfully verified!");
      router.push("/profile");
      resetStates();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to verify OTP");
    },
  });

  const handleGetOTP = () => {
    if (!phoneData.phone) return;
    sendOTPMutation.mutate("+" + phoneData.phone);
  };

  const handleVerifyOTP = () => {
    if (!otp || !phoneData.phone || !authSession) {
      toast.error("Missing required information");
      return;
    }

    verifyOTPMutation.mutate({
      phoneNumber: "+" + phoneData.phone,
      code: otp,
      session: authSession,
    });
  };

  const handleCreateAccount = async (formData) => {
    console.log("Creating account with:", formData);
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
        <PhoneInput
          country={"us"}
          value={phoneData.phone}
          onChange={(phone, country) => {
            setPhoneData({
              phone: phone,
              country: country.countryCode,
            });
          }}
          containerClass="!w-full !font-montserrat !font-medium !text-zinc-700 !rounded-lg"
          inputClass="!w-full !h-[50px] !border-2 !border-zinc-200 !rounded-lg"
          buttonClass="!border-2 !border-zinc-200 !rounded-l-lg"
          inputStyle={{
            width: "100%",
            fontSize: "16px",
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
      <button
        onClick={handleGetOTP}
        disabled={sendOTPMutation.isPending || !phoneData.phone}
        className="mt-4 w-full py-2 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {sendOTPMutation.isPending ? (
          <div className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Sending...
          </div>
        ) : (
          "Get OTP"
        )}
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
          We've sent a 4-digit code to your mobile number +{phoneData.phone}.
          Please enter it below.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col gap-1 w-full">
          <label
            htmlFor="otp-input"
            className="text-zinc-500 self-start font-medium font-inter text-base"
          >
            OTP
            <span className="text-red-600"> *</span>
          </label>
          <InputOTP
            value={otp}
            onChange={(value) => setOtp(value)}
            id="otp-input"
            className="text-xl"
            containerClassName="flex text-2xl items-center w-full justify-between"
            maxLength={4}
          >
            <InputOTPGroup>
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={0}
              />
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={1}
              />
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={2}
              />
              <InputOTPSlot
                className="text-2xl font-semibold w-16 h-16"
                index={3}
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
          disabled={!otp || otp.length !== 4 || verifyOTPMutation.isPending}
          className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {verifyOTPMutation.isPending ? (
            <div className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Verifying...
            </div>
          ) : (
            "Verify OTP"
          )}
        </button>
      </div>
    </>
  );

  const renderCreateAccountStep = () => (
    <SignUpForm
      initialPhoneNumber={phoneData.phone}
      onBack={() => setStep("phone")}
      onOpenChange={onOpenChange}
    />
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        {step === "phone" && renderPhoneStep()}
        {step === "otp" && renderOTPStep()}
        {step === "create-account" && renderCreateAccountStep()}
      </DialogContent>
    </Dialog>
  );
}

export default SignInModal;
