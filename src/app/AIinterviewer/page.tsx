// 'use client';

// import React, { useState, useCallback, useMemo, ChangeEvent, FormEvent, useEffect } from 'react';
// import axios from 'axios';
// // DEMOCKED: Replaced custom hooks with Next.js hooks
// import { useRouter, useSearchParams } from 'next/navigation'; 

// // --- MOCK CONSTANTS & TYPES (Retained for local environment setup) ---
// const BASE_API_URL = 'http://localhost:8000/api/interview';

// // Recruiter auth logic (kept for local testing environment)
// const getAuthToken = () => typeof window !== 'undefined' 
//     ? localStorage.getItem('token') || 'MOCKED_RECRUITER_JWT_TOKEN' 
//     : 'MOCKED_RECRUITER_JWT_TOKEN';

// const MOCKED_RECRUITER_EMAIL = 'paieesha03@gmail.com'; 
// const getRecruiterEmail = () => typeof window !== 'undefined'
//     ? localStorage.getItem('user_email') || MOCKED_RECRUITER_EMAIL
//     : MOCKED_RECRUITER_EMAIL;

// // API Interfaces (Consistent with server.py logic)
// interface SetupResponse {
//     message: string;
//     link_for_candidate: string; // e.g., /interview/{session_token}
//     expiry_time: string;
//     generated_questions_count: number;
// }

// interface StartResponse {
//     message: string;
//     candidate: string;
//     job_position: string;
//     current_question_number: number;
//     total_questions: number;
//     question: string;
// }

// interface AnswerResponse {
//     message: string;
//     next_action: 'continue' | 'complete';
//     current_question_number?: number;
//     total_questions?: number;
//     question?: string;
//     token?: string;
// }

// interface CompleteResponse {
//     message: string;
//     candidate: string;
//     report_view: string;
//     recording_link: string;
//     shared_with: string;
// }

// const getAuthHeaders = () => ({
//     headers: {
//         Authorization: `Bearer ${getAuthToken()}`,
//     },
// });

// // --- COMPONENTS ---

// /**
//  * 1. Interview Setup Form (The recruiter side)
//  */
// const InterviewSetup: React.FC<{ onSetupSuccess: (link: string) => void }> = ({ onSetupSuccess }) => {
//     const [candidateName, setCandidateName] = useState('');
//     const [jobPosition, setJobPosition] = useState('');
//     const [jobDescription, setJobDescription] = useState('');
//     const [resumeFile, setResumeFile] = useState<File | null>(null);
//     const [isLoading, setIsLoading] = useState(false);
//     const [error, setError] = useState<string | null>(null);
//     const [link, setLink] = useState<string | null>(null);
//     const recruiterEmail = getRecruiterEmail();

//     useEffect(() => {
//         if (!localStorage.getItem('token')) {
//             localStorage.setItem('token', 'MOCKED_RECRUITER_JWT_TOKEN');
//         }
//         if (!localStorage.getItem('user_email')) {
//              localStorage.setItem('user_email', MOCKED_RECRUITER_EMAIL); 
//         }
//     }, []);

//     const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
//         if (e.target.files && e.target.files.length > 0) {
//             setResumeFile(e.target.files[0]);
//         }
//     };

//     const handleSubmit = async (e: FormEvent) => {
//         e.preventDefault();
//         if (!resumeFile || !candidateName || !jobPosition || !jobDescription) {
//             setError('All fields are required.');
//             return;
//         }

//         setIsLoading(true);
//         setError(null);
//         setLink(null);

//         const formData = new FormData();
//         formData.append('resume_file', resumeFile);
//         formData.append('candidate_name', candidateName);
//         formData.append('job_position', jobPosition);
//         formData.append('job_description', jobDescription);
        
//         try {
//             const response = await axios.post<SetupResponse>(
//                 `${BASE_API_URL}/setup`,
//                 formData,
//                 getAuthHeaders() 
//             );
            
//             // Construct the full URL using the correct Next.js dynamic route path
//             const sessionToken = response.data.link_for_candidate.split('/').pop();
//             // Full link for the candidate will be a dynamic route: /interview/[token]
//             const fullLink = `${window.location.origin}/interview/${sessionToken}`; 
//             setLink(fullLink);
//             onSetupSuccess(fullLink);

//         } catch (err) {
//             const errorMessage = axios.isAxiosError(err) && err.response 
//                 ? err.response.data.detail || err.message
//                 : 'An unknown error occurred during setup.';
//             setError(`Setup Failed: ${errorMessage}. Check if you are logged in (token is present).`);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     return (
//         <div className="p-8 max-w-2xl mx-auto bg-white rounded-xl shadow-lg space-y-4">
//             <h1 className="text-3xl font-bold text-gray-800">AI Interview Setup 🤖</h1>
//             <p className="text-sm text-gray-500">Recruiter: {recruiterEmail}</p>

//             <form onSubmit={handleSubmit} className="space-y-4">
//                 <input
//                     type="text"
//                     placeholder="Candidate Full Name"
//                     value={candidateName}
//                     onChange={(e) => setCandidateName(e.target.value)}
//                     className="w-full p-2 border border-gray-300 rounded"
//                 />
//                 <input
//                     type="text"
//                     placeholder="Job Position Title (e.g., Senior Frontend Dev)"
//                     value={jobPosition}
//                     onChange={(e) => setJobPosition(e.target.value)}
//                     className="w-full p-2 border border-gray-300 rounded"
//                 />
//                 <textarea
//                     placeholder="Full Job Description Text"
//                     value={jobDescription}
//                     onChange={(e) => setJobDescription(e.target.value)}
//                     rows={5}
//                     className="w-full p-2 border border-gray-300 rounded"
//                 />
//                 <div className="border border-gray-300 rounded p-2">
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Upload Candidate Resume (PDF/TXT)
//                     </label>
//                     <input
//                         type="file"
//                         accept=".pdf,.txt"
//                         onChange={handleFileChange}
//                         className="w-full text-sm text-gray-500 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
//                     />
//                     {resumeFile && <p className="text-xs text-green-600 mt-1">File: {resumeFile.name}</p>}
//                 </div>

//                 <button
//                     type="submit"
//                     disabled={isLoading}
//                     className={`w-full py-2 rounded text-white font-semibold transition duration-150 ${
//                         isLoading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
//                     }`}
//                 >
//                     {isLoading ? 'Analyzing Resume & Generating Link...' : 'Generate Interview Link'}
//                 </button>
//             </form>

//             {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

//             {link && (
//                 <div className="mt-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-800 rounded">
//                     <p className="font-bold">✅ Success! Share this unique link with the candidate:</p>
//                     <a 
//                         href={link} 
//                         target="_blank" 
//                         rel="noopener noreferrer" 
//                         className="block mt-2 text-indigo-600 truncate hover:underline"
//                     >
//                         {link}
//                     </a>
//                 </div>
//             )}
//         </div>
//     );
// };

// // ---------------------------------------------------------------------

// /**
//  * 2. Active Interview Session (The candidate side)
//  */
// const InterviewSession: React.FC<{ token: string }> = ({ token }) => {
//     const [interviewState, setInterviewState] = useState<'IDLE' | 'ACTIVE' | 'FINISHED' | 'ERROR'>('IDLE');
//     const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
//     const [candidateAnswer, setCandidateAnswer] = useState('');
//     const [metadata, setMetadata] = useState<{ candidate: string, position: string, total: number, current: number } | null>(null);
//     const [error, setError] = useState<string | null>(null);
//     const [isSubmitting, setIsSubmitting] = useState(false);

//     const startInterview = useCallback(async () => {
//         setError(null);
//         try {
//             const response = await axios.get<StartResponse>(`${BASE_API_URL}/start/${token}`);
//             setInterviewState('ACTIVE');
//             setCurrentQuestion(response.data.question);
//             setMetadata({
//                 candidate: response.data.candidate,
//                 position: response.data.job_position,
//                 total: response.data.total_questions,
//                 current: response.data.current_question_number,
//             });
//         } catch (err) {
//             const errorMessage = axios.isAxiosError(err) && err.response 
//                 ? err.response.data.detail || err.message
//                 : 'Could not start interview. Check link validity.';
//             setError(errorMessage);
//             setInterviewState('ERROR');
//         }
//     }, [token]);

//     useEffect(() => {
//         if (token && interviewState === 'IDLE') {
//             startInterview();
//         }
//     }, [token, interviewState, startInterview]);

//     const handleAnswerSubmit = async (e: FormEvent) => {
//         e.preventDefault();
//         if (!candidateAnswer.trim() || !currentQuestion || isSubmitting) return;

//         setIsSubmitting(true);
//         setError(null);
        
//         try {
//             const response = await axios.post<AnswerResponse>(
//                 `${BASE_API_URL}/answer/${token}`,
//                 { candidate_answer: candidateAnswer }
//             );

//             setCandidateAnswer('');

//             if (response.data.next_action === 'continue' && response.data.question) {
//                 setCurrentQuestion(response.data.question);
//                 if (metadata && response.data.current_question_number) {
//                     setMetadata(m => m ? ({ ...m, current: response.data.current_question_number! }) : null);
//                 }
//             } else if (response.data.next_action === 'complete') {
//                 setInterviewState('FINISHED');
//             }
//         } catch (err) {
//             const errorMessage = axios.isAxiosError(err) && err.response 
//                 ? err.response.data.detail || err.message
//                 : 'Failed to submit answer.';
//             setError(errorMessage);
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     if (interviewState === 'IDLE') {
//         return <div className="text-center p-8">Loading interview...</div>;
//     }
    
//     if (interviewState === 'ERROR') {
//         return <div className="text-center p-8 text-red-600">Interview Error: {error}</div>;
//     }

//     if (interviewState === 'FINISHED') {
//         return (
//             <div className="text-center p-12 bg-green-50 rounded-xl shadow-lg">
//                 <h2 className="text-4xl font-bold text-green-700 mb-4">Interview Completed! 🎉</h2>
//                 <p className="text-lg text-gray-600">Thank you for participating. Your interviewer will follow up soon.</p>
//                 <p className="mt-4 text-sm text-gray-500">The recruiter must now call the '/api/interview/complete' endpoint to generate the final report and deactivate this link.</p>
//             </div>
//         );
//     }

//     // ACTIVE state
//     return (
//         <div className="p-8 max-w-xl mx-auto bg-white rounded-xl shadow-lg space-y-6">
//             <h1 className="text-2xl font-bold text-gray-800">AI Interview for {metadata?.position}</h1>
//             <p className="text-sm text-gray-500">Candidate: {metadata?.candidate}</p>
//             {metadata && (
//                 <div className="text-lg font-semibold text-indigo-600">
//                     Question {metadata.current} of {metadata.total}
//                 </div>
//             )}
            
//             <div className="p-4 bg-gray-100 rounded-lg border-l-4 border-indigo-500">
//                 <p className="font-medium text-gray-800">{currentQuestion}</p>
//             </div>

//             {/* Simulated Voice/Text Input */}
//             <form onSubmit={handleAnswerSubmit} className="space-y-4">
//                 <textarea
//                     placeholder="Type your answer here..."
//                     value={candidateAnswer}
//                     onChange={(e) => setCandidateAnswer(e.target.value)}
//                     rows={4}
//                     className="w-full p-3 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
//                     disabled={isSubmitting}
//                 />
//                 <button
//                     type="submit"
//                     disabled={isSubmitting}
//                     className={`w-full py-2 rounded text-white font-semibold transition duration-150 ${
//                         isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
//                     }`}
//                 >
//                     {isSubmitting ? 'Sending Answer...' : 'Submit Answer & Get Next Question'}
//                 </button>
//             </form>

//             {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
//         </div>
//     );
// };

// // ---------------------------------------------------------------------

// /**
//  * 3. Report View (The recruiter side after interview is done)
//  */
// const ReportView: React.FC<{ token: string }> = ({ token }) => {
//     const [report, setReport] = useState<CompleteResponse | null>(null);
//     const [isLoading, setIsLoading] = useState(false);
//     const [error, setError] = useState<string | null>(null);
//     const recruiterEmail = getRecruiterEmail();

//     const generateReport = useCallback(async () => {
//         setIsLoading(true);
//         setError(null);
//         try {
//             // API call POST /complete/{token} requires recruiter authentication
//             const response = await axios.post<CompleteResponse>(
//                 `${BASE_API_URL}/complete/${token}`,
//                 {},
//                 getAuthHeaders()
//             );
//             setReport(response.data);
//         } catch (err) {
//             const errorMessage = axios.isAxiosError(err) && err.response 
//                 ? err.response.data.detail || err.message
//                 : 'Failed to finalize report. Ensure the interview is completed and you are the correct recruiter.';
//             setError(errorMessage);
//         } finally {
//             setIsLoading(false);
//         }
//     }, [token]);

//     useEffect(() => {
//         if (token && !report && !isLoading) {
//             generateReport();
//         }
//     }, [token, report, isLoading, generateReport]);
    
//     // Simple Markdown to HTML conversion for display
//     const renderMarkdown = (markdown: string) => {
//         return markdown
//             .split('\n')
//             .map(line => {
//                 if (line.startsWith('## ')) return `<h2 class="text-xl font-bold mt-4 mb-2">${line.substring(3)}</h2>`;
//                 if (line.startsWith('# ')) return `<h1 class="text-2xl font-bold mt-6 mb-3">${line.substring(2)}</h1>`;
//                 if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) return `<li class="ml-4 list-disc">${line.trim().substring(2)}</li>`;
//                 if (line.trim().length === 0) return '<br/>';
//                 return `<p>${line}</p>`;
//             })
//             .join('');
//     };


//     if (isLoading) {
//         return <div className="text-center p-8">Generating final report... ⏳</div>;
//     }
    
//     if (error || !report) {
//         return <div className="text-center p-8 text-red-600">Report Error: {error}</div>;
//     }

//     return (
//         <div className="p-8 max-w-4xl mx-auto bg-white rounded-xl shadow-lg space-y-6">
//             <h1 className="text-3xl font-extrabold text-indigo-700">Final AI Interview Report</h1>
//             <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 border-b pb-4">
//                 <p><strong>Candidate:</strong> {report.candidate}</p>
//                 <p><strong>Shared With:</strong> {report.shared_with} (Recruiter)</p>
//                 <p><strong>Recording Link:</strong> <a href={report.recording_link} target="_blank" className="text-indigo-500 hover:underline">Download/View Recording</a></p>
//                 <p><strong>Session Status:</strong> Completed & Deactivated</p>
//             </div>
            
//             <div 
//                 className="prose max-w-none text-gray-800"
//                 dangerouslySetInnerHTML={{ __html: renderMarkdown(report.report_view) }}
//             />
//         </div>
//     );
// };

// // ---------------------------------------------------------------------

// /**
//  * Main Page Component (Now handles Next.js routing and props)
//  */
// interface HomePageProps {
//     initialToken?: string;
//     initialView?: 'INTERVIEW' | 'REPORT' | 'SETUP';
// }

// const HomePage: React.FC<HomePageProps> = ({ initialToken, initialView }) => {
//     // DEMOCKED: Use Next.js hooks
//     const router = useRouter();
//     const searchParams = useSearchParams();
    
//     // Check search params for recruiter report view on the root path ('/')
//     const reportToken = searchParams.get('token');
//     const viewParam = searchParams.get('view');
    
//     // State to hold the link generated by the setup form, used for demonstration
//     const [generatedLink, setGeneratedLink] = useState<string | null>(null);

//     const onSetupSuccess = (link: string) => {
//         setGeneratedLink(link);
//     }

//     // Determine the current view: 
//     // 1. Check props (used for dynamic route /interview/[token] via the page.tsx wrapper)
//     // 2. Check search params (used for recruiter link /?token=X&view=report)
//     // 3. Default to SETUP
//     const currentView = useMemo<'INTERVIEW' | 'REPORT' | 'SETUP'>(() => {
//         if (initialView) return initialView; 
//         if (reportToken && viewParam === 'report') return 'REPORT';
//         return 'SETUP';
//     }, [initialView, reportToken, viewParam]);


//     // Determine the token to use
//     const urlToken = initialToken || reportToken; 

//     // --- Democked Simulation Handlers using Next.js router.push() ---

//     const handleSimulateInterviewStart = () => {
//         if (generatedLink) {
//              // Push to the dynamic route path (e.g., /interview/abc1234)
//              // The generatedLink contains the full path including the token
//              const path = new URL(generatedLink).pathname;
//              router.push(path);
//         }
//     };

//     const handleSimulateReportView = () => {
//         if (urlToken) {
//              // Push to the root route with query params
//              router.push(`/?token=${urlToken}&view=report`); 
//         }
//     };

//     return (
//         <div className="min-h-screen bg-gray-100 p-8 font-sans">
//             <div className="flex justify-center mb-8 space-x-4">
//                 <button 
//                     onClick={() => router.push('/')}
//                     className="px-4 py-2 bg-gray-200 rounded text-gray-800 hover:bg-gray-300 transition shadow"
//                 >
//                     Recruiter Setup (Home)
//                 </button>
//                 {generatedLink && currentView === 'SETUP' && (
//                     <button 
//                         onClick={handleSimulateInterviewStart}
//                         className="px-4 py-2 bg-blue-500 rounded text-white hover:bg-blue-600 transition shadow"
//                     >
//                         Simulate Candidate Interview
//                     </button>
//                 )}
//                 {urlToken && currentView === 'INTERVIEW' && (
//                     <button 
//                         onClick={handleSimulateReportView}
//                         className="px-4 py-2 bg-purple-500 rounded text-white hover:bg-purple-600 transition shadow"
//                     >
//                         Simulate Recruiter Report View
//                     </button>
//                 )}
//             </div>

//             {currentView === 'SETUP' && (
//                 <InterviewSetup onSetupSuccess={onSetupSuccess} />
//             )}
            
//             {currentView === 'INTERVIEW' && urlToken && (
//                 <InterviewSession token={urlToken} />
//             )}

//             {currentView === 'REPORT' && urlToken && (
//                 <ReportView token={urlToken} />
//             )}
            
//             {/* Display for user when they don't have a token but have a generated link */}
//             {generatedLink && currentView === 'SETUP' && (
//                    <div className="mt-6 p-4 max-w-2xl mx-auto text-sm text-center text-gray-600 border-t pt-4">
//                        <p>Click the "Simulate Candidate Interview" button above to proceed with the demonstration flow.</p>
//                    </div>
//             )}
//         </div>
//     );
// };

// export default HomePage;