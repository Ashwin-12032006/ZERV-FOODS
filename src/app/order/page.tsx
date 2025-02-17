"use client";

import React from "react";

import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import OrderStatusBar from "@/components/order-status-bar/order-status-bar";
import { Confetti } from "@/components/magicui/confetti";
import { Compass } from "lucide-react";

type OrderStatus = "received" | "preparing" | "readyforpickup" | "pickedup";

const Order = () => {
  const currentStatus: OrderStatus = "preparing";

  return (
    <main className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10">
      <Confetti
        options={{
          startVelocity: 30,
          spread: 150,
          particleCount: 100,
        }}
        className="pointer-events-none absolute h-[300px] right-0 -top-8 z-10 size-full"
      />

      <section className="flex flex-col justify-center items-center gap-2 font-inter bg-white rounded-lg p-4">
        <div className="relative font-montserrat text-xl md:text-3xl font-semibold">
          Order Confirmed 🎉!
        </div>
        <div className="text-sm">Scheduled for pickup</div>
        <div className="text-sm md:text-base font-medium font-montserrat">
          Tomorrow, January 18 at 1:00 PM
        </div>
      </section>

      <section className="bg-white rounded-lg p-6">
        <OrderStatusBar currentStatus={currentStatus} />
      </section>

      <section className="flex flex-col gap-1 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">
          Pickup from The Taste of Italy - US Downtown
        </div>
        <div className="flex text-xs md:text-sm justify-between items-center">
          <div>
            123 Main Street, Chicago, IL 60601, United States. +1 (555) 123-4567
          </div>
          <div className="flex items-center gap-1 underline">
            <Compass />
            <div>Get Directions</div>
          </div>
        </div>

        <div className="border-t border-gray-200 my-2" />
        <div className="font-semibold text-sm md:text-base">
          ! Once you arrive, visit the pickup shelf or cashier to get your order
        </div>
      </section>

      <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">Rewards</div>
        <div className="bg-mint rounded-lg text-center p-4 flex flex-col justify-between items-center">
          <div className="font-medium text-xs md:text-base">
            <span className="font-semibold text-primary">Awesome 🎉!</span>{" "}
            You've earned 500 bonus points.
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">Order Items</div>
        <div className="flex items-center gap-2 bg-zinc-200 p-2 rounded-lg">
          <div
            className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${chickenWrapImage.src})` }}
          />
          <div className="flex flex-col gap-1 font-inter">
            <div className="text-base font-medium line-clamp-1">
              Classic Wraps Bundle
            </div>
            <div className="text-base font-medium">$10.2</div>
            <div className="line-clamp-2 md:line-clamp-3 text-xs md:text-sm">
              Grilled chicken, fresh lettuce, tomatoes, cheddar cheese, whole
              wheat tortilla, creamy ranch sauce.
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2 text-sm md:text-base font-inter bg-white rounded-lg p-4">
        <div className="font-medium">Order Summary</div>
        <div className="flex justify-between items-center">
          <div>Subtotal</div>
          <div>$10.2</div>
        </div>
        <div className="flex justify-between items-center">
          <div>Taxes</div>
          <div>$5.2</div>
        </div>
        <div className="border-t border-gray-200 my-1" />
        <div className="flex justify-between items-center text-lg font-semibold">
          <div>Total</div>
          <div>$10.2</div>
        </div>
      </section>

      <section className="flex flex-col justify-center items-center gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium font-montserrat text-base md:text-xl">
          Need Some Help ?
        </div>
        <div className="text-sm">
          For questions about your placed order, call the The Taste of Italy at
          629-702-1996
        </div>
      </section>
    </main>
  );
};

export default Order;
