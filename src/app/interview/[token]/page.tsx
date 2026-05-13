// // app/interview/[token]/page.tsx

// 'use client'; 

// import React from 'react';
// import { usePathname } from 'next/navigation';
// // Adjust the path to your HomePage component if it's not exactly '@/app/AIinterviewer/page'
// import HomePage from '@/app/AIinterviewer/page'; 

// const InterviewCandidatePage: React.FC = () => {
//   const pathname = usePathname();
//   // Extracts the token part of the URL (e.g., /interview/abc1234 -> abc1234)
//   const token = pathname.split('/').pop(); 

//   if (!token) {
//     return <div className="text-center p-8 text-red-600">Invalid Interview Link.</div>;
//   }
  
//   // Pass the extracted 'token' and 'INTERVIEW' view directly to HomePage
//   return (
//     <div className="min-h-screen bg-gray-100 p-8">
//       <HomePage initialToken={token} initialView="INTERVIEW" /> 
//     </div>
//   );
// };

// export default InterviewCandidatePage;