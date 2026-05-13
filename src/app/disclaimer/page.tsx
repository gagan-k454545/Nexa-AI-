"use client";

import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

export default function DisclaimerPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0f172a] text-gray-200">
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-6 py-12">
        <h1 className="text-4xl font-extrabold text-[#38bdf8] mb-8 text-center">
          Disclaimer
        </h1>
        <div className="bg-[#1e293b] p-8 rounded-2xl shadow-xl border border-[#38bdf8]/20 space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              General Information
            </h2>
            <p>
              The information provided by our website/application is intended
              solely for general informational purposes. While we strive to
              ensure that the content is accurate and up to date, we make no
              representations or warranties of any kind—express or implied—
              regarding the accuracy, adequacy, validity, reliability,
              availability, or completeness of any information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              Limitation of Liability
            </h2>
            <p>
              Under no circumstances shall we be held liable for any direct,
              indirect, incidental, special, or consequential damages arising
              out of or in any way connected with your use of the site. All
              actions you take based on information provided here are strictly
              at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              External Links
            </h2>
            <p>
              This site may contain links to external websites, third-party
              content, or advertising. Please note that we do not investigate,
              monitor, or check these external resources for accuracy,
              reliability, or completeness. We are not responsible for any
              content, practices, or policies of third-party sites.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              Professional Advice
            </h2>
            <p>
              The content provided on this site should not be interpreted as
              professional, financial, legal, or medical advice. You are advised
              to consult qualified professionals before making any decisions
              based on the information provided here.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              Consent
            </h2>
            <p>
              By using our website/application, you hereby consent to our
              disclaimer and agree to its terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#38bdf8] mb-3">
              Updates
            </h2>
            <p>
              We may update this disclaimer from time to time to reflect changes
              in our practices or for other operational, legal, or regulatory
              reasons. We encourage you to review this page periodically to stay
              informed about our disclaimer terms.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
