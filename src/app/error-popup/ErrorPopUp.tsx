"use client"

import type React from "react"
import Link from "next/link"

interface ErrorPopUpProps {
  message?: string
}

const ErrorPopUp: React.FC<ErrorPopUpProps> = ({ message = "Want your website to truly shine like Ohana's?" }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-85 z-50 font-montserrat">
      <div className="bg-white rounded-xl shadow-xl p-8 w-11/12 max-w-md text-center">
        <h3 className="text-2xl font-bold mb-5 tracking-tight">Heads Up!</h3>
        <p className="text-gray-600 mb-8">
          To Experience the full power of Ohana's restaurant tools click below.
        </p>

        <Link
          href="https://www.pickohana.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center py-3 px-6 bg-[#4361ee] hover:bg-[#3a56d4] text-white font-medium rounded-xl transition-colors duration-300"
        >
          Explore Ohana
        </Link>
      </div>
    </div>
  );
}

export default ErrorPopUp