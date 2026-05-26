import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, ArrowLeft, Star, Trophy, Tag, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import {
  setAuthSession,
  setAuthTokens,
  setCustomerInfo,
  setUser,
} from "@/store/system/system.slice";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../ui/input-otp";
import { RootState } from "@/store/store";
import Link from "next/link";
import { useWebsiteConfig } from "@/context/webconfig-context";
import moment from "moment";


const signUpFormSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address",
  }),
  firstName: z.string().min(2, {
    message: "First name must be at least 2 characters",
  }),
  lastName: z.string().optional(),
  phoneNumber: z.string().min(8, {
    message: "Please enter a valid phone number",
  }),
  birthDay: z.string().optional(),
});

type SignUpFormValues = z.infer<typeof signUpFormSchema>;

interface PromoInfo {
  itemName: string;
  quantity: number;
  memberPrice: number;
  guestPrice: number;
  savings: number;
}

export function SignInModal({
  open,
  onOpenChange,
  promoInfo,
  onGuestContinue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promoInfo?: PromoInfo;
  onGuestContinue?: () => void;
}) {
  const { config } = useWebsiteConfig();
  const restaurantName = config.restaurantName;
  const [step, setStep] = useState<"phone" | "otp" | "create-account" | "success">("phone"); ("phone");
  const [phoneData, setPhoneData] = useState({ phone: "", country: "" });
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dispatch = useDispatch();
  const authSession = useSelector((state: RootState) => state.system.authSession);
  const [allowClose, setAllowClose] = useState(true);

  // Detect screen size for Sheet side prop
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: phoneData.phone || "",
      birthDay: "",
    },
    mode: "onChange",
  });

  const isFormValid = () => {
    const values = form.getValues();
    const hasAllRequired =
      values.email &&
      values.firstName &&
      (values.phoneNumber || phoneData.phone);

    return hasAllRequired && Object.keys(form.formState.errors).length === 0;
  };

  const resetStates = () => {
    setStep("phone");
    setPhoneData({ phone: "", country: "" });
    setOtp("");
    setName("");
    setEmail("");
    setEmailTouched(false);
    setEmailError("");

    form.reset({
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      birthDay: "",
    });
  };

  const handleOpenChange = (open: boolean) => {
    // ⛔ Prevent Sheet from auto-closing during OTP success
    if (!open && !allowClose) return;

    if (!open) {
      resetStates();
    }

    onOpenChange(open);
  };
  // const handleOpenChange = (open: any) => {
  //   if (!open) {
  //     resetStates();
  //   }
  //   onOpenChange(open);
  // };

  const sendOTPMutation = useMutation({
    mutationFn: authService.sendOTP,
    onSuccess: (data) => {
      dispatch(setAuthSession(data?.data?.session));
      toast.success("OTP sent successfully");
      setStep("otp");
    },
    onError: (error: any) => {
      if (
        error.response?.status === 400 &&
        error.response?.data?.message === "User does not exist"
      ) {
        form.setValue("email", email);
        form.trigger("email");
        setStep("create-account");
        toast.info("Please create an account to continue");
      } else {
        toast.error(error.response?.data?.message || "Failed to send OTP");
      }
    },
  });

  const renderSuccessStep = () => (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
        <svg
          className="w-8 h-8 text-green-600"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h2 className="text-xl font-montserrat font-bold">
        Logged in successfully!
      </h2>

      <p className="text-sm text-zinc-500">
        Welcome back 👋
      </p>
    </div>
  );


  const verifyOTPMutation = useMutation({
    mutationFn: authService.verifyOTP,
    onSuccess: (response) => {
      setAllowClose(false);

      toast.success(response.data.message || "Successfully verified!");

      // Show success UI first
      setStep("success");

      // Let the user SEE the success
      setTimeout(() => {
        console.log(response)
        console.log("ACCESS_TOKEN:", response.data.accessToken);
        dispatch(
          setAuthTokens({
            accessToken: response.data.accessToken,
            idToken: response.data.idToken,
            refreshToken: response.data.refreshToken,
          })
        );

        dispatch(setUser(response.data.user));
        dispatch(setCustomerInfo(response.data.user));

        // Now allow smooth close
        setAllowClose(true);
        onOpenChange(false);

        // Reset after animation finishes
        setTimeout(() => {
          resetStates();
          setStep("phone");
        }, 300);
      }, 1200);
    },



    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to verify OTP");
    },
  });


  const createUserMutation = useMutation({
    mutationFn: authService.createUser,
    onSuccess: (data) => {
      toast.success("Account created successfully!");
      setStep("otp");
      dispatch(setAuthSession(data?.data?.session));
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message || "Failed to create account";
      if (errorMessage.includes("User already exists")) {
        toast.info("User already exists. Please sign in.");
        setStep("phone");
      } else {
        toast.error(errorMessage);
      }
    },
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);

    if (emailTouched) {
      setEmailError(validateEmail(newEmail));
    }
  };

  const handleGetOTP = () => {
    setEmailTouched(true);
    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      return;
    }
    sendOTPMutation.mutate(email);
  };

  const handleVerifyOTP = () => {
    if (!otp || !email) {
      toast.error("Missing required information");
      return;
    }

    verifyOTPMutation.mutate({
      email: email,
      otp: otp,
      session: authSession || "",
    });
  };

  const handleCreateAccount = (data: SignUpFormValues) => {
    console.log("Form data before submission:", data);

    const formattedData = {
      firstName: data.firstName,
      lastName: data.lastName || "",
      email: data.email,
      phoneNumber: "+" + data.phoneNumber,
      userType: "customer",
      birthday: data.birthDay ? new Date(data.birthDay).toISOString() : null,
    };
    console.log("Formatted data:", formattedData);
    createUserMutation.mutate(formattedData);
  };

  const renderPhoneStep = () => (
    <div className="flex flex-col h-full">
      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-6">
        <SheetHeader>
          <SheetTitle className="font-montserrat font-bold text-xl md:text-2xl">
            {promoInfo ? "Sign in to use this promotion" : "Sign in to continue"}
          </SheetTitle>
          <SheetDescription className="font-inter text-base">
            If your email is registered, you'll be logged in. Otherwise, you'll set up a new account.
          </SheetDescription>
        </SheetHeader>

        {/* Promo Savings Banner */}
        {promoInfo && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {promoInfo.itemName} ({promoInfo.quantity})
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Member price: ₹{promoInfo.memberPrice.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">
                  Save ₹{promoInfo.savings.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 line-through">
                  ₹{promoInfo.guestPrice.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}

        <hr className="border-gray-200" />

        {/* Email Input */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="email-input"
            className="font-medium font-inter text-sm text-gray-700"
          >
            Email<span className="text-red-600"> *</span>
          </label>
          <Input
            id="email-input"
            type="email"
            value={email}
            onChange={handleEmailChange}
            onBlur={() => {
              if (email !== "") {
                setEmailTouched(true);
                setEmailError(validateEmail(email));
              }
            }}
            placeholder="Email address"
            className={`text-base font-montserrat border-2 ${emailError && emailTouched ? "border-red-500" : "border-zinc-200"
              } rounded-lg shadow-none h-12`}
          />
          {emailError && emailTouched && (
            <div className="text-red-500 text-xs font-inter">{emailError}</div>
          )}
        </div>
      </div>

      {/* Footer with Buttons and Benefits */}
      <div className="flex-none border-t border-gray-200 pt-4 mt-auto">
        <div className="flex flex-col gap-4">
          <button
            onClick={handleGetOTP}
            disabled={sendOTPMutation.isPending || !email}
            className="w-full py-3 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary"
          >
            {sendOTPMutation.isPending ? (
              <div className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Sending...
              </div>
            ) : (
              "Continue with Email"
            )}
          </button>

          {/* Skip Offer button */}
          {promoInfo && onGuestContinue && (
            <button
              onClick={onGuestContinue}
              className="w-full py-3 rounded-lg border-2 border-gray-300 text-gray-700 font-montserrat hover:bg-gray-50 text-sm font-semibold"
            >
              Skip Offer - Pay Full Price ₹{promoInfo.guestPrice.toFixed(2)}
            </button>
          )}

          {/* Benefits Section */}
          <div className="grid grid-cols-3 gap-4 py-4 border-t border-gray-200">
            <div className="flex flex-col items-center text-center gap-2">
              <Star className="h-5 w-5 text-gray-700" />
              <p className="text-xs text-gray-600 leading-tight">
                Pay the restaurant price—nothing extra
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Trophy className="h-5 w-5 text-gray-700" />
              <p className="text-xs text-gray-600 leading-tight">
                Get rewarded with points on every order
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Tag className="h-5 w-5 text-gray-700" />
              <p className="text-xs text-gray-600 leading-tight">
                Receive exclusive discounts
              </p>
            </div>
          </div>

          {/* Terms of Service */}
          <div className="text-zinc-500 text-xs font-inter leading-tight">
            By continuing you agree to our{" "}
            <Link href="/terms-of-use" className="underline hover:text-primary" target="_blank">
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline hover:text-primary" target="_blank">
              Privacy Policy
            </Link>
            . You may receive SMS messages or emails from {restaurantName} and our technology partner, zerv, for login and account access. Msg & data rates may apply. Reply HELP for help, STOP to cancel.
          </div>
        </div>
      </div>
    </div>
  );

  const renderOTPStep = () => (
    <>
      <SheetHeader>
        <SheetTitle className="font-montserrat gap-1 flex items-center font-bold text-xl md:text-2xl">
          Welcome to Zerv!{" "}
          <span className="text-3xl animate-wave-animation origin-[70%_70%] inline-block">
            👋
          </span>
        </SheetTitle>
        <SheetDescription className="text-zinc-600 font-inter text-base">
          We've sent a 4-digit code to your email {email}. Please enter it
          below.
        </SheetDescription>
      </SheetHeader>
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
          Entered the wrong email?{" "}
          <span
            onClick={() => setStep("phone")}
            className="cursor-pointer hover:underline text-primary"
          >
            Edit Email
          </span>
        </div>

        <button
          onClick={handleVerifyOTP}
          disabled={!otp || otp.length !== 4 || verifyOTPMutation.isPending}
          className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary"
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
    <>
      <SheetHeader>
        <SheetTitle className="font-montserrat font-bold text-xl md:text-2xl flex items-center gap-2">
          <button
            onClick={() => setStep("phone")}
            className="p-2 hover:bg-gray-100 rounded-full"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          Create an Account! ✨
        </SheetTitle>
        <SheetDescription className="text-zinc-600 font-inter text-base">
          Let's get started! Provide your personal details to create your
          account.
        </SheetDescription>
      </SheetHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleCreateAccount)}
          className="flex flex-col gap-4 font-inter"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Email <span className="text-red-500"> *</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Email address"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg shadow-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  First Name <span className="text-red-500"> *</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., john"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg shadow-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Last Name
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., Doe"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg shadow-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Phone Number <span className="text-red-500"> *</span>
                </FormLabel>
                <FormControl>
                  <PhoneInput
                    country={"in"}
                    value={field.value || phoneData.phone}
                    onChange={(phone, country: any) => {
                      field.onChange(phone);
                      setPhoneData({ phone, country: country.countryCode });
                      form.trigger("phoneNumber");
                    }}
                    containerClass="!w-full !font-montserrat !font-medium !text-zinc-700 !rounded-lg"
                    inputClass="!w-full !py-1 !h-9 !text-sm !border-2 !border-zinc-200 !rounded-lg"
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
                    onMount={() => {
                      if (field.value) {
                        form.trigger("phoneNumber");
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="birthDay"
            render={({ field }) => {
              const [calendarOpen, setCalendarOpen] = useState(false);

              return (
                <FormItem className="flex flex-col">
                  <FormLabel>
                    Birthday
                  </FormLabel>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <button
                          className={cn(
                            "flex items-center gap-3 font-medium justify-between text-left border-2 border-zinc-200 font-montserrat text-sm rounded-lg py-1 h-9 px-3 hover:bg-zinc-100",
                            !field.value && "text-muted-foreground"
                          )}
                          type="button"
                          onClick={() => setCalendarOpen(true)}
                        >
                          {field.value ? (
                            moment(field.value, "YYYY-MM-DD").format("LL")
                          ) : (
                            <span className="font-montserrat text-zinc-500">
                              Pick a date
                            </span>
                          )}
                          <CalendarIcon className="h-4 w-4" />
                        </button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={
                          field.value
                            ? moment(field.value, "YYYY-MM-DD").toDate()
                            : undefined
                        }
                        defaultMonth={
                          field.value
                            ? moment(field.value, "YYYY-MM-DD").toDate()
                            : new Date()
                        }
                        onSelect={(date) => {
                          field.onChange(
                            date ? moment(date).format("YYYY-MM-DD") : ""
                          );
                          form.trigger("birthDay");
                          setCalendarOpen(false);
                        }}
                        disabled={(date) => {
                          const today = moment();
                          const hundredYearsAgo = moment().subtract(100, "years");
                          const mDate = moment(date);
                          return mDate.isAfter(today, "day") || mDate.isBefore(hundredYearsAgo, "day");
                        }}
                        captionLayout="dropdown-buttons"
                        fromYear={moment().year() - 100}
                        toYear={moment().year()}
                        classNames={{
                          day_today: `bg-zinc-200`,
                          day_selected:
                            "bg-primary text-neutral-50 hover:bg-primary hover:text-neutral-50 focus:bg-primary focus:text-neutral-50",
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          <div className="flex flex-col gap-2">
            <button
              type="submit"
              disabled={createUserMutation.isPending || !isFormValid()}
              className="w-full py-2 mt-2 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary"
            >
              {createUserMutation.isPending ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating Account...
                </div>
              ) : (
                "Create Account"
              )}
            </button>
            <div className="text-zinc-500 text-xs font-inter leading-tight">
              By signing up, you agree to our{" "}
              <Link href="/terms-of-use" className="underline hover:text-primary" target="_blank">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                className="underline hover:text-primary"
                target="_blank"
              >
                Privacy Policy
              </Link>
              . You may receive emails or SMS messages from us and our technology
              partner, zerv, related to orders, account access, rewards, and
              promotional offers. You can opt out of marketing messages at any
              time by clicking “unsubscribeˮ in emails or replying “STOPˮ to
              text messages. By continuing, you consent to our{" "}
              <Link href="/terms-of-use" className="underline hover:text-primary" target="_blank">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link href="/privacy-policy" className="underline hover:text-primary" target="_blank">
                Privacy Policy
              </Link>
            </div>
          </div>
        </form>
      </Form>
    </>
  );

  useEffect(() => {
    if (step === "create-account" && phoneData.phone) {
      form.setValue("phoneNumber", phoneData.phone);
      form.trigger("phoneNumber");
    }
  }, [step, phoneData.phone]);

  useEffect(() => {
    if (step === "create-account" && email) {
      form.setValue("email", email);
      form.trigger("email");
    }
  }, [step, email, form]);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={`flex flex-col overflow-y-auto [&>button]:hidden ${isMobile ? "h-[95dvh] max-h-[95dvh] rounded-t-2xl p-0" : "h-full sm:max-w-md"
          }`}
      >
        {/* Close button */}
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={() => handleOpenChange(false)}
            className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200"
          >
            <X className="h-5 w-5 text-gray-700" />
          </button>
        </div>

        <div className={isMobile ? "px-6 pt-6 pb-6 flex flex-col h-full" : "flex flex-col h-full"}>
          {step === "phone" && renderPhoneStep()}
          {step === "otp" && renderOTPStep()}
          {step === "create-account" && renderCreateAccountStep()}
          {step === "success" && renderSuccessStep()}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default SignInModal;
