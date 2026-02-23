"use client";

import React from "react";

type AnnouncementBarProps = {
  onSignInClick: () => void;
  isAuthenticated?: boolean;
  isTransparent?: boolean;
};

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ onSignInClick, isAuthenticated, isTransparent }) => {
  if (isAuthenticated) return null;

  return (
    <div className={`w-full ${isTransparent ? "bg-transparent" : "bg-secondary border-b border-white/10"} text-white`}>
      <div className="max-w-screen-2xl mx-auto px-4 py-2 flex items-center justify-center gap-2 text-xs md:text-sm font-montserrat">
        <span>Sign in to earn rewards and redeem for free food.</span>
        <button
          onClick={onSignInClick}
          className="underline font-semibold hover:opacity-90"
        >
          Sign in
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;


