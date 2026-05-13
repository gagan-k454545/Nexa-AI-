"use client";

import React, { useState, useEffect } from 'react';
import { Disclosure } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { SparklesCore } from '@/components/sections/ui/Sparkles';

const privacySections = [
  {
    title: "1. The Information We Collect",
    content:
      "We may collect, process, store, and otherwise utilize a broad spectrum of information that relates to or identifies you, either directly or indirectly. This includes, but is not limited to: personal identifiers (such as your full name, residential address, email address, and contact number), demographic information (such as age, gender, occupation, and preferences), technical identifiers (including IP addresses, browser types, operating system details, device identifiers, and geolocation metadata), as well as any other data that may be voluntarily submitted by you in the course of engaging with our services. Additionally, information may be automatically captured through cookies, beacons, log files, and tracking technologies deployed across our platforms, some of which may operate silently to enhance analytical insights and operational efficiencies.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "The utilization of your information is multifaceted and may serve purposes both explicit and implicit. We may employ the data for the facilitation of transactions, verification of identity, provision of customized user experiences, enforcement of policies, compliance with applicable laws, and fulfillment of contractual obligations. Furthermore, such information may be leveraged for advanced analytics, predictive modeling, and algorithmic assessments aimed at improving efficiency. Communications—whether via electronic mail, push notifications, SMS, or other channels—may be transmitted periodically, containing both transactional and promotional content, notwithstanding your stated preferences, subject to regulatory limitations.",
  },
  {
    title: "3. Data Sharing and Disclosure",
    content:
      "We may disclose or transmit your information to trusted affiliates, subsidiaries, contractors, or service providers who perform functions on our behalf. Such entities are contractually bound to observe confidentiality and data security protocols, though absolute compliance cannot be guaranteed. Disclosure may also occur in legally mandated circumstances, such as responding to lawful subpoenas, regulatory investigations, judicial proceedings, or governmental requests. In the event of a corporate merger, acquisition, restructuring, or asset transfer, your information may be considered a transferable business asset.",
  },
  {
    title: "4. Your Choices and Rights",
    content:
      "While you may exercise rights concerning your data, such as access, rectification, erasure, restriction of processing, or portability, implementation may be subject to operational feasibility, legal limitations, and verification requirements. Opt-out mechanisms may be available with respect to promotional communications; however, transactional or service-related notifications may continue. The process of fulfilling data-related requests may involve identity authentication, and responses will be provided within a timeframe deemed reasonable.",
  },
  {
    title: "5. Data Security",
    content:
      "We implement layered security, utilizing technical and organizational safeguards to preserve integrity, confidentiality, and availability of your information. These include encryption protocols, access controls, intrusion detection, periodic audits, and personnel training. Nevertheless, no electronic system can be guaranteed to be infallible, and liability for breaches, interceptions, or unauthorized disclosures is disclaimed. Users are encouraged to adopt personal security measures, such as safeguarding credentials, to augment protection.",
  },
  {
    title: "6. Cookies and Tracking Technologies",
    content:
      "Cookies, pixels, and related tracking technologies are utilized to personalize your experience, analyze user behavior, and optimize service performance. These tools enable the collection of granular data points, such as session duration, clickstream activity, and preference tracking. You may adjust browser settings to block or delete cookies; however, certain functionalities may be impaired as a result. Third-party advertisers may also deploy cookies beyond our control, subject to their own policies.",
  },
  {
    title: "7. International Data Transfers",
    content:
      "Your information may be transferred to, stored in, and processed in jurisdictions outside of your country of residence, which may not have equivalent data protection laws. By continuing to use our services, you explicitly consent to such cross-border transfers. We endeavor to implement adequate safeguards, such as standard contractual clauses or recognized legal frameworks, to ensure your information receives a comparable level of protection.",
  },
  {
    title: "8. Children's Privacy",
    content:
      "Our services are not directed toward individuals under the age of 18, and we do not knowingly collect personal data from minors. Should we become aware that such information has been inadvertently obtained, we will take immediate steps to delete it from our systems. Parents and guardians are strongly encouraged to supervise minors' online activities to ensure safe and compliant usage.",
  },
  {
    title: "9. Retention of Information",
    content:
      "Information collected may be retained for as long as is necessary to fulfill the purposes outlined in this policy, to comply with applicable legal obligations, resolve disputes, enforce agreements, or as otherwise permitted by law. Retention periods may vary based on the category of data, operational necessity, and regulatory requirements. Once data is no longer required, it will be securely deleted or anonymized.",
  },
  {
    title: "10. Changes to This Policy",
    content:
      "This Privacy Policy may be revised or updated at our discretion to reflect changes in legal requirements, technology, business strategies, or operational practices. Any amendments shall be published on this page with the 'effective date' updated. It is your responsibility to review this policy periodically. Continued use of our services after updates constitutes acceptance of the revised policy.",
  },
];

export default function PrivacyPolicyPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const filteredSections = privacySections.filter(
    (section) =>
      section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 relative">
      <Navbar />

      {/* Sparkles Background */}
      {/* ✅ Sparkles background only in content area */}
      <div className="absolute top-0 left-0 w-full h-[80%] z-0">
        <SparklesCore
            id="tsparticlesprivacy"
            background="transparent"
            minSize={2.5}
            maxSize={1.5}
            particleDensity={100}
            className="w-full h-full"
            particleColor="#ffffff"
        />
    </div>

      {/* <div className="absolute inset-0 z-0">
        <SparklesCore
          id="tsparticlesprivacy"
          background="transparent"
          minSize={1}
          maxSize={2.5}
          particleDensity={120}
          className="w-full h-full"
          particleColor="#3b82f6"
        />
      </div> */}

      <main className="flex-grow relative z-10">
        <div className="container mx-auto px-4 py-12 md:py-24">
          {/* Header */}
          <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 dark:text-white mb-6">
              Privacy <span className="mb-5 text-blue-600 dark:text-blue-400">Policy</span>
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto mb-8">
              This Privacy Policy outlines, in extensive detail, the multifaceted mechanisms governing how your data is collected, processed, and safeguarded under our operational framework.
            </p>
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Last Updated: September 11, 2025
            </div>
          </div>

          {/* Search Box */}
          <div className={`relative mb-12 max-w-2xl mx-auto transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search privacy topics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-10 py-4 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 shadow-lg transition-all duration-300"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Results Count */}
          {searchTerm && (
            <div className={`max-w-3xl mx-auto mb-6 transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Found {filteredSections.length} section{filteredSections.length !== 1 ? 's' : ''} matching "{searchTerm}"
              </p>
            </div>
          )}

          {/* Accordion Sections */}
          <div className={`max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {filteredSections.length > 0 ? (
              filteredSections.map((section, index) => (
                <Disclosure key={index} as="div" className="border-b border-gray-100 dark:border-gray-800 last:border-none">
                  {({ open }) => (
                    <>
                      <Disclosure.Button className="flex w-full justify-between items-start md:items-center p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300">
                        <span className="font-semibold text-lg text-gray-800 dark:text-white pr-4">{section.title}</span>
                        <ChevronDownIcon className={`flex-shrink-0 h-5 w-5 text-gray-400 mt-1 md:mt-0 transition-transform duration-300 ${open ? "rotate-180 transform" : ""}`} />
                      </Disclosure.Button>
                      <Disclosure.Panel className="px-6 pb-6 text-gray-700 dark:text-gray-300 leading-relaxed transition-all duration-500 ease-in-out">
                        {section.content}
                      </Disclosure.Panel>
                    </>
                  )}
                </Disclosure>
              ))
            ) : (
              <div className="text-center py-12 px-6">
                <div className="animate-bounce mx-auto w-16 h-16 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">No results found</h3>
                <p className="text-gray-500 dark:text-gray-400">Sorry, we couldn't find any matches for "{searchTerm}". Please try different keywords.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}


// "use client";

// import React, { useState, useEffect } from 'react';
// import { Disclosure } from '@headlessui/react';
// import { ChevronDownIcon } from '@heroicons/react/20/solid';
// import Navbar from '@/components/common/Navbar';
// import Footer from '@/components/common/Footer';

// const privacySections = [
//     {
//         title: "1. The Information We Collect",
//         content: "We may collect, process, store, and otherwise utilize a broad spectrum of information that relates to or identifies you, either directly or indirectly. This includes, but is not limited to: personal identifiers (such as your full name, residential address, email address, and contact number), demographic information (such as age, gender, occupation, and preferences), technical identifiers (including IP addresses, browser types, operating system details, device identifiers, and geolocation metadata), as well as any other data that may be voluntarily submitted by you in the course of engaging with our services. Additionally, information may be automatically captured through cookies, beacons, log files, and tracking technologies deployed across our platforms, some of which may operate silently to enhance analytical insights and operational efficiencies.",
//     },
//     {
//         title: "2. How We Use Your Information",
//         content: "The utilization of your information is multifaceted and may serve purposes both explicit and implicit. We may employ the data for the facilitation of transactions, verification of identity, provision of customized user experiences, enforcement of policies, compliance with applicable laws, and fulfillment of contractual obligations. Furthermore, such information may be leveraged for advanced analytics, predictive modeling, and algorithmic assessments aimed at improving efficiency. Communications—whether via electronic mail, push notifications, SMS, or other channels—may be transmitted periodically, containing both transactional and promotional content, notwithstanding your stated preferences, subject to regulatory limitations.",
//     },
//     {
//         title: "3. Data Sharing and Disclosure",
//         content: "We may disclose or transmit your information to trusted affiliates, subsidiaries, contractors, or service providers who perform functions on our behalf. Such entities are contractually bound to observe confidentiality and data security protocols, though absolute compliance cannot be guaranteed. Disclosure may also occur in legally mandated circumstances, such as responding to lawful subpoenas, regulatory investigations, judicial proceedings, or governmental requests. In the event of a corporate merger, acquisition, restructuring, or asset transfer, your information may be considered a transferable business asset.",
//     },
//     {
//         title: "4. Your Choices and Rights",
//         content: "While you may exercise rights concerning your data, such as access, rectification, erasure, restriction of processing, or portability, implementation may be subject to operational feasibility, legal limitations, and verification requirements. Opt-out mechanisms may be available with respect to promotional communications; however, transactional or service-related notifications may continue. The process of fulfilling data-related requests may involve identity authentication, and responses will be provided within a timeframe deemed reasonable.",
//     },
//     {
//         title: "5. Data Security",
//         content: "We implement layered security, utilizing technical and organizational safeguards to preserve integrity, confidentiality, and availability of your information. These include encryption protocols, access controls, intrusion detection, periodic audits, and personnel training. Nevertheless, no electronic system can be guaranteed to be infallible, and liability for breaches, interceptions, or unauthorized disclosures is disclaimed. Users are encouraged to adopt personal security measures, such as safeguarding credentials, to augment protection.",
//     },
//     {
//         title: "6. Cookies and Tracking Technologies",
//         content: "Cookies, pixels, and related tracking technologies are utilized to personalize your experience, analyze user behavior, and optimize service performance. These tools enable the collection of granular data points, such as session duration, clickstream activity, and preference tracking. You may adjust browser settings to block or delete cookies; however, certain functionalities may be impaired as a result. Third-party advertisers may also deploy cookies beyond our control, subject to their own policies.",
//     },
//     {
//         title: "7. International Data Transfers",
//         content: "Your information may be transferred to, stored in, and processed in jurisdictions outside of your country of residence, which may not have equivalent data protection laws. By continuing to use our services, you explicitly consent to such cross-border transfers. We endeavor to implement adequate safeguards, such as standard contractual clauses or recognized legal frameworks, to ensure your information receives a comparable level of protection.",
//     },
//     {
//         title: "8. Children's Privacy",
//         content: "Our services are not directed toward individuals under the age of 18, and we do not knowingly collect personal data from minors. Should we become aware that such information has been inadvertently obtained, we will take immediate steps to delete it from our systems. Parents and guardians are strongly encouraged to supervise minors' online activities to ensure safe and compliant usage.",
//     },
//     {
//         title: "9. Retention of Information",
//         content: "Information collected may be retained for as long as is necessary to fulfill the purposes outlined in this policy, to comply with applicable legal obligations, resolve disputes, enforce agreements, or as otherwise permitted by law. Retention periods may vary based on the category of data, operational necessity, and regulatory requirements. Once data is no longer required, it will be securely deleted or anonymized.",
//     },
//     {
//         title: "10. Changes to This Policy",
//         content: "This Privacy Policy may be revised or updated at our discretion to reflect changes in legal requirements, technology, business strategies, or operational practices. Any amendments shall be published on this page with the 'effective date' updated. It is your responsibility to review this policy periodically. Continued use of our services after updates constitutes acceptance of the revised policy.",
//     },
// ];

// // Floating particles component for background decoration
// const FloatingParticles = () => {
//     return (
//         <div className="absolute inset-0 overflow-hidden pointer-events-none">
//             {[...Array(15)].map((_, i) => (
//                 <div
//                     key={i}
//                     className="absolute rounded-full opacity-10 animate-float"
//                     style={{
//                         width: Math.floor(Math.random() * 20) + 10 + 'px',
//                         height: Math.floor(Math.random() * 20) + 10 + 'px',
//                         top: Math.floor(Math.random() * 100) + '%',
//                         left: Math.floor(Math.random() * 100) + '%',
//                         backgroundColor: i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#8b5cf6' : '#10b981',
//                         animationDelay: (i * 0.7) + 's',
//                         animationDuration: (Math.random() * 15) + 10 + 's',
//                     }}
//                 />
//             ))}
//         </div>
//     );
// };

// export default function PrivacyPolicyPage() {
//     const [searchTerm, setSearchTerm] = useState('');
//     const [isVisible, setIsVisible] = useState(false);

//     useEffect(() => {
//         setIsVisible(true);
//     }, []);

//     const filteredSections = privacySections.filter(section =>
//         section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         section.content.toLowerCase().includes(searchTerm.toLowerCase())
//     );

//     return (
//         <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 relative">
//             <Navbar />
            
//             {/* Animated background elements */}
//             <div className="absolute top-0 left-0 w-full h-110 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 opacity-50"></div>
//             <FloatingParticles />

//             <main className="flex-grow relative z-10">
//                 <div className="container mx-auto px-4 py-12 md:py-24">
//                     {/* Header with animation */}
//                     <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
//                         <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 dark:text-white mb-6">
//                             Privacy <span className="text-blue-600 dark:text-blue-400">Policy</span>
//                         </h1>
//                         <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6 rounded-full"></div>
//                         <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto mb-8">
//                             This Privacy Policy outlines, in extensive detail, the multifaceted mechanisms governing how your data is collected, processed, and safeguarded under our operational framework.
//                         </p>
                        
//                         {/* Last updated badge */}
//                         <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium animate-pulse">
//                             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                             </svg>
//                             Last Updated: September 11, 2025
//                         </div>
//                     </div>

//                     {/* Search Box with animation */}
//                     <div className={`relative mb-12 max-w-2xl mx-auto transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
//                         <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400">
//                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                             </svg>
//                         </div>
//                         <input
//                             type="text"
//                             placeholder="Search privacy topics..."
//                             value={searchTerm}
//                             onChange={(e) => setSearchTerm(e.target.value)}
//                             className="w-full pl-12 pr-10 py-4 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 shadow-lg transition-all duration-300"
//                         />
//                         {searchTerm && (
//                             <button 
//                                 onClick={() => setSearchTerm('')}
//                                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
//                             >
//                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                                 </svg>
//                             </button>
//                         )}
//                     </div>

//                     {/* Results count */}
//                     {searchTerm && (
//                         <div className={`max-w-3xl mx-auto mb-6 transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
//                             <p className="text-sm text-gray-500 dark:text-gray-400">
//                                 Found {filteredSections.length} section{filteredSections.length !== 1 ? 's' : ''} matching "{searchTerm}"
//                             </p>
//                         </div>
//                     )}

//                     {/* Accordion Sections */}
//                     <div className={`max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
//                         {filteredSections.length > 0 ? (
//                             filteredSections.map((section, index) => (
//                                 <Disclosure key={index} as="div" className="border-b border-gray-100 dark:border-gray-800 last:border-none">
//                                     {({ open }) => (
//                                         <>
//                                             <Disclosure.Button className="flex w-full justify-between items-start md:items-center p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300">
//                                                 <span className="font-semibold text-lg text-gray-800 dark:text-white pr-4">{section.title}</span>
//                                                 <ChevronDownIcon
//                                                     className={`flex-shrink-0 h-5 w-5 text-gray-400 mt-1 md:mt-0 transition-transform duration-300 ${
//                                                         open ? "rotate-180 transform" : ""
//                                                     }`}
//                                                 />
//                                             </Disclosure.Button>
//                                             <Disclosure.Panel className="px-6 pb-6 text-gray-700 dark:text-gray-300 leading-relaxed transition-all duration-500 ease-in-out">
//                                                 {section.content}
//                                             </Disclosure.Panel>
//                                         </>
//                                     )}
//                                 </Disclosure>
//                             ))
//                         ) : (
//                             <div className="text-center py-12 px-6">
//                                 <div className="animate-bounce mx-auto w-16 h-16 mb-4">
//                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                     </svg>
//                                 </div>
//                                 <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">No results found</h3>
//                                 <p className="text-gray-500 dark:text-gray-400">
//                                     Sorry, we couldn't find any matches for "{searchTerm}". Please try different keywords.
//                                 </p>
//                             </div>
//                         )}
//                     </div>

                    
//                 </div>
//             </main>

//             <Footer />
            
//             {/* Add custom styles for animations */}
//             <style jsx>{`
//                 @keyframes float {
//                     0% {
//                         transform: translateY(0) rotate(0deg);
//                     }
//                     50% {
//                         transform: translateY(-20px) rotate(10deg);
//                     }
//                     100% {
//                         transform: translateY(0) rotate(0deg);
//                     }
//                 }
//                 .animate-float {
//                     animation: float 10s ease-in-out infinite;
//                 }
//             `}</style>
//         </div>
//     );
// }






// "use client";

// import React, { useState } from 'react';
// import { Disclosure } from '@headlessui/react';
// import { ChevronDownIcon } from '@heroicons/react/20/solid';
// import Navbar from '@/components/common/Navbar';
// import Footer from '@/components/common/Footer';

// const privacySections = [
//     {
//         title: "1. The Information We Collect",
//         content: "We collect information to provide and improve our services. This includes personal data you provide directly (like your name and email) and data collected automatically (like your device type and usage patterns).",
//     },
//     {
//         title: "2. How We Use Your Information",
//         content: "Your data is used to operate, maintain, and enhance our services. We use it to personalize your experience, process transactions, and communicate with you about your account. We do not sell or rent your personal data to third parties.",
//     },
//     {
//         title: "3. Data Sharing and Disclosure",
//         content: "We may share your information with trusted third-party service providers who assist us in operating our business. These partners are legally bound to keep your information confidential. We may also disclose data to comply with legal obligations.",
//     },
//     {
//         title: "4. Your Choices and Rights",
//         content: "You have full control over your data. You can access, update, or request the deletion of your personal information at any time through your account settings. You can also opt out of certain data collection or marketing communications.",
//     },
//     {
//         title: "5. Data Security",
//         content: "We are committed to protecting your data. We implement industry-standard security measures, including encryption and secure servers, to safeguard your information from unauthorized access. While no system is 100% secure, we take every reasonable precaution.",
//     },
//     {
//         title: "6. Changes to This Policy",
//         content: "We may update this Privacy Policy periodically to reflect changes in our practices. We will notify you of any significant updates by posting the new policy on this page and updating the effective date at the top.",
//     },
// ];

// export default function PrivacyPolicyPage() {
//     const [searchTerm, setSearchTerm] = useState('');

//     const filteredSections = privacySections.filter(section =>
//         section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         section.content.toLowerCase().includes(searchTerm.toLowerCase())
//     );

//     return (
//         <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950">
//             <Navbar />

//             <main className="flex-grow">
//                 <div className="container mx-auto px-4 py-12 md:py-24">
//                     <h1 className="text-4xl font-extrabold text-center text-gray-800 dark:text-white mb-4">
//                         Privacy Policy
//                     </h1>
//                     <p className="text-lg text-gray-700 dark:text-gray-300 text-center max-w-2xl mx-auto mb-12">
//                         Your privacy is important to us. This policy outlines how we handle your data with transparency and care.
//                     </p>

//                     <div className="relative mb-8 max-w-xl mx-auto">
//                         <input
//                             type="text"
//                             placeholder="Search for a topic..."
//                             value={searchTerm}
//                             onChange={(e) => setSearchTerm(e.target.value)}
//                             className="w-full pl-12 pr-4 py-3 rounded-full bg-white dark:bg-gray-800 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
//                         />
//                         <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
//                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                             </svg>
//                         </div>
//                     </div>

//                     <div className="max-w-3xl mx-auto bg-gray-100 dark:bg-gray-900 rounded-xl p-4 md:p-8">
//                         {filteredSections.length > 0 ? (
//                             filteredSections.map((section, index) => (
//                                 <Disclosure key={index} as="div" className="mb-4">
//                                     {({ open }) => (
//                                         <>
//                                             <Disclosure.Button className="flex w-full justify-between items-center rounded-lg bg-white dark:bg-gray-800 px-6 py-4 text-left text-lg font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
//                                                 <span>{section.title}</span>
//                                                 <ChevronDownIcon className={${open ? 'rotate-180 transform' : ''} h-6 w-6 text-gray-400 transition-transform duration-200} />
//                                             </Disclosure.Button>
//                                             <Disclosure.Panel className="px-6 pt-4 pb-2 text-md text-gray-700 dark:text-gray-300">
//                                                 {section.content}
//                                             </Disclosure.Panel>
//                                         </>
//                                     )}
//                                 </Disclosure>
//                             ))
//                         ) : (
//                             <div className="text-center text-gray-500 dark:text-gray-400 py-8">
//                                 No results found. Please try a different search term.
//                             </div>
//                         )}
//                     </div>

//                     <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
//                         This policy is effective as of September 11, 2025.
//                     </p>
//                 </div>
//             </main>

//             <Footer />
//         </div>
//     );
// }





// "use client";

// import React, { useState } from 'react';
// import { Disclosure } from '@headlessui/react';
// import { ChevronDownIcon } from '@heroicons/react/20/solid';
// import Navbar from '@/components/common/Navbar';
// import Footer from '@/components/common/Footer';

// const privacySections = [
//     {
//         title: "1. The Information We Collect",
//         content: "We collect information to provide and improve our services. This includes personal data you provide directly (like your name and email) and data collected automatically (like your device type and usage patterns).",
//     },
//     {
//         title: "2. How We Use Your Information",
//         content: "Your data is used to operate, maintain, and enhance our services. We use it to personalize your experience, process transactions, and communicate with you about your account. We do not sell or rent your personal data to third parties.",
//     },
//     {
//         title: "3. Data Sharing and Disclosure",
//         content: "We may share your information with trusted third-party service providers who assist us in operating our business. These partners are legally bound to keep your information confidential. We may also disclose data to comply with legal obligations.",
//     },
//     {
//         title: "4. Your Choices and Rights",
//         content: "You have full control over your data. You can access, update, or request the deletion of your personal information at any time through your account settings. You can also opt out of certain data collection or marketing communications.",
//     },
//     {
//         title: "5. Data Security",
//         content: "We are committed to protecting your data. We implement industry-standard security measures, including encryption and secure servers, to safeguard your information from unauthorized access. While no system is 100% secure, we take every reasonable precaution.",
//     },
//     {
//         title: "6. Changes to This Policy",
//         content: "We may update this Privacy Policy periodically to reflect changes in our practices. We will notify you of any significant updates by posting the new policy on this page and updating the effective date at the top.",
//     },
// ];

// export default function PrivacyPolicyPage() {
//     const [searchTerm, setSearchTerm] = useState('');

//     const filteredSections = privacySections.filter(section =>
//         section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         section.content.toLowerCase().includes(searchTerm.toLowerCase())
//     );

//     return (
//         <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950">
//             <Navbar />

//             <main className="flex-grow">
//                 <div className="container mx-auto px-4 py-12 md:py-24">
//                     <h1 className="text-4xl font-extrabold text-center text-gray-800 dark:text-white mb-4">
//                         Privacy Policy
//                     </h1>
//                     <p className="text-lg text-gray-700 dark:text-gray-300 text-center max-w-2xl mx-auto mb-12">
//                         Your privacy is important to us. This policy outlines how we handle your data with transparency and care.
//                     </p>

//                     <div className="relative mb-8 max-w-xl mx-auto">
//                         <input
//                             type="text"
//                             placeholder="Search for a topic..."
//                             value={searchTerm}
//                             onChange={(e) => setSearchTerm(e.target.value)}
//                             className="w-full pl-12 pr-4 py-3 rounded-full bg-white dark:bg-gray-800 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
//                         />
//                         <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
//                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                             </svg>
//                         </div>
//                     </div>

//                     <div className="max-w-3xl mx-auto bg-gray-100 dark:bg-gray-900 rounded-xl p-4 md:p-8">
//                         {filteredSections.length > 0 ? (
//                             filteredSections.map((section, index) => (
//                                 <Disclosure key={index} as="div" className="mb-4">
//                                     {({ open }) => (
//                                         <>
//                                             <Disclosure.Button className="flex w-full justify-between items-center rounded-lg bg-white dark:bg-gray-800 px-6 py-4 text-left text-lg font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
//                                                 <span>{section.title}</span>
//                                                 <ChevronDownIcon className={`${open ? 'rotate-180 transform' : ''} h-6 w-6 text-gray-400 transition-transform duration-200`} />
//                                             </Disclosure.Button>
//                                             <Disclosure.Panel className="px-6 pt-4 pb-2 text-md text-gray-700 dark:text-gray-300">
//                                                 {section.content}
//                                             </Disclosure.Panel>
//                                         </>
//                                     )}
//                                 </Disclosure>
//                             ))
//                         ) : (
//                             <div className="text-center text-gray-500 dark:text-gray-400 py-8">
//                                 No results found. Please try a different search term.
//                             </div>
//                         )}
//                     </div>

//                     <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
//                         This policy is effective as of September 11, 2025.
//                     </p>
//                 </div>
//             </main>

//             <Footer />
//         </div>
//     );
// }