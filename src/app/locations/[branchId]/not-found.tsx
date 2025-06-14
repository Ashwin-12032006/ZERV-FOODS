import { HeartCrack } from 'lucide-react';

import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-screen-2xl mx-auto mt-4 p-4 font-montserrat h-[90vh] flex items-center justify-center">
      <div className="max-w-2xl mx-auto text-center py-16 flex flex-col items-center justify-center">
        <HeartCrack className="w-20 h-20 text-zinc-400 mb-4" />
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Location Not Found
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Sorry, the location you're looking for doesn't exist or has been removed.
        </p>
        <div className="space-x-4">
          <Link 
            href="/menu"
            className="inline-block bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-hover transition-colors"
          >
            View Our Menu
          </Link>
          <Link 
            href="/"
            className="inline-block bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
} 