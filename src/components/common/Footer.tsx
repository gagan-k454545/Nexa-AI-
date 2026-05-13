import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-100 dark:bg-gray-900 py-10 border-t border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        {/* Footer Navigation */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6 text-sm text-gray-600 dark:text-gray-400">
          {/*<Link href="/about" className="hover:underline">
            About Us
          </Link>
          <Link href="/careers" className="hover:underline">
            Careers
          </Link>*/}
          <Link href="/blog" className="hover:underline">
            Blog
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          {/* <Link href="/support" className="hover:underline">
            Support
          </Link> */}
          <Link href="/disclaimer" className="hover:underline">
            Disclaimer
          </Link>
        </div>
        
        {/* Copyright */}
        <p className="text-sm text-gray-500 dark:text-gray-500">
          © 2025 Nexa.ai. All rights reserved.
        </p>
      </div>
    </footer>
  );
}