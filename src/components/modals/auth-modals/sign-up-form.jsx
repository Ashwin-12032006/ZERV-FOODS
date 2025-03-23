import React from "react";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";

const SignUpForm = ({ onBack, initialPhoneNumber, onOpenChange }) => {
  const createUserMutation = useMutation({
    mutationFn: authService.createUser,
    onSuccess: (data) => {
      toast.success("Account created successfully!");
      onOpenChange?.(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create account");
    },
  });

  const form = useForm({
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: initialPhoneNumber || "",
      birthDay: "",
    },
    mode: "onChange",
  });

  const handleSubmit = (data) => {
    const formattedData = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: "+" + data.phoneNumber,
      userType: "customer",
      birthday: new Date(data.birthDay).toISOString(),
    };

    createUserMutation.mutate(formattedData);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-montserrat font-bold text-2xl flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full"
              aria-label="Go back"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          Create an Account! ✨
        </DialogTitle>
        <DialogDescription className="text-zinc-600 font-inter text-base">
          Let's get started! Provide your personal details to create your
          account.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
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
                    placeholder="e.g., johndoe@gmail.com"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg"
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
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg"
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
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., Doe"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg"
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
                    country={"us"}
                    value={field.value || initialPhoneNumber}
                    onChange={(phone, country) => {
                      form.setValue("phoneNumber", phone);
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="birthDay"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Birthday <span className="text-red-500"> *</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    className="text-base font-medium font-montserrat border-2 border-zinc-200 rounded-lg"
                    placeholder="e.g., Jan 01 1998"
                    {...field}
                    {...form.register("birthDay", {
                      validate: (value) => {
                        const today = new Date();
                        const birthDate = new Date(value);
                        const age = today.getFullYear() - birthDate.getFullYear();
                        const monthDiff = today.getMonth() - birthDate.getMonth();
                        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                          age--;
                        }
                        return age >= 13 || "You must be at least 13 years old";
                      },
                    })}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <button
            type="submit"
            disabled={createUserMutation.isPending}
            className="w-full py-2 mt-2 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
        </form>
      </Form>
    </>
  );
};

export default SignUpForm;
