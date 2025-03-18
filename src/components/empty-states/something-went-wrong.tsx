import { HeartCrack } from "lucide-react";
import React from "react";

const SomethingWentWrong = () => {
  return (
    <section className="flex flex-col items-center font-montserrat  text-zinc-400 text-sm">
      <HeartCrack className="w-12 h-12" />
      <h1>Uh-oh! Something's broken!</h1>
      <p className="">Hang tight, we're on it!</p>
    </section>
  );
};

export default SomethingWentWrong;
