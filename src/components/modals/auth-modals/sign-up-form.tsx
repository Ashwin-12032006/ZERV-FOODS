import React from "react";
import {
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";

const SignUpForm = ({ onSubmit, countryCodes }: any) => {
  const form = useForm({
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      countryCode: "+1",
      birthDay: "",
    },
  });

  const handleSubmit = (data: any) => {
    onSubmit(data);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-montserrat font-bold text-2xl">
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
                    className="text-base"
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
                    className="text-base"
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
                    className="text-base"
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
                  <div className="flex items-start border-2 rounded-lg p-1 border-gray-200">
                    <Select
                      value={form.watch("countryCode")}
                      onValueChange={(value) =>
                        form.setValue("countryCode", value)
                      }
                    >
                      <SelectTrigger className="w-fit gap-1 border-none focus:ring-0 focus:ring-offset-0">
                        <SelectValue placeholder="Code" />
                      </SelectTrigger>
                      <SelectContent>
                        {countryCodes.map((code: any) => (
                          <SelectItem key={code.value} value={code.value}>
                            {code.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="tel"
                      placeholder="eg: +1 (555) 000-0000"
                      className="flex-1 border-none focus-visible:ring-0 focus-visible:ring-offset-0"
                      {...field}
                    />
                  </div>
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
                    className="text-base"
                    placeholder="e.g., Jan 01 1998"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <button
            type="submit"
            className="w-full py-2 mt-2 rounded-lg bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
          >
            Create Account
          </button>
        </form>
      </Form>
    </>
  );
};

export default SignUpForm;
