// "use client";

// import React, { useEffect } from "react";
// import { useRouter } from "next/navigation";

// interface ErrorPopUpProps {
//   message?: string;
// }

// const ErrorPopUp: React.FC<ErrorPopUpProps> = ({
//   message = "Something went wrong. Please try again later.",
// }) => {
//   const router = useRouter();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       router.push("https://www.pickohana.com/");
//     }, 5000);
//     return () => clearTimeout(timer);
//   }, [router]);

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
//       <div className="bg-white rounded-lg shadow-xl p-6 w-11/12 max-w-md text-center">
//         <h3 className="text-2xl font-bold mb-4">Oops!</h3>
//         <p className="text-gray-700 mb-2">{message}</p>
//         <p className="text-sm text-gray-500 mb-6">
//           You will be redirected automatically in 5 seconds.
//         </p>
//         <button
//           onClick={() => router.push("https://www.pickohana.com/")}
//           className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition duration-300"
//         >
//           Redirect to Ohana Now
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ErrorPopUp;

// "use client";

// import React from "react";
// import { useRouter } from "next/navigation";

// interface ErrorPopUpProps {
//   message?: string;
// }

// const ErrorPopUp: React.FC<ErrorPopUpProps> = ({
//   message = "Something went wrong. Please try again later.",
// }) => {
//   const router = useRouter();

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
//       <div className="bg-white rounded-lg shadow-xl p-6 w-11/12 max-w-md text-center">
//         <h3 className="text-2xl font-bold mb-4">Oops!</h3>
//         <p className="text-gray-700 mb-2">{message}</p>
//         <p className="text-sm text-gray-500 mb-6">
//           Please click the button below to redirect.
//         </p>
//         <button
//           onClick={() => {router.push("https://www.pickohana.com/")}}
//           className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition duration-300"
//         >
//           Redirect to Ohana Now
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ErrorPopUp;

// "use client";

// import React from "react";
// import Link from "next/link";

// interface ErrorPopUpProps {
//   message?: string;
// }

// const ErrorPopUp: React.FC<ErrorPopUpProps> = ({
//   message = "Want your website to truly shine like Ohana’s?",
// }) => {
//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
//       <div className="bg-white rounded-lg shadow-xl p-6 w-11/12 max-w-md text-center">
//         <h3 className="text-2xl font-bold mb-4">Heads Up!</h3>
//         <p className="text-gray-700 mb-4">{message}</p>
//         <p className="text-sm text-gray-500 mb-6">
//           Experience the full power of Ohana's design—simply click below.
//         </p>
        
//         <Link
//           href="https://www.pickohana.com/"
//           target="_blank"
//           rel="noopener noreferrer"
//           className="block w-full text-center py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition duration-300"
//         >
//           Explore Ohana
//         </Link>
        
//       </div>
//     </div>
//   );
// };

// export default ErrorPopUp;

"use client"

import type React from "react"
import Link from "next/link"

interface ErrorPopUpProps {
  message?: string
}

const ErrorPopUp: React.FC<ErrorPopUpProps> = ({ message = "Want your website to truly shine like Ohana's?" }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 font-sans">
      <div className="bg-white rounded-xl shadow-xl p-8 w-11/12 max-w-md text-center">
        <h3 className="text-2xl font-bold mb-5 tracking-tight">Heads Up!</h3>
        <p className="text-gray-800 mb-5 text-lg">{message}</p>
        <p className="text-gray-600 mb-8">Experience the full power of Ohana's design—simply click below.</p>

        <Link
          href="https://www.pickohana.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center py-3 px-6 bg-[#4361ee] hover:bg-[#3a56d4] text-white font-medium rounded-full transition-colors duration-300"
        >
          Explore Ohana
        </Link>
      </div>
    </div>
  )
}

export default ErrorPopUp