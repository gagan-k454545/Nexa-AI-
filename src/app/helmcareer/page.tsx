'use client';

import { useState, useEffect, ReactElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { SparklesCore } from '@/components/sections/ui/Sparkles';
import ReportGenerator from './ReportGenerator';
import { AlertTriangle } from 'lucide-react';

// ---------------------------------------------
// UPDATED STRUCTURED RESUME DATA INTERFACES
// ---------------------------------------------
interface ExperienceEntry {
    title: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string;
    location?: string;
    current?: boolean;
}

interface EducationEntry {
    degree: string;
    institution: string;
    gradDate: string;
    location?: string;
    gpa?: string;
}

interface ContactInfo {
    name: string;
    email: string;
    phone: string;
    linkedin: string;
    photoUrl: string;
    title?: string;
    location?: string;
}

interface ResumeData {
    contact: ContactInfo;
    summary: string;
    experience: ExperienceEntry[];
    education: EducationEntry[];
    skills: string;
    projects: string;
    certifications: string;
}

// --- Professional Resume Templates ---
interface ResumeTemplate {
    id: string;
    name: string;
    category: 'Professional' | 'Tech/Engineering' | 'Academic/Research' | 'Creative' | 'Basic';
    preview: string;
    style: 'modern' | 'executive' | 'creative' | 'minimal' | 'tech' | 'academic';
}

const RESUME_TEMPLATES: ResumeTemplate[] = [
    {
        id: 'modern',
        name: 'Standard Professional (Chronological)',
        category: 'Professional',
        preview: 'Balanced, highly readable, and safe for most industries. Great default choice.',
        style: 'modern'
    },
    {
        id: 'executive',
        name: 'Executive & Senior Leadership',
        category: 'Professional', 
        preview: 'Formal, sophisticated layout for C-suite and senior management. Focuses on impact.',
        style: 'executive'
    },
    {
        id: 'tech',
        name: 'Technical & Engineering',
        category: 'Tech/Engineering',
        preview: 'Optimized for developers and engineers. Prioritizes skills and project sections.',
        style: 'tech'
    },
    {
        id: 'academic',
        name: 'Academic (CV) & Research',
        category: 'Academic/Research',
        preview: 'Classic CV format. Emphasizes education, publications, and grants.',
        style: 'academic'
    },
    {
        id: 'creative',
        name: 'Creative & Marketing',
        category: 'Creative',
        preview: 'Visually engaging design for designers, media, and marketing professionals.',
        style: 'creative'
    },
    {
        id: 'minimal',
        name: 'Minimalist & ATS-Optimized',
        category: 'Basic',
        preview: 'Extremely clean, content-focused layout. Ideal for high ATS readability.',
        style: 'minimal'
    }
];

// ---------------------------------------------
// NEW FEATURES INTERFACES
// ---------------------------------------------

interface Message {
    text: string;
    sender: 'user' | 'bot';
}

interface Course {
    name: string;
    source: string;
    url: string;
}

interface Job {
    title: string;
    company: string;
    description: string;
    url: string;
}

interface MessageData {
    text: string;
    type: 'success' | 'error';
}

interface PageProps {
    resumeText: string;
    setMessage: (message: MessageData) => void;
    isAuthError: boolean;
    setIsAuthError: (error: boolean) => void;
    isRateLimited: boolean;
    setIsRateLimited: (isLimited: boolean) => void;
    resetTime: string;
    // 🔥 NEW: Trial Expiration State
    isTrialExpired: boolean; 
    setIsTrialExpired: (isExpired: boolean) => void;
}

interface HomePageProps {
    setResumeText: (text: string) => void;
    setMessage: (message: MessageData) => void;
}

interface BuilderPageProps {
    setResumeText: (text: string) => void;
    setMessage: (message: MessageData) => void;
    isAuthError: boolean;
    setIsAuthError: (error: boolean) => void;
}

interface NavigationProps {
    currentPage: string;
    setCurrentPage: (pageId: string) => void;
}

interface StepProps {
    data: ResumeData;
    setData: (data: ResumeData) => void;
    nextStep: () => void;
    prevStep: () => void;
    setMessage: (message: MessageData) => void;
}

// NEW FEATURES INTERFACES
interface Step {
    question: string;
    options: string[];
}

interface RoleSuggestion {
    role: string;
    match_score: number;
    description: string;
}

interface RoadmapStep {
    phase: string;
    duration: string;
    technologies: string[];
    resources: string[];
}

interface Roadmap {
    title: string;
    description: string;
    steps: RoadmapStep[];
}

interface ReviewResult {
    score: number;
    summary: string;
    actionable_items: string[];
}

// A simple message modal component to display notifications.
const MessageModal = ({ message }: { message: MessageData | null }) => {
    if (!message) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            className={`fixed bottom-4 right-4 p-4 rounded-xl shadow-lg transition-all duration-300 transform
        ${message.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'} z-50`}
        >
            <p>{message.text}</p>
        </motion.div>
    );
};

const getNextResetTime = (): string => {
  const nowUtc = new Date();
  const tomorrowUtc = new Date(
    nowUtc.getUTCFullYear(),
    nowUtc.getUTCMonth(),
    nowUtc.getUTCDate() + 1, // Move to the next day
    0, // Midnight (00:00:00)
    0, 
    0,
    0
  );

  // Convert to user's local time string for display
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'short',
    year: 'numeric', 
    month: 'short',
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit', 
    timeZoneName: 'short' 
  };
  return tomorrowUtc.toLocaleTimeString(undefined, options);
};



// Custom hook to handle authenticated API requests
const useAuthenticatedRequest = (setIsAuthError: (error: boolean) => void, resetTime: string, 
    setIsRateLimited: (isLimited: boolean) => void, setIsTrialExpired: (isExpired: boolean) => void) => {
    const makeAuthenticatedRequest = async (path: string, options: RequestInit = {}): Promise<Response> => {
        const token = localStorage.getItem("token");
        if (!token) {
            setIsAuthError(true);
            return new Response(JSON.stringify({ message: "User is not authenticated. Please log in." }), { status: 401 });
        }

        const headers = {
            ...options.headers,
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
        };

        const res = await fetch(`${path}`, { ...options, headers });

        if (res.status === 401) {
            toast.error("Authentication failed. Your session may have expired. Please log in again.");
            localStorage.removeItem("token");
            setIsAuthError(true);
            return res;
        }

        if (res.status === 403) {
            toast.error("Trial Expired! Please subscribe to continue.");
            setIsTrialExpired(true);
            // Return a custom Response object so the calling function doesn't crash trying to process a 403 error body
            return new Response(JSON.stringify({ message: "Trial Expired" }), { status: 403 });
        }

        if (res.status === 429) {
                const limitMessage = `Daily chat request limit reached. Your limit will reset at **${resetTime}**.`;
                
                // ENHANCED TOAST: Showing the reset time
                toast.error(() => (
                  <div>
                    <p className="font-bold">Daily Chat Limit Reached! 🛑</p>
                    <p className="text-sm mt-1">Please try again after <b className="text-white">{resetTime}</b>.</p>
                  </div>
                ), { duration: 6000 }); 
        
                postMessage((prev: any) => [...prev, { text: limitMessage, sender: "bot" }]);
                setIsRateLimited(true);
                return res;
              }
        

        setIsAuthError(false);
        setIsRateLimited(false);
        setIsTrialExpired(false);
        return res;
    };

    return { makeAuthenticatedRequest };
};

// The main application component that manages state and page rendering.
const App = () => {
    const [resumeText, setResumeText] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<string>('home');
    const [message, setMessage] = useState<MessageData | null>(null);
    const [isAuthError, setIsAuthError] = useState(false);
    const [isRateLimited, setIsRateLimited] = useState(false); 
    const [resetTime, setResetTime] = useState("");
    const [isTrialExpired, setIsTrialExpired] = useState(false);

    // ⭐ NEW: Set the initial reset time
    useEffect(() => {
        setResetTime(getNextResetTime());
    }, []);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const pages: Record<string, ReactElement> = {
        home: <HomePage setResumeText={setResumeText} setMessage={setMessage} />,
        create_resume: <ProfessionalResumeBuilder setResumeText={setResumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} />,
        // NEW FEATURES ADDED HERE
        checker: <ResumeCheckerPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        career_quiz: <CareerQuizPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        skill_map: <SkillToCareerPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        roadmaps: <LearningRoadmapsPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        // EXISTING FEATURES
        courses: <CoursesPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        interviews: <InterviewQuestionsPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        mock: <MockInterviewPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        jobs: <JobsPage resumeText={resumeText} setMessage={setMessage} isAuthError={isAuthError} setIsAuthError={setIsAuthError} isRateLimited={isRateLimited} setIsRateLimited={setIsRateLimited} resetTime={resetTime} isTrialExpired={isTrialExpired} setIsTrialExpired={setIsTrialExpired}/>,
        // ReportGenerator is already mapped correctly here
        report: <ReportGenerator />,
    };

    return (
        <div className="absolute top-0 left-0 w-full">
            <Navbar />
            <div className="bg-gray-950 min-h-screen font-sans flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 w-full h-full z-0">
                    <SparklesCore
                        id="tsparticlesfullpage"
                        background="transparent"
                        minSize={2.5}
                        maxSize={1.5}
                        particleDensity={100}
                        className="w-full h-full"
                        particleColor="#FFFFFF"
                    />
                </div>
                <div className="absolute inset-0 bg-transparent opacity-80 z-0"></div>
                <Header />
                <div className="w-full flex-1 flex flex-col items-center p-4 z-10">
                    <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
                    <div className="w-full max-w-4xl bg-white/5 backdrop-blur-lg rounded-md shadow-md shadow-purple-500/20 p-8 md:p-12 mt-6 border border-white/10">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentPage}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -20, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                {pages[currentPage]}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
                <AnimatePresence>
                    <MessageModal message={message} />
                </AnimatePresence>
                <Toaster />
            </div>
            <Footer />
        </div>
    );
};

export const Header = () => (
    <header className="py-6 w-full text-center z-20">
        <h1 className="text-5xl font-extrabold tracking-tight">
            <span className="bg-clip-text text-transparent bg-purple-400">
                NexaCareer
            </span>
        </h1>
        <p className="text-sm text-gray-400 mt-2">Your AI-Powered Career Assistant</p>
    </header>
);

export const Navigation = ({ currentPage, setCurrentPage }: NavigationProps) => {
    // UPDATED NAVIGATION ITEMS: Added Interview Report page
    const navItems = [
        { id: 'home', name: 'Paste Resume' },
        { id: 'create_resume', name: 'Create Resume' },
        // New AI Features
        { id: 'checker', name: 'AI Checker' },
        { id: 'career_quiz', name: 'Career Quiz' },
        { id: 'skill_map', name: 'Skill Map' },
        { id: 'roadmaps', name: 'Roadmaps' },
        // Existing Features
        { id: 'courses', name: 'Courses' },
        { id: 'interviews', name: 'Interview Qs' },
        { id: 'mock', name: 'Mock Interview' },
        { id: 'jobs', name: 'Global Jobs' },
        { id: 'report', name: 'Interview Report' }, // <-- CORRECTED: Added the Report Generator entry
    ];

    return (
        <nav className="z-10 bg-white/5 backdrop-blur-md rounded-md border border-white/20 shadow-lg mt-4">
            <ul className="flex flex-wrap justify-center p-2">
                {navItems.map((item) => (
                    <li key={item.id} className="mx-1 my-1">
                        <button
                            onClick={() => setCurrentPage(item.id)}
                            className={`py-2 px-5 rounded-md font-medium transition-all duration-300
                    ${currentPage === item.id
                                    ? 'bg-purple-400 text-white shadow-xl'
                                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                                }`}
                        >
                            {item.name}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export const AuthPageWrapper = ({ children, isAuthError }: { children: ReactElement, isAuthError: boolean }) => (
    <div className="relative">
        <AnimatePresence>
            {isAuthError && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 text-center bg-black/70 backdrop-blur-sm rounded-[2.5rem] p-8"
                >
                    <p className="text-xl text-white font-bold">You need to log in to access this feature.</p>
                    <div className="flex gap-4">
                        <Link href="/login" className="px-6 py-2 rounded-full font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors">
                            Log In
                        </Link>
                        <Link href="/signup" className="px-6 py-2 rounded-full font-medium text-purple-600 border border-purple-600 hover:bg-purple-600 hover:text-white transition-colors">
                            Sign Up
                        </Link>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        <div className={`${isAuthError ? 'pointer-events-none opacity-50' : ''} transition-opacity duration-300`}>
            {children}
        </div>
    </div>
);

// ---------------------------------------------
// HOME PAGE (Paste Existing Resume)
// ---------------------------------------------
export const HomePage = ({ setResumeText, setMessage }: HomePageProps) => {
    const [localResumeText, setLocalResumeText] = useState<string>('');

    const handleSave = () => {
        if (!localResumeText) {
            setMessage({ text: 'Please enter your resume text.', type: 'error' });
            return;
        }
        setResumeText(localResumeText);
        setMessage({ text: 'Raw resume text saved! You can now use the other features.', type: 'success' });
    };

    return (
        <div className="text-white">
            <h2 className="text-3xl font-semibold mb-4 text-center">Paste Your Existing Resume (Raw Text)</h2>
            <p className="text-gray-400 mb-6 text-center">
                Paste your current resume here. For a new, structured resume, use the **'Create Resume'** tab.
            </p>
            <textarea
                value={localResumeText}
                onChange={(e) => setLocalResumeText(e.target.value)}
                rows={10}
                className="w-full p-4 border border-white/20 bg-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
                placeholder="Copy and paste your resume text here..."
            />
            <div className="flex justify-end mt-6">
                <button
                    onClick={handleSave}
                    className="bg-purple-800 text-white py-3 px-8 rounded-full font-semibold shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105"
                >
                    Save Resume
                </button>
            </div>
        </div>
    );
};

// =============================================
// NEW AI FEATURES ADDED 
// =============================================

// ---------------------------------------------
// NEW FEATURE: AI RESUME CHECKER
// ---------------------------------------------
export const ResumeCheckerPage = ({ resumeText, setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired, resetTime }: PageProps) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);
    

    const handleCheckResume = async () => {
        if (!resumeText) {
            setMessage({ text: 'Please provide your resume on the Paste Resume page first.', type: 'error' });
            return;
        }

        setLoading(true);
        setReviewResult(null);

        const groqPrompt = `You are an expert AI Resume Reviewer. Analyze the following resume content against modern ATS best practices, grammar, and professional standards.

        INSTRUCTIONS:
        1. Generate an overall score (out of 100).
        2. Provide a concise summary of the resume's strengths and weaknesses.
        3. List 3-5 specific, actionable items for improvement.
        4. Return the response as a JSON object with properties: "score" (number), "summary" (string), and "actionable_items" (array of strings).

        Resume Content:
        ${resumeText}

        JSON RESPONSE:`;

        try {
            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(groqPrompt)}`);
            if (res.status === 401) return;

            const apiData = await res.json();
            
            if (!apiData.answer) {
                throw new Error('API failed to return an answer for resume checking.');
            }

            let jsonString = apiData.answer.trim();
            
            // Robust JSON extraction
            const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1].trim();
            }
            const startBrace = jsonString.indexOf('{');
            const endBrace = jsonString.lastIndexOf('}');
            if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
                jsonString = jsonString.substring(startBrace, endBrace + 1);
            }

            // Simple cleanup for unquoted properties if necessary
            jsonString = jsonString.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
            
            const parsedResult: ReviewResult = JSON.parse(jsonString);
            
            if (!parsedResult.score || !parsedResult.summary) {
                throw new Error("AI response missing core properties ('score' or 'summary').");
            }

            setReviewResult(parsedResult);
            setMessage({ text: 'Resume analysis complete! Check your score.', type: 'success' });

        } catch (e) {
            console.error('Failed to check resume:', e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setMessage({ 
                text: `Failed to analyze the resume. Error: ${errorMessage}`, 
                type: 'error' 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center text-purple-400">AI-Powered Resume Checker</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Get an instant analysis and score using our Groq/Pinecone-powered AI to ensure your resume is ATS-friendly and professional.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex justify-center mb-6">
                    <button
                        onClick={handleCheckResume}
                        disabled={loading || isAuthError || !resumeText}
                        className="bg-purple-800 text-white py-3 px-8 rounded-full font-semibold shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105 disabled:opacity-50"
                    >
                        {loading ? 'Analyzing...' : 'Get Your Resume Score'}
                    </button>
                </div>

                {reviewResult && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 p-6 rounded-xl shadow-lg border border-white/10"
                    >
                        <h3 className="text-2xl font-bold mb-4 text-center">Your NexaCareer Score:
                            <span className={`ml-3 ${reviewResult.score >= 80 ? 'text-green-400' : reviewResult.score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                                {reviewResult.score}/100
                            </span>
                        </h3>
                        
                        <div className="mb-4">
                            <h4 className="text-xl font-semibold text-purple-300 mb-2">Summary & Feedback</h4>
                            <p className="text-gray-300">{reviewResult.summary}</p>
                        </div>
                        
                        <div className="mb-2">
                            <h4 className="text-xl font-semibold text-purple-300 mb-2">Actionable Improvements</h4>
                            <ul className="list-disc list-inside text-gray-300 space-y-2">
                                {reviewResult.actionable_items.map((item, index) => (
                                    <li key={index} className="pl-2">{item}</li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                )}
                {!loading && !resumeText && <p className="text-gray-500 text-center">Please save your resume text on the 'Paste Resume' tab first.</p>}
            </div>
        </AuthPageWrapper>
    );
};

// ---------------------------------------------
// NEW FEATURE: CAREER PATH QUIZ/ASSESSMENT
// ---------------------------------------------

const quizSteps: Step[] = [
    {
        question: "When facing a complex problem, do you prefer to analyze data and patterns, or build a functional prototype to test ideas?",
        options: ["Analyze data and patterns (Data/Analytical)", "Build a functional prototype (Engineering/Development)", "Manage the process and communication (Management/Coordination)"]
    },
    {
        question: "Which of these technologies interests you most right now?",
        options: ["Large Language Models (LLMs) and Machine Learning", "Cloud Infrastructure (AWS, Azure, GCP)", "Interactive User Interfaces (Frontend Web/Mobile)"]
    },
    {
        question: "What is your primary goal when starting a new project?",
        options: ["Optimize performance and efficiency", "Ensure system security and stability", "Deliver a polished and user-friendly experience"]
    },
];

export const CareerQuizPage = ({ setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime}: PageProps) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [suggestions, setSuggestions] = useState<RoleSuggestion[]>([]);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const handleAnswer = (answer: string) => {
        const newAnswers = [...answers, answer];
        setAnswers(newAnswers);

        if (currentStep < quizSteps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleFinalize(newAnswers);
        }
    };

    const handleFinalize = async (finalAnswers: string[]) => {
        setLoading(true);
        setSuggestions([]);

        const prompt = `Based on the following quiz answers, suggest 3 suitable IT roles. For each role, provide a match_score (out of 100) and a brief description explaining why it's a good fit.

        Quiz Answers:
        ${finalAnswers.map((a, i) => `Q${i + 1}: ${quizSteps[i].question} - Answer: ${a}`).join('\n')}

        Return the response as a JSON object with a single 'suggestions' property, which is an array of objects. Each object should have 'role' (string), 'match_score' (number), and 'description' (string).

        Example JSON:
        { "suggestions": [ { "role": "Data Analyst", "match_score": 92, "description": "Good fit due to strong analytical preferences." }, ... ] }`;

        try {
            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);
            if (res.status === 401) return;

            const apiData = await res.json();
            let jsonString = apiData.answer.trim();
            const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1].trim();
            }
            const startBrace = jsonString.indexOf('{');
            const endBrace = jsonString.lastIndexOf('}');
            if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
                jsonString = jsonString.substring(startBrace, endBrace + 1);
            }
            jsonString = jsonString.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');

            const parsedResult: { suggestions: RoleSuggestion[] } = JSON.parse(jsonString);
            setSuggestions(parsedResult.suggestions);
            setMessage({ text: 'Career suggestions generated successfully!', type: 'success' });

        } catch (e) {
            console.error('Failed to run career quiz:', e);
            setMessage({ text: 'Failed to get career suggestions. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setCurrentStep(0);
        setAnswers([]);
        setSuggestions([]);
        setLoading(false);
    };

    const currentQuestion = quizSteps[currentStep];

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center text-purple-400">Career Path Quiz</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Answer a few questions to get personalized suggestions for suitable IT roles (e.g., Full Stack Developer, Data Analyst, Cloud Engineer).
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {suggestions.length === 0 && !loading ? (
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="p-6 bg-white/5 rounded-xl shadow-lg border border-white/10"
                    >
                        <p className="text-lg font-medium mb-4">{`Question ${currentStep + 1} of ${quizSteps.length}:`}</p>
                        <p className="text-xl font-bold mb-6 text-purple-300">{currentQuestion.question}</p>

                        <div className="space-y-4">
                            {currentQuestion.options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleAnswer(option)}
                                    className="w-full text-left p-4 bg-white/10 rounded-lg transition-colors duration-200 hover:bg-purple-600/50"
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                ) : loading ? (
                    <div className="text-center py-10">
                        <p className="text-xl font-semibold text-purple-400">Analyzing your personality and interests...</p>
                        <div className="animate-pulse text-gray-400 mt-2">Please wait.</div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 p-6 rounded-xl shadow-lg border border-white/10"
                    >
                        <h3 className="text-2xl font-bold mb-4 text-center text-green-400">Your Suggested Career Paths</h3>
                        <div className="space-y-6">
                            {suggestions.map((s, index) => (
                                <div key={index} className="p-4 rounded-lg bg-white/10 border border-purple-400/50">
                                    <h4 className="text-xl font-semibold mb-1">{s.role}</h4>
                                    <p className="text-sm text-purple-300 mb-2">Match Score: {s.match_score}%</p>
                                    <p className="text-gray-300">{s.description}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-center mt-6">
                            <button
                                onClick={handleReset}
                                className="bg-purple-800 text-white py-2 px-6 rounded-full font-semibold hover:bg-purple-700 transition duration-300"
                            >
                                Take Quiz Again
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </AuthPageWrapper>
    );
};

// ---------------------------------------------
// NEW FEATURE: SKILL-TO-CAREER MAPPING
// ---------------------------------------------
const predefinedSkills = [
    "JavaScript", "Python", "SQL", "Cloud Computing (AWS/Azure/GCP)", "Data Analysis",
    "Machine Learning", "Mobile Development (iOS/Android)", "Project Management", "Security/Networking", "UI/UX Design"
];

export const SkillToCareerPage = ({ setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime }: PageProps) => {
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [suggestions, setSuggestions] = useState<RoleSuggestion[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [customSkill, setCustomSkill] = useState('');
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const handleToggleSkill = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };

    const handleAddCustomSkill = () => {
        if (customSkill.trim() && !predefinedSkills.includes(customSkill.trim()) && !selectedSkills.includes(customSkill.trim())) {
            setSelectedSkills(prev => [...prev, customSkill.trim()]);
            setCustomSkill('');
        }
    };

    const handleMapSkills = async () => {
        if (selectedSkills.length < 3) {
            setMessage({ text: 'Please select at least 3 skills for accurate mapping.', type: 'error' });
            return;
        }

        setLoading(true);
        setSuggestions([]);

        const skillList = selectedSkills.join(', ');
        const prompt = `Based *only* on the following list of skills and interests, suggest 3 highly compatible IT career paths (e.g., Data Analyst, Full Stack Developer, DevOps Engineer). For each role, provide a match_score (out of 100) and a brief description explaining how the selected skills align.

        Selected Skills: ${skillList}

        Return the response as a JSON object with a single 'suggestions' property, which is an array of objects. Each object should have 'role' (string), 'match_score' (number), and 'description' (string).

        Example JSON:
        { "suggestions": [ { "role": "Full Stack Developer", "match_score": 95, "description": "Excellent match due to JavaScript, SQL, and UI/UX design skills." }, ... ] }`;

        try {
            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);
            if (res.status === 401) return;

            const apiData = await res.json();
            let jsonString = apiData.answer.trim();
            const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1].trim();
            }
            const startBrace = jsonString.indexOf('{');
            const endBrace = jsonString.lastIndexOf('}');
            if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
                jsonString = jsonString.substring(startBrace, endBrace + 1);
            }
            jsonString = jsonString.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');

            const parsedResult: { suggestions: RoleSuggestion[] } = JSON.parse(jsonString);
            setSuggestions(parsedResult.suggestions);
            setMessage({ text: 'Career mapping complete!', type: 'success' });

        } catch (e) {
            console.error('Failed to map skills:', e);
            setMessage({ text: 'Failed to map skills to careers. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center text-purple-400">Skill-to-Career Mapping</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Select your current skills and interests to see which IT career paths are the best fit for you.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {suggestions.length === 0 ? (
                    <>
                        <div className="mb-6">
                            <h3 className="text-xl font-semibold mb-3">Select Your Skills ({selectedSkills.length})</h3>
                            <div className="flex flex-wrap gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                                {[...predefinedSkills, ...selectedSkills.filter(s => !predefinedSkills.includes(s))].map((skill) => (
                                    <button
                                        key={skill}
                                        onClick={() => handleToggleSkill(skill)}
                                        className={`py-2 px-4 rounded-full text-sm font-medium transition-all duration-200
                                        ${selectedSkills.includes(skill)
                                                ? 'bg-purple-600 text-white shadow-lg'
                                                : 'bg-white/10 text-gray-300 hover:bg-white/20'
                                            }`}
                                    >
                                        {skill}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-2 mb-8">
                            <input
                                type="text"
                                value={customSkill}
                                onChange={(e) => setCustomSkill(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSkill()}
                                placeholder="Add custom skill (e.g., COBOL, Solidity)"
                                className="flex-1 p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <button
                                onClick={handleAddCustomSkill}
                                className="bg-indigo-600 text-white py-3 px-6 rounded-full hover:bg-indigo-700 transition duration-300 font-semibold"
                            >
                                Add
                            </button>
                        </div>

                        <div className="flex justify-center">
                            <button
                                onClick={handleMapSkills}
                                disabled={loading || selectedSkills.length < 3}
                                className="bg-green-600 text-white py-3 px-8 rounded-full font-semibold shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105 disabled:opacity-50"
                            >
                                {loading ? 'Mapping...' : 'Find Career Paths'}
                            </button>
                        </div>
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 p-6 rounded-xl shadow-lg border border-white/10"
                    >
                        <h3 className="text-2xl font-bold mb-4 text-center text-green-400">Best Matching Roles</h3>
                        <div className="space-y-6">
                            {suggestions.map((s, index) => (
                                <div key={index} className="p-4 rounded-lg bg-white/10 border border-purple-400/50">
                                    <h4 className="text-xl font-semibold mb-1">{s.role}</h4>
                                    <p className="text-sm text-purple-300 mb-2">Match Score: {s.match_score}%</p>
                                    <p className="text-gray-300">{s.description}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-center mt-6">
                            <button
                                onClick={() => setSuggestions([])}
                                className="bg-purple-800 text-white py-2 px-6 rounded-full font-semibold hover:bg-purple-700 transition duration-300"
                            >
                                Map New Skills
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </AuthPageWrapper>
    );
};

// ---------------------------------------------
// NEW FEATURE: LEARNING ROADMAPS
// ---------------------------------------------
export const LearningRoadmapsPage = ({ setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired, 
    resetTime }: PageProps) => {
    const [careerPath, setCareerPath] = useState<string>('');
    const [experienceLevel, setExperienceLevel] = useState<string>('Beginner');
    const [loading, setLoading] = useState<boolean>(false);
    const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const levels = ["Beginner", "Intermediate", "Advanced"];

    const handleGenerateRoadmap = async () => {
        if (!careerPath) {
            setMessage({ text: 'Please enter a target career path.', type: 'error' });
            return;
        }

        setLoading(true);
        setRoadmap(null);

        const prompt = `Generate a detailed step-by-step learning roadmap for a ${experienceLevel} to become a proficient ${careerPath}. The roadmap should be broken down into 4 phases. For each phase, provide a 'duration' (e.g., "1 month"), a list of 'technologies' to learn (e.g., "React, Redux, Next.js"), and a list of 'resources' (e.g., "Official Docs, Udemy Course, Project").

        Target Career: ${careerPath}
        Current Level: ${experienceLevel}
        Resume Context (if available): ${roadmap ? 'Not provided' : 'Not provided'}

        Return the response as a JSON object with 'title' (string), 'description' (string), and a 'steps' property, which is an array of 4 objects. Each object in 'steps' should have 'phase' (string), 'duration' (string), 'technologies' (array of strings), and 'resources' (array of strings).

        Example JSON:
        { "title": "MERN Stack Roadmap", "description": "This is a 4-month roadmap...", "steps": [ { "phase": "Phase 1: Fundamentals", "duration": "1 month", "technologies": ["HTML", "CSS", "JavaScript"], "resources": ["MDN", "FreeCodeCamp"] }, ... ] }`;

        try {
            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);
            if (res.status === 401) return;

            const apiData = await res.json();
            let jsonString = apiData.answer.trim();
            const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1].trim();
            }
            const startBrace = jsonString.indexOf('{');
            const endBrace = jsonString.lastIndexOf('}');
            if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
                jsonString = jsonString.substring(startBrace, endBrace + 1);
            }
            jsonString = jsonString.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');

            const parsedResult: Roadmap = JSON.parse(jsonString);
            setRoadmap(parsedResult);
            setMessage({ text: 'Learning roadmap generated successfully!', type: 'success' });

        } catch (e) {
            console.error('Failed to generate roadmap:', e);
            setMessage({ text: 'Failed to generate learning roadmap. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center text-purple-400">Learning Roadmaps</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Generate a step-by-step learning plan (e.g., MERN stack, Cloud Architecture) with technologies and suggested timelines.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-col gap-4 mb-6 p-4 bg-white/5 rounded-xl border border-white/10">
                    <input
                        type="text"
                        value={careerPath}
                        onChange={(e) => setCareerPath(e.target.value)}
                        placeholder="Target Career Path (e.g., DevOps Engineer)"
                        className="p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <div className="flex items-center gap-4">
                        <label className="text-gray-400">Your Current Level:</label>
                        {levels.map(level => (
                            <button
                                key={level}
                                onClick={() => setExperienceLevel(level)}
                                className={`py-2 px-4 rounded-full text-sm font-medium transition-colors duration-200
                                ${experienceLevel === level
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                                    }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleGenerateRoadmap}
                        disabled={loading || !careerPath}
                        className="bg-green-600 text-white py-3 px-8 rounded-full font-semibold shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105 disabled:opacity-50 mt-2"
                    >
                        {loading ? 'Generating Roadmap...' : 'Generate Roadmap'}
                    </button>
                </div>

                {roadmap && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 p-6 rounded-xl shadow-lg border border-white/10 mt-6"
                    >
                        <h3 className="text-2xl font-bold mb-2 text-center text-green-400">{roadmap.title}</h3>
                        <p className="text-gray-400 text-center mb-6">{roadmap.description}</p>
                        
                        <div className="space-y-8">
                            {roadmap.steps.map((step, index) => (
                                <div key={index} className="relative p-6 bg-white/10 rounded-xl border-l-4 border-purple-400 shadow-md">
                                    <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-purple-400 flex items-center justify-center text-sm font-bold text-white">{index + 1}</span>
                                    <h4 className="text-xl font-semibold text-purple-300 mb-1">{step.phase}</h4>
                                    <p className="text-sm text-gray-400 mb-4 font-mono">Duration: {step.duration}</p>

                                    <div className="mb-3">
                                        <h5 className="font-semibold text-white mb-1">Key Technologies:</h5>
                                        <div className="flex flex-wrap gap-2">
                                            {step.technologies.map((tech, i) => (
                                                <span key={i} className="px-3 py-1 text-xs bg-indigo-600/50 rounded-full text-white">{tech}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <h5 className="font-semibold text-white mb-1">Suggested Resources:</h5>
                                        <ul className="list-disc list-inside text-gray-300 space-y-1 ml-4">
                                            {step.resources.map((res, i) => (
                                                <li key={i} className="text-sm">{res}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {!loading && !roadmap && <p className="text-gray-500 text-center mt-6">Enter a career path and level to generate a learning roadmap.</p>}
            </div>
        </AuthPageWrapper>
    );
};

// ---------------------------------------------
// PROFESSIONAL RESUME BUILDER COMPONENTS
// ---------------------------------------------

// --- Template Selection Step ---
const TemplateSelectionStep = ({ selectedTemplate, setSelectedTemplate, nextStep }: { 
  selectedTemplate: string; 
  setSelectedTemplate: (template: string) => void;
  nextStep: () => void;
}) => {
  return (
    <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
      <h3 className="text-2xl font-semibold mb-6 text-purple-400">1. Choose a Resume Template</h3>
      <p className="text-gray-400 mb-6">Select a professional template that matches your industry and style</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {RESUME_TEMPLATES.map((template) => (
          <div
            key={template.id}
            className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 ${
              selectedTemplate === template.id
                ? 'border-purple-500 bg-purple-500/10 shadow-lg'
                : 'border-white/20 bg-white/5 hover:border-white/40'
            }`}
            onClick={() => setSelectedTemplate(template.id)}
          >
            <div className="h-32 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-lg mb-3 flex items-center justify-center">
              <span className="text-white font-semibold">{template.name}</span>
            </div>
            <h4 className="font-semibold text-white mb-1">{template.name}</h4>
            <p className="text-sm text-gray-400">{template.preview}</p>
            <div className="mt-2">
              <span className="text-xs px-2 py-1 bg-white/10 rounded-full text-gray-300">
                {template.category}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={nextStep}
          disabled={!selectedTemplate}
          className="bg-purple-600 text-white py-3 px-8 rounded-full font-semibold hover:bg-purple-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: Personal Information →
        </button>
      </div>
    </motion.div>
  );
};

// --- Enhanced Contact Step with Professional Fields ---
const ProfessionalContactStep = ({ data, setData, nextStep, prevStep, setMessage }: StepProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setData({
      ...data,
      contact: {
        ...data.contact,
        [e.target.name]: e.target.value,
      },
    });
  };

  const handleNext = () => {
    if (!data.contact.name || !data.contact.email) {
      setMessage({ text: 'Name and Email are required fields.', type: 'error' });
      return;
    }
    nextStep();
  };

  return (
    <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
      <h3 className="text-2xl font-semibold mb-6 text-purple-400">2. Personal Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-gray-300 mb-2">Full Name *</label>
          <input 
            type="text" 
            name="name" 
            value={data.contact.name} 
            onChange={handleChange} 
            placeholder="John Doe" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required 
          />
        </div>
        
        <div>
          <label className="block text-gray-300 mb-2">Professional Title</label>
          <input 
            type="text" 
            name="title" 
            value={data.contact.title || ''} 
            onChange={handleChange} 
            placeholder="Software Engineer" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-gray-300 mb-2">Email Address *</label>
          <input 
            type="email" 
            name="email" 
            value={data.contact.email} 
            onChange={handleChange} 
            placeholder="john.doe@example.com" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required 
          />
        </div>
        
        <div>
          <label className="block text-gray-300 mb-2">Phone Number</label>
          <input 
            type="tel" 
            name="phone" 
            value={data.contact.phone} 
            onChange={handleChange} 
            placeholder="(123) 456-7890" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-gray-300 mb-2">Location</label>
          <input 
            type="text" 
            name="location" 
            value={data.contact.location || ''} 
            onChange={handleChange} 
            placeholder="City, Country" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <div>
          <label className="block text-gray-300 mb-2">LinkedIn URL</label>
          <input 
            type="url" 
            name="linkedin" 
            value={data.contact.linkedin} 
            onChange={handleChange} 
            placeholder="linkedin.com/in/johndoe" 
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-gray-300 mb-2">Professional Summary *</label>
        <textarea 
          name="summary" 
          value={data.summary} 
          onChange={(e) => setData({ ...data, summary: e.target.value })} 
          rows={4} 
          placeholder="Experienced software engineer with 5+ years in full-stack development. Specialized in React, Node.js, and cloud technologies. Passionate about building scalable applications and leading engineering teams."
          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          required 
        />
        <p className="text-sm text-gray-400 mt-1">Write a compelling 3-4 sentence summary of your professional background</p>
      </div>

      <div className="flex justify-between">
        <button onClick={prevStep} className="text-white py-3 px-6 rounded-full font-semibold border border-white/30 hover:bg-white/10 transition duration-300">
          ← Back to Templates
        </button>
        <button onClick={handleNext} className="bg-purple-600 text-white py-3 px-8 rounded-full font-semibold hover:bg-purple-700 transition duration-300">
          Next: Work Experience →
        </button>
      </div>
    </motion.div>
  );
};

// --- Enhanced Experience Step with Multiple Entries ---
const ProfessionalExperienceStep = ({ data, setData, nextStep, prevStep, setMessage }: StepProps) => {
  const addExperience = () => {
    setData({
      ...data,
      experience: [
        ...data.experience,
        { title: '', company: '', startDate: '', endDate: '', description: '', location: '', current: false }
      ]
    });
  };

  const removeExperience = (index: number) => {
    if (data.experience.length > 1) {
      const newExperience = data.experience.filter((_, i) => i !== index);
      setData({ ...data, experience: newExperience });
    }
  };

  const updateExperience = (index: number, field: string, value: string | boolean) => {
    const newExperience = data.experience.map((exp, i) => 
      i === index ? { ...exp, [field]: value } : exp
    );
    setData({ ...data, experience: newExperience });
  };

  const handleNext = () => {
    const hasValidExperience = data.experience.some(exp => exp.title && exp.company);
    if (!hasValidExperience) {
      setMessage({ text: 'Please add at least one work experience with job title and company.', type: 'error' });
      return;
    }
    nextStep();
  };

  return (
    <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
      <h3 className="text-2xl font-semibold mb-6 text-purple-400">3. Work Experience</h3>
      
      <div className="space-y-6 mb-6">
        {data.experience.map((exp, index) => (
          <div key={index} className="p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold text-white">Experience #{index + 1}</h4>
              {data.experience.length > 1 && (
                <button
                  onClick={() => removeExperience(index)}
                  className="text-red-400 hover:text-red-300 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-300 mb-2">Job Title *</label>
                <input
                  type="text"
                  value={exp.title}
                  onChange={(e) => updateExperience(index, 'title', e.target.value)}
                  placeholder="Senior Software Engineer"
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Company *</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  placeholder="Google Inc."
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-gray-300 mb-2">Start Date</label>
                <input
                  type="text"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                  placeholder="Jan 2020"
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">End Date</label>
                <input
                  type="text"
                  value={exp.endDate}
                  onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                  placeholder="Present"
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Location</label>
                <input
                  type="text"
                  value={exp.location || ''}
                  onChange={(e) => updateExperience(index, 'location', e.target.value)}
                  placeholder="Remote"
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Responsibilities & Achievements</label>
              <textarea
                value={exp.description}
                onChange={(e) => updateExperience(index, 'description', e.target.value)}
                rows={3}
                placeholder="• Led a team of 5 developers to deliver new features...
• Improved application performance by 40%...
• Implemented CI/CD pipeline reducing deployment time..."
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400"
              />
              <p className="text-sm text-gray-400 mt-1">Use bullet points to describe your key achievements</p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addExperience}
        className="w-full py-3 border-2 border-dashed border-white/30 rounded-xl text-white hover:border-white/50 hover:bg-white/5 transition duration-300 mb-6"
      >
        + Add Another Experience
      </button>

      <div className="flex justify-between">
        <button onClick={prevStep} className="text-white py-3 px-6 rounded-full font-semibold border border-white/30 hover:bg-white/10 transition duration-300">
          ← Back
        </button>
        <button onClick={handleNext} className="bg-purple-600 text-white py-3 px-8 rounded-full font-semibold hover:bg-purple-700 transition duration-300">
          Next: Education →
        </button>
      </div>
    </motion.div>
  );
};

// --- Step 4: Education (Mandatory) ---
const EducationStep = ({ data, setData, nextStep, prevStep, setMessage }: StepProps) => {
    const edu = data.education[0];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const updatedEducation = [{
            ...edu,
            [e.target.name]: e.target.value,
        }];
        setData({ ...data, education: updatedEducation });
    };

    const handleNext = () => {
        if (!edu.degree || !edu.institution) {
             setMessage({ text: 'Please enter your highest degree and institution.', type: 'error' });
             return;
        }
        nextStep();
    };
    
    return (
        <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
            <h3 className="text-2xl font-semibold mb-6 text-purple-400">4. Education (Mandatory)</h3>
            <p className='text-gray-400 mb-6'>Enter your most relevant degree/certification.</p>
            
            <label className="block text-gray-300 mb-1">Degree/Major *</label>
            <input type="text" name="degree" value={edu.degree} onChange={handleChange} placeholder="B.E. in Artificial Intelligence" className="w-full p-3 mb-4 bg-white/10 rounded-lg text-white" required />

            <label className="block text-gray-300 mb-1">Institution *</label>
            <input type="text" name="institution" value={edu.institution} onChange={handleChange} placeholder="Canara Engineering College" className="w-full p-3 mb-4 bg-white/10 rounded-lg text-white" required />

            <label className="block text-gray-300 mb-1">Graduation Date (or Expected Date)</label>
            <input type="text" name="gradDate" value={edu.gradDate} onChange={handleChange} placeholder="May 2025" className="w-full p-3 mb-6 bg-white/10 rounded-lg text-white" />

            <div className="flex justify-between">
                <button onClick={prevStep} className="text-white py-2 px-6 rounded-full font-semibold border border-white/30 hover:bg-white/10 transition duration-300">
                    ← Back
                </button>
                <button onClick={handleNext} className="bg-purple-600 text-white py-2 px-6 rounded-full font-semibold hover:bg-purple-700 transition duration-300">
                    Next: Skills & Optional →
                </button>
            </div>
        </motion.div>
    );
};

// --- Step 5: Skills, Projects & Certifications (Mandatory/Optional) ---
const SkillsAndOptionalStep = ({ data, setData, nextStep, prevStep, setMessage }: StepProps) => {
    const handleNext = () => {
        if (!data.skills) {
             setMessage({ text: 'Skills is a mandatory field. Please list your core technical skills.', type: 'error' });
             return;
        }
        nextStep();
    };

    return (
        <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
            <h3 className="text-2xl font-semibold mb-6 text-purple-400">5. Skills & Optional Details</h3>
            
            <label className="block text-gray-300 mb-1">Core Skills (Comma-separated) *</label>
            <textarea name="skills" value={data.skills} onChange={(e) => setData({ ...data, skills: e.target.value })} rows={3} placeholder="Python, SQL, HTML, CSS, Flask, Machine Learning" className="w-full p-3 mb-6 bg-white/10 rounded-lg text-white" required />
            
            <h4 className="text-xl font-semibold mb-4 text-purple-300">Optional Sections</h4>
            
            <label className="block text-gray-300 mb-1">Key Projects</label>
            <textarea name="projects" value={data.projects} onChange={(e) => setData({ ...data, projects: e.target.value })} rows={4} placeholder="List 1-3 impactful projects with details (optional)." className="w-full p-3 mb-4 bg-white/10 rounded-lg text-white" />
            
            <label className="block text-gray-300 mb-1">Certifications & Awards</label>
            <textarea name="certifications" value={data.certifications} onChange={(e) => setData({ ...data, certifications: e.target.value })} rows={2} placeholder="List relevant certifications, workshops, and awards (optional)." className="w-full p-3 mb-6 bg-white/10 rounded-lg text-white" />
            
            <div className="flex justify-between">
                <button onClick={prevStep} className="text-white py-2 px-6 rounded-full font-semibold border border-white/30 hover:bg-white/10 transition duration-300">
                    ← Back
                </button>
                <button onClick={handleNext} className="bg-purple-600 text-white py-2 px-6 rounded-full font-semibold hover:bg-purple-700 transition duration-300">
                    Next: Review & Generate →
                </button>
            </div>
        </motion.div>
    );
};

// --- Step 6: Review & Generate File (WITH TEMPLATE SUPPORT) ---
const ReviewAndGenerateStep = ({ data, setData, setResumeText, setMessage, prevStep, isAuthError, setIsAuthError, selectedTemplate }: StepProps & { setResumeText: (text: string) => void, isAuthError: boolean, setIsAuthError: (error: boolean) => void, selectedTemplate: string }) => {
    const [loading, setLoading] = useState(false);

    // Function to create professional resume content based on selected template
    // Function to create professional resume content based on selected template
const createProfessionalResume = (resumeData: ResumeData, template: string) => {
    const { contact, summary, experience, education, skills, projects, certifications } = resumeData;
    
    let resumeContent = '';
    
    // Helper to format a section title
    const formatTitle = (title: string, separator: string = '=') => {
        return `${title.toUpperCase()}\n${separator.repeat(title.length)}\n`;
    };

    // Apply different formats based on template
    switch(template) {
        
        // --- 1. EXECUTIVE TEMPLATE (Refined) ---
        case 'executive':
            // Executive template - formal, detailed, and results-focused
            resumeContent += `\n${' '.repeat(10)}${contact.name.toUpperCase()}\n`;
            if (contact.title) resumeContent += `${' '.repeat(10)}${contact.title}\n`;
            resumeContent += `\n${'•'.repeat(80)}\n\n`;
            
            // Contact Information (Inline/Block)
            let contactLine = `${contact.email}`;
            if (contact.phone) contactLine += ` | ${contact.phone}`;
            if (contact.location) contactLine += ` | ${contact.location}`;
            if (contact.linkedin) contactLine += ` | LinkedIn: ${contact.linkedin}`;
            resumeContent += `${' '.repeat(4)}${contactLine}\n\n`;
            
            // Professional Summary
            resumeContent += formatTitle('EXECUTIVE SUMMARY', '-');
            resumeContent += `${summary}\n\n`;
            
            // Professional Experience (Chronological, emphasis on impact)
            resumeContent += formatTitle('PROFESSIONAL EXPERIENCE', '-');
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `> ${exp.title.toUpperCase()}\n`;
                    resumeContent += `${exp.company}`;
                    if (exp.location) resumeContent += ` | ${exp.location}`;
                    resumeContent += ` (${exp.startDate} - ${exp.endDate || 'Present'})\n\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `  • ${point.trim()}\n`;
                        });
                    }
                    resumeContent += `\n`;
                }
            });
            
            // Core Competencies (Skills)
            resumeContent += formatTitle('CORE COMPETENCIES', '-');
            const skillList = skills.split(',').map(skill => skill.trim()).filter(skill => skill);
            // Display skills in a clean, comma-separated block
            resumeContent += `${skillList.join(' | ')}\n\n`;

            // Education
            resumeContent += formatTitle('EDUCATION & QUALIFICATIONS', '-');
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `${edu.degree}\n`;
                    resumeContent += `${edu.institution}`;
                    if (edu.location) resumeContent += ` | ${edu.location}`;
                    if (edu.gradDate) resumeContent += ` (Completed: ${edu.gradDate})\n`;
                    resumeContent += `\n`;
                }
            });
            
            // Key Projects / Achievements
            if (projects) {
                resumeContent += formatTitle('KEY PROJECTS & ACHIEVEMENTS', '-');
                const projectPoints = projects.split('\n').filter(point => point.trim());
                projectPoints.forEach(point => {
                    resumeContent += `> ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Certifications
            if (certifications) {
                resumeContent += formatTitle('CERTIFICATIONS', '-');
                const certPoints = certifications.split('\n').map(c => c.trim()).filter(c => c);
                resumeContent += `${certPoints.join(' | ')}\n`;
            }
            break;

        // --- 2. CREATIVE TEMPLATE (Refined) ---
        case 'creative':
            // Creative template - modern and uses visual cues
            resumeContent += `╔═════════════════════════════════════════════╗\n`;
            resumeContent += `║ ${' '.repeat(2)}${contact.name.toUpperCase().padEnd(41,' ')} ║\n`;
            if (contact.title) resumeContent += `║ ${' '.repeat(2)}* ${contact.title.padEnd(39, ' ')} *║\n`;
            resumeContent += `╚═════════════════════════════════════════════╝\n\n`;
            
            // Contact Information
            resumeContent += `📞 CONTACT\n`;
            resumeContent += `├─ 📧 ${contact.email}\n`;
            if (contact.phone) resumeContent += `├─ 📱 ${contact.phone}\n`;
            if (contact.location) resumeContent += `├─ 📍 ${contact.location}\n`;
            if (contact.linkedin) resumeContent += `└─ 🔗 ${contact.linkedin}\n`;
            resumeContent += `\n`;
            
            // Professional Summary
            resumeContent += `🌟 PROFILE\n`;
            resumeContent += `  ${'•'.repeat(40)}\n`;
            resumeContent += `${summary}\n\n`;
            
            // Work Experience
            resumeContent += `💼 WORK EXPERIENCE\n`;
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `\n▶ ${exp.title} (${exp.startDate} - ${exp.endDate || 'Present'})\n`;
                    resumeContent += `   @ ${exp.company}`;
                    if (exp.location) resumeContent += ` | ${exp.location}`;
                    resumeContent += `\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `   ◦ ${point.trim()}\n`;
                        });
                    }
                }
            });
            resumeContent += `\n`;
            
            // Skills
            resumeContent += `🛠️ SKILLS\n`;
            const skillListCreative = skills.split(',').map(skill => skill.trim()).filter(skill => skill);
            // Display skills as tag-like blocks
            let skillLine = '';
            skillListCreative.forEach(skill => {
                const newSkillLine = skillLine ? `${skillLine} | ${skill}` : skill;
                if (newSkillLine.length > 70) {
                    resumeContent += `  ${skillLine}\n`;
                    skillLine = skill;
                } else {
                    skillLine = newSkillLine;
                }
            });
            resumeContent += `  ${skillLine}\n\n`;
            
            // Education
            resumeContent += `🎓 EDUCATION\n`;
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `\n📚 ${edu.degree}\n`;
                    resumeContent += `   ${edu.institution}`;
                    if (edu.location) resumeContent += `, ${edu.location}`;
                    if (edu.gradDate) resumeContent += ` (Completed: ${edu.gradDate})\n`;
                }
            });
            resumeContent += `\n`;
            
            // Projects
            if (projects) {
                resumeContent += `💡 PROJECTS\n`;
                const projectPoints = projects.split('\n').filter(point => point.trim());
                projectPoints.forEach(point => {
                    resumeContent += `  + ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Certifications
            if (certifications) {
                resumeContent += `🏆 CERTIFICATIONS\n`;
                const certPoints = certifications.split('\n').filter(point => point.trim());
                certPoints.forEach(point => {
                    resumeContent += `  ${point.trim()}\n`;
                });
            }
            break;

        // --- 3. MINIMAL TEMPLATE (Refined) ---
        case 'minimal':
            // Minimal template - clean, concise, and focused on content
            resumeContent += `${contact.name.toUpperCase()}\n`;
            if (contact.title) resumeContent += `${contact.title}\n`;
            resumeContent += `${'—'.repeat(50)}\n`;
            
            // Minimal contact info
            resumeContent += `[ ${contact.email} | ${contact.phone || ''} | ${contact.location || ''} ]\n`;
            if (contact.linkedin) resumeContent += `[ LinkedIn: ${contact.linkedin} ]\n`;
            resumeContent += `\n`;
            
            // Summary
            resumeContent += formatTitle('SUMMARY', '-');
            resumeContent += `${summary}\n\n`;
            
            // Experience
            resumeContent += formatTitle('EXPERIENCE', '-');
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `${exp.title} | ${exp.company} | ${exp.startDate} - ${exp.endDate || 'Present'}\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `  * ${point.trim()}\n`;
                        });
                    }
                    resumeContent += `\n`;
                }
            });
            
            // Education
            resumeContent += formatTitle('EDUCATION', '-');
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `${edu.degree} | ${edu.institution}`;
                    if (edu.location) resumeContent += ` (${edu.location})`;
                    if (edu.gradDate) resumeContent += ` | ${edu.gradDate}`;
                    resumeContent += `\n`;
                }
            });
            resumeContent += `\n`;
            
            // Skills
            resumeContent += formatTitle('SKILLS', '-');
            const skillListMinimal = skills.split(',').map(skill => skill.trim()).filter(skill => skill);
            resumeContent += `${skillListMinimal.join(' | ')}\n\n`;
            
            // Projects
            if (projects) {
                resumeContent += formatTitle('PROJECTS', '-');
                const projectPoints = projects.split('\n').filter(point => point.trim());
                projectPoints.forEach(point => {
                    resumeContent += `> ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Certifications
            if (certifications) {
                resumeContent += formatTitle('CERTIFICATIONS', '-');
                const certPoints = certifications.split('\n').filter(point => point.trim());
                certPoints.forEach(point => {
                    resumeContent += `> ${point.trim()}\n`;
                });
            }
            break;

        // --- 4. TECH TEMPLATE (New) ---
        case 'tech':
            // Tech template - emphasizes skills and projects for technical roles
            resumeContent += `${contact.name.toUpperCase()}\n`;
            if (contact.title) resumeContent += `${contact.title}\n`;
            resumeContent += `\n${'='.repeat(70)}\n\n`;
            
            // Contact Information (Clean, single line)
            let techContact = `Email: ${contact.email}`;
            if (contact.phone) techContact += ` | Phone: ${contact.phone}`;
            if (contact.linkedin) techContact += ` | LinkedIn: ${contact.linkedin}`;
            resumeContent += `${techContact}\n`;
            if (contact.location) resumeContent += `Location: ${contact.location}\n\n`;
            
            // Technical Skills (Top priority for tech roles)
            resumeContent += formatTitle('TECHNICAL SKILLS', '—');
            // Assume skills input is comma-separated (e.g., 'Python, React, AWS, SQL')
            const techSkillList = skills.split(',').map(s => s.trim()).filter(s => s);
            // Group and categorize skills (this is an advanced feature, for now, a neat list)
            resumeContent += techSkillList.map(skill => `[${skill.toUpperCase()}]`).join('  ') + '\n\n';
            
            // Summary
            resumeContent += formatTitle('PROFILE SUMMARY', '—');
            resumeContent += `${summary}\n\n`;

            // Experience
            resumeContent += formatTitle('PROFESSIONAL EXPERIENCE', '—');
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `${exp.title} @ ${exp.company}`;
                    if (exp.location) resumeContent += ` | ${exp.location}`;
                    resumeContent += ` (${exp.startDate} - ${exp.endDate || 'Present'})\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `  * ${point.trim()}\n`;
                        });
                    }
                    resumeContent += `\n`;
                }
            });

            // Projects (Crucial for tech)
            if (projects) {
                resumeContent += formatTitle('KEY PROJECTS', '—');
                const projectPoints = projects.split('\n').filter(point => point.trim());
                projectPoints.forEach(point => {
                    // Projects are often one-liners describing the tech/outcome
                    resumeContent += `  > ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Education
            resumeContent += formatTitle('EDUCATION', '—');
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `${edu.degree} | ${edu.institution}`;
                    if (edu.gradDate) resumeContent += ` (${edu.gradDate})\n`;
                    else resumeContent += `\n`;
                }
            });
            resumeContent += `\n`;
            
            // Certifications
            if (certifications) {
                resumeContent += formatTitle('CERTIFICATIONS', '—');
                const certPoints = certifications.split('\n').map(c => c.trim()).filter(c => c);
                resumeContent += `${certPoints.join(' | ')}\n`;
            }
            break;

        // --- 5. ACADEMIC TEMPLATE (New) ---
        case 'academic':
            // Academic template - focuses on research, publications, and education
            resumeContent += `\n\n${'#'.repeat(80)}\n`;
            resumeContent += `# ${' '.repeat(5)}${contact.name.toUpperCase()}\n`;
            resumeContent += `# ${' '.repeat(5)}Curriculum Vitae (CV)\n`;
            resumeContent += `${'#'.repeat(80)}\n\n`;

            // Contact Block (Dedicated section)
            resumeContent += formatTitle('CONTACT INFORMATION', '-');
            resumeContent += `  Email: ${contact.email}\n`;
            if (contact.phone) resumeContent += `  Phone: ${contact.phone}\n`;
            if (contact.location) resumeContent += `  Address/Location: ${contact.location}\n`;
            if (contact.linkedin) resumeContent += `  Professional Profile: ${contact.linkedin}\n`;
            resumeContent += `\n`;

            // Professional Summary / Research Interests
            resumeContent += formatTitle('RESEARCH INTERESTS & PROFILE', '-');
            resumeContent += `${summary}\n\n`;
            
            // Education (Highest priority in CV)
            resumeContent += formatTitle('EDUCATION', '-');
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `[${edu.gradDate || 'Ongoing'}] ${edu.degree}, ${edu.institution}`;
                    if (edu.location) resumeContent += ` | ${edu.location}`;
                    resumeContent += `\n`;
                }
            });
            resumeContent += `\n`;

            // Experience (Titled Academic Appointments)
            resumeContent += formatTitle('ACADEMIC & PROFESSIONAL APPOINTMENTS', '-');
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `${exp.title}, ${exp.company}`;
                    if (exp.location) resumeContent += ` (${exp.location})`;
                    resumeContent += `\n`;
                    resumeContent += `${exp.startDate} – ${exp.endDate || 'Present'}\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `  - ${point.trim()}\n`;
                        });
                    }
                    resumeContent += `\n`;
                }
            });

            // Publications / Research (Mapped from Projects input)
            if (projects) {
                resumeContent += formatTitle('PUBLICATIONS & RESEARCH', '-');
                const projectPoints = projects.split('\n').filter(point => point.trim());
                // Use a numbered list for publications
                projectPoints.forEach((point, index) => {
                    resumeContent += `(${index + 1}) ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Skills / Methods
            resumeContent += formatTitle('TECHNICAL & RESEARCH SKILLS', '-');
            const academicSkillList = skills.split(',').map(s => s.trim()).filter(s => s);
            resumeContent += `${academicSkillList.join(' / ')}\n\n`;
            
            // Certifications (Can be mapped to Grants/Awards/Fellowships)
            if (certifications) {
                resumeContent += formatTitle('GRANTS, AWARDS & FELLOWSHIPS', '-');
                const certPoints = certifications.split('\n').filter(point => point.trim());
                certPoints.forEach(point => {
                    resumeContent += `* ${point.trim()}\n`;
                });
            }
            break;

        // --- 6. STANDARD/MODERN TEMPLATE (Default) ---
        default: // 'standard' or 'modern' (most common)
            // Standard/Modern template - balanced, highly readable, and professional
            resumeContent += `${contact.name.toUpperCase()}\n`;
            resumeContent += `${'—'.repeat(contact.name.length)}\n`;
            if (contact.title) resumeContent += `${contact.title}\n`;
            
            // Contact Information (Inline, minimalist)
            let standardContact = `\n${contact.email}`;
            if (contact.phone) standardContact += ` | ${contact.phone}`;
            if (contact.location) standardContact += ` | ${contact.location}`;
            if (contact.linkedin) standardContact += ` | ${contact.linkedin}`;
            resumeContent += `${standardContact}\n\n`;
            
            // Professional Summary
            resumeContent += formatTitle('PROFESSIONAL SUMMARY', '=');
            resumeContent += `${summary}\n\n`;
            
            // Work Experience
            resumeContent += formatTitle('WORK EXPERIENCE', '=');
            experience.forEach((exp) => {
                if (exp.title && exp.company) {
                    resumeContent += `${exp.title.toUpperCase()} | ${exp.company}`;
                    if (exp.location) resumeContent += ` (${exp.location})\n`;
                    else resumeContent += `\n`;
                    resumeContent += `${exp.startDate} - ${exp.endDate || 'Present'}\n`;
                    
                    if (exp.description) {
                        const bulletPoints = exp.description.split('\n').filter(point => point.trim());
                        bulletPoints.forEach(point => {
                            resumeContent += `• ${point.trim()}\n`;
                        });
                    }
                    resumeContent += `\n`;
                }
            });
            
            // Education
            resumeContent += formatTitle('EDUCATION', '=');
            education.forEach((edu) => {
                if (edu.degree && edu.institution) {
                    resumeContent += `${edu.degree}, ${edu.institution}`;
                    if (edu.location) resumeContent += ` (${edu.location})`;
                    if (edu.gradDate) resumeContent += ` - ${edu.gradDate}\n`;
                    else resumeContent += `\n`;
                }
            });
            resumeContent += `\n`;
            
            // Skills
            resumeContent += formatTitle('KEY SKILLS', '=');
            const skillListStandard = skills.split(',').map(skill => skill.trim()).filter(skill => skill);
            // Display skills as a neat, wrapped list
            let skillListOutput = '';
            skillListStandard.forEach(skill => {
                skillListOutput += `[ ${skill} ] `;
            });
            resumeContent += `${skillListOutput.trim()}\n\n`;

            // Projects (Optional)
            if (projects) {
                resumeContent += formatTitle('PROJECTS', '=');
                const projectPoints = projects.split('\n').filter(point => point.trim());
                projectPoints.forEach(point => {
                    resumeContent += `• ${point.trim()}\n`;
                });
                resumeContent += `\n`;
            }
            
            // Certifications (Optional)
            if (certifications) {
                resumeContent += formatTitle('CERTIFICATIONS & AWARDS', '=');
                const certPoints = certifications.split('\n').filter(point => point.trim());
                certPoints.forEach(point => {
                    resumeContent += `• ${point.trim()}\n`;
                });
            }
    }
    
    return resumeContent;
};

    // Function to create HTML resume with template-specific styling
const createHTMLResume = (resumeData: ResumeData, template: string) => {
    const { contact, summary, experience, education, skills, projects, certifications } = resumeData;
    
    // Split skills string into an array for easy mapping
    const skillTags = skills.split(',').map(skill => skill.trim()).filter(skill => skill);

    // Template-specific CSS styles
    const templateStyles = {
        // --- 1. MODERN Template (Default/Refined) ---
        modern: `
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #2c3e50; max-width: 800px; margin: 40px auto; padding: 0 20px; }
            .header { text-align: center; border-bottom: 3px solid #3499db; padding-bottom: 15px; margin-bottom: 25px; }
            .name { font-size: 32px; font-weight: 700; color: #2c3e50; margin: 0; text-transform: uppercase; letter-spacing: 1px; }
            .title { font-size: 18px; color: #3499db; margin-top: 5px; }
            .contact-info { font-size: 14px; margin-top: 10px; color: #666; }
            .section-title { font-size: 20px; font-weight: 700; color: #3499db; border-bottom: 2px solid #3499db; padding-bottom: 5px; margin-bottom: 15px; text-transform: uppercase; }
            .job-title { font-weight: bold; font-size: 18px; color: #333; }
            .company, .institution { color: #555; font-size: 16px; font-style: italic; margin-top: 2px; }
            .date { color: #888; font-size: 14px; margin-top: 3px; float: right; }
            .skills { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 10px; }
            .skill-tag { background: #f0f8ff; padding: 6px 12px; border-radius: 5px; font-size: 14px; border: 1px solid #cceeff; }
            ul { margin: 5px 0 0 0; padding-left: 20px; }
        `,
        // --- 2. EXECUTIVE Template (Refined) ---
        executive: `
            body { font-family: 'Georgia', 'Times New Roman', serif; line-height: 1.5; color: #333; max-width: 750px; margin: 40px auto; padding: 0 20px; }
            .header { text-align: left; border-bottom: 2px solid #5d4037; padding-bottom: 15px; margin-bottom: 25px; }
            .name { font-size: 28px; font-weight: bold; color: #5d4037; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
            .title { font-size: 16px; color: #5d4037; margin-top: 5px; font-style: italic; }
            .contact-info { font-size: 13px; margin-top: 10px; color: #666; }
            .contact-info a { color: #666; text-decoration: none; }
            .section-title { font-size: 18px; font-weight: bold; color: #5d4037; border-bottom: 1px solid #5d4037; padding-bottom: 4px; margin-bottom: 15px; text-transform: uppercase; }
            .job-title { font-weight: bold; font-size: 17px; color: #333; text-transform: uppercase; }
            .company, .institution { color: #5d4037; font-size: 15px; margin-top: 2px; }
            .date { color: #888; font-size: 14px; margin-top: 3px; font-style: italic; }
            .experience-item, .education-item { margin-bottom: 15px; }
            .skills { display: block; margin-top: 10px; column-count: 3; column-gap: 20px; }
            .skill-tag { display: block; margin-bottom: 5px; font-size: 14px; }
        `,
        // --- 3. CREATIVE Template (Refined) ---
        creative: `
            body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; padding: 30px; background: #f0f0f0; }
            .resume-container { background: white; padding: 40px; border-radius: 10px; max-width: 700px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
            .header { text-align: center; color: #2c3e50; padding: 20px 0; margin-bottom: 20px; }
            .name { font-size: 36px; font-weight: bold; margin: 0; color: #3498db; }
            .title { font-size: 20px; color: #2c3e50; margin-top: 5px; }
            .contact-info { font-size: 14px; margin-top: 15px; color: #777; }
            .section-title { font-size: 22px; font-weight: bold; color: #3498db; border-left: 5px solid #3498db; padding-left: 10px; margin-bottom: 15px; text-transform: uppercase; }
            .job-title { font-weight: bold; font-size: 18px; color: #333; }
            .company, .institution { color: #666; font-size: 16px; font-style: normal; margin-top: 2px; }
            .date { color: #3498db; font-size: 14px; margin-top: 3px; font-weight: bold; }
            .skills { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px; }
            .skill-tag { background: #3498db; color: white; padding: 5px 10px; border-radius: 12px; font-size: 13px; font-weight: 500; }
            li { list-style: circle; margin-bottom: 5px; }
        `,
        // --- 4. MINIMAL Template (Refined) ---
        minimal: `
            body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.5; color: #333; max-width: 650px; margin: 40px auto; padding: 0 20px; }
            .header { text-align: left; margin-bottom: 25px; }
            .name { font-size: 26px; font-weight: 700; color: #333; margin: 0; border-bottom: 2px solid #333; padding-bottom: 5px; }
            .title { font-size: 16px; color: #666; margin-top: 5px; }
            .contact-info { font-size: 13px; margin-top: 10px; color: #666; }
            .contact-info span:after { content: " | "; color: #999; }
            .contact-info span:last-child:after { content: ""; }
            .section-title { font-size: 16px; font-weight: 700; color: #333; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; margin-top: 20px; }
            .job-title { font-weight: bold; font-size: 16px; color: #333; }
            .company, .institution { color: #666; font-size: 14px; margin-top: 2px; }
            .date { color: #666; font-size: 14px; margin-top: 3px; float: right; }
            .skills { margin-top: 5px; display: block; font-size: 14px; }
            .skills span { display: inline; }
            li { list-style: none; margin-bottom: 5px; padding-left: 0; text-indent: -0.5em; }
            li:before { content: "– "; color: #999; }
        `,
        // --- 5. TECH Template (NEW) ---
        tech: `
            body { font-family: 'Consolas', 'Monaco', monospace; line-height: 1.5; color: #222; max-width: 850px; margin: 40px auto; padding: 0 20px; background: #f9f9f9; }
            .header { text-align: left; margin-bottom: 20px; }
            .name { font-size: 30px; font-weight: bold; color: #1e8449; margin: 0; border-bottom: 3px solid #1e8449; padding-bottom: 5px; }
            .title { font-size: 16px; color: #222; margin-top: 5px; }
            .contact-info { font-size: 13px; margin-top: 10px; color: #555; }
            .section-title { font-size: 18px; font-weight: bold; color: #1e8449; background: #e9f5ee; padding: 5px 10px; margin-bottom: 15px; text-transform: uppercase; border-radius: 3px; }
            .job-title { font-weight: bold; font-size: 17px; color: #222; }
            .company, .institution { color: #444; font-size: 15px; margin-top: 2px; }
            .date { color: #666; font-size: 13px; margin-top: 3px; float: right; }
            .skills { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px; }
            .skill-tag { background: #d0f0d0; padding: 4px 8px; border-radius: 3px; font-size: 13px; font-weight: 600; border: 1px solid #1e8449; }
            li { list-style: disc; margin-bottom: 3px; line-height: 1.4; }
        `,
        // --- 6. ACADEMIC Template (NEW) ---
        academic: `
            body { font-family: 'Times New Roman', serif; line-height: 1.8; color: #111; max-width: 750px; margin: 40px auto; padding: 0 20px; }
            .header { text-align: left; margin-bottom: 30px; }
            .name { font-size: 30px; font-weight: bold; color: #000; margin: 0; text-transform: uppercase; }
            .title { font-size: 18px; color: #444; margin-top: 5px; font-style: italic; }
            .contact-info { font-size: 14px; margin-top: 15px; color: #444; }
            .section-title { font-size: 20px; font-weight: bold; color: #111; border-bottom: 3px double #000; padding-bottom: 5px; margin-bottom: 15px; text-transform: uppercase; }
            .job-title { font-weight: bold; font-size: 18px; color: #111; }
            .company, .institution { color: #444; font-size: 16px; margin-top: 2px; }
            .date { color: #444; font-size: 14px; margin-top: 3px; }
            .experience-item, .education-item { margin-bottom: 20px; }
            .skills { margin-top: 10px; display: block; font-size: 14px; line-height: 1.6; }
            .skills span { display: inline; }
            li { list-style: square; margin-bottom: 5px; }
        `
    };

    const selectedStyle = templateStyles[template as keyof typeof templateStyles] || templateStyles.modern;
    const isCreative = template === 'creative';
    const isAcademic = template === 'academic';
    
    // Determine section titles based on template type
    const sectionTitles = {
        summary: isAcademic ? 'Research Profile & Interests' : 'Professional Summary',
        experience: isAcademic ? 'Academic & Professional Appointments' : 'Work Experience',
        skills: isAcademic ? 'Technical & Research Skills' : 'Skills',
        projects: isAcademic ? 'Publications & Research' : 'Projects',
        certifications: isAcademic ? 'Grants, Awards & Fellowships' : 'Certifications & Awards'
    };

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resume - ${contact.name}</title>
    <style>
        /* General Styles for all templates */
        .section { margin-bottom: 25px; clear: both; }
        .experience-item, .education-item { margin-bottom: 20px; position: relative; }
        .description { margin-top: 8px; }
        .description ul { margin: 0; }
        .date { position: absolute; top: 0; right: 0; }
        .skills-list { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }

        /* Print Optimization */
        @media print {
            body { margin: 0; padding: 0 !important; font-size: 11pt; }
            .no-print { display: none; }
            /* Ensure colors are kept in Chrome print settings */
            .section-title { -webkit-print-color-adjust: exact; color-adjust: exact; }
            .skill-tag { -webkit-print-color-adjust: exact; color-adjust: exact; }
        }

        /* Template Specific Overrides */
        ${selectedStyle}
    </style>
</head>
<body>
    ${isCreative ? '<div class="resume-container">' : ''}
    
    <div class="header">
        <h1 class="name">${contact.name}</h1>
        ${contact.title ? `<div class="title">${contact.title}</div>` : ''}
        <div class="contact-info">
            <span>Email: <a href="mailto:${contact.email}">${contact.email}</a></span>
            ${contact.phone ? `<span>Phone: ${contact.phone}</span>` : ''}
            ${contact.location ? `<span>${isAcademic ? 'Location:' : ''} ${contact.location}</span>` : ''} 
            ${contact.linkedin ? `<span>LinkedIn: <a href="${contact.linkedin}">${contact.linkedin}</a></span>` : ''}
        </div>
    </div>

    <div class="section">
        <div class="section-title">${sectionTitles.summary}</div>
        <div class="description">${summary}</div>
    </div>

    <div class="section">
        <div class="section-title">${sectionTitles.experience}</div>
        ${experience.map(exp => exp.title && exp.company ? `
        <div class="experience-item">
            <div class="date">${exp.startDate} - ${exp.endDate || 'Present'}</div>
            <div class="job-title">${exp.title}</div>
            <div class="company">${exp.company}${exp.location ? ` | ${exp.location}` : ''}</div>
            ${exp.description ? `<div class="description"><ul>${exp.description.split('\n').filter(point => point.trim()).map(point => `<li>${point.trim()}</li>`).join('')}</ul></div>` : ''}
        </div>
        ` : '').join('')}
    </div>

    <div class="section">
        <div class="section-title">Education</div>
        ${education.map(edu => edu.degree && edu.institution ? `
        <div class="education-item">
            ${edu.gradDate ? `<div class="date">${edu.gradDate}</div>` : ''}
            <div class="job-title">${edu.degree}</div>
            <div class="institution">${edu.institution}${edu.location ? ` | ${edu.location}` : ''}</div>
        </div>
        ` : '').join('')}
    </div>

    <div class="section">
        <div class="section-title">${sectionTitles.skills}</div>
        <div class="skills skills-list">
            ${skillTags.map(skill => `
            <div class="skill-tag">${skill}</div>
            `).join('')}
        </div>
    </div>

    ${projects ? `
    <div class="section">
        <div class="section-title">${sectionTitles.projects}</div>
        <div class="description">
            <ul>
                ${projects.split('\n').filter(point => point.trim()).map(point => `<li>${point.trim()}</li>`).join('')}
            </ul>
        </div>
    </div>
    ` : ''}

    ${certifications ? `
    <div class="section">
        <div class="section-title">${sectionTitles.certifications}</div>
        <div class="description">
            <ul>
                ${certifications.split('\n').filter(point => point.trim()).map(point => `<li>${point.trim()}</li>`).join('')}
            </ul>
        </div>
    </div>
    ` : ''}

    <div class="no-print" style="margin-top: 40px; text-align: center; color: #aaa; font-size: 12px; padding-top: 20px; border-top: 1px solid #ddd;">
        This is a print preview. Ensure your print settings include background graphics/colors for the best result.
    </div>

    ${isCreative ? '</div>' : ''}

    <script>
        // Auto-print when opened (Optional, depends on use case)
        window.onload = function() {
            setTimeout(function() {
                window.print();
            }, 500);
        };
    </script>
</body>
</html>`;
};

    // Function to create DOCX content
    const createDOCXContent = (resumeData: ResumeData, template: string) => {
        // For DOCX, we'll use the text version with template formatting
        return createProfessionalResume(resumeData, template);
    };

    // Function to trigger the resume download
    const handleDownloadResume = (format: 'pdf' | 'docx' | 'txt') => {
        setLoading(true);

        try {
            let content: string;
            let filename: string;
            let mimeType: string;

            const name = data.contact.name.replace(/\s/g, '_') || 'Resume';
            const templateName = RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name || 'Professional';

            if (format === 'pdf') {
                // For PDF, we'll use the HTML version and let browser print as PDF
                content = createHTMLResume(data, selectedTemplate);
                filename = `${name}_${templateName.replace(/\s/g, '_')}.html`;
                mimeType = 'text/html';
                
                // Open in new tab for printing as PDF
                const newWindow = window.open('', '_blank');
                if (newWindow) {
                    newWindow.document.write(content);
                    newWindow.document.close();
                    
                    setMessage({ 
                        text: `${templateName} resume opened in new tab. Please use "Print as PDF" from your browser to save as PDF.`, 
                        type: 'success' 
                    });
                }
            } else if (format === 'docx') {
                // For DOCX, create a simple text version
                content = createDOCXContent(data, selectedTemplate);
                filename = `${name}_${templateName.replace(/\s/g, '_')}.docx`;
                mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                
                const blob = new Blob([content], { type: mimeType });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                setMessage({ 
                    text: `${templateName} DOCX resume downloaded successfully!`, 
                    type: 'success' 
                });
            } else {
                // For TXT
                content = createProfessionalResume(data, selectedTemplate);
                filename = `${name}_${templateName.replace(/\s/g, '_')}.txt`;
                mimeType = 'text/plain';
                
                const blob = new Blob([content], { type: mimeType });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                setMessage({ 
                    text: `${templateName} text resume downloaded successfully!`, 
                    type: 'success' 
                });
            }

            // Update global resume text
            setResumeText(content);

        } catch (e) {
            console.error('Failed to generate resume:', e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setMessage({ 
                text: `Failed to generate the ${RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name || 'selected'} resume. Error: ${errorMessage}`, 
                type: 'error' 
            });
        } finally {
            setLoading(false);
        }
    };

    // Function to preview resume
    const handlePreviewResume = () => {
        const htmlResume = createHTMLResume(data, selectedTemplate);
        const previewWindow = window.open('', '_blank');
        if (previewWindow) {
            previewWindow.document.write(htmlResume);
            previewWindow.document.close();
        }
    };
    
    return (
        <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
            <h3 className="text-3xl font-semibold mb-4 text-purple-400 text-center">
                6. Review & Download Resume
            </h3>
            
            <div className="text-center mb-6">
                <span className="bg-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    Template: {RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name || 'Modern Professional'}
                </span>
            </div>
            
            <div className="max-h-96 overflow-y-auto p-4 border border-white/20 rounded-lg bg-white/5 text-gray-300 mb-6">
                <h4 className="font-bold text-lg mb-2">Resume Preview ({RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name})</h4>
                <div className="space-y-4 text-sm">
                    <div>
                        <strong>Name:</strong> {data.contact.name}
                    </div>
                    <div>
                        <strong>Email:</strong> {data.contact.email}
                    </div>
                    <div>
                        <strong>Professional Title:</strong> {data.contact.title || 'Not specified'}
                    </div>
                    <div>
                        <strong>Experience:</strong> {data.experience.length} position(s) added
                    </div>
                    <div>
                        <strong>Education:</strong> {data.education[0]?.degree || 'Not specified'}
                    </div>
                    <div>
                        <strong>Skills:</strong> {data.skills.split(',').length} skills listed
                    </div>
                    <div className="mt-4 p-3 bg-white/10 rounded-lg">
                        <strong>Template Style:</strong> {RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.preview}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <button
                    onClick={handlePreviewResume}
                    className="bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 flex items-center justify-center gap-2"
                >
                    👁️ Preview {RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name} Resume
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button
                    onClick={() => handleDownloadResume('pdf')}
                    disabled={loading}
                    className="bg-red-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-red-700 transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? '⏳' : '📄'} Download PDF
                </button>
                {/* <button
                    onClick={() => handleDownloadResume('docx')}
                    disabled={loading}
                    className="bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? '⏳' : '📝'} Download DOCX
                </button> */}
                <button
                    onClick={() => handleDownloadResume('txt')}
                    disabled={loading}
                    className="bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? '⏳' : '📃'} Download TXT
                </button>
            </div>

            <div className="text-center text-gray-400 text-sm mb-6">
                <p>💡 <strong>Template Features:</strong></p>
                <p><strong>Modern:</strong> Balanced professional layout • <strong>Executive:</strong> Formal and detailed</p>
                <p><strong>Creative:</strong> Visually appealing design • <strong>Minimal:</strong> Clean and concise</p>
            </div>

            <div className="flex justify-between">
                <button onClick={prevStep} className="text-white py-2 px-6 rounded-full font-semibold border border-white/30 hover:bg-white/10 transition duration-300">
                    ← Back
                </button>
                <div className="text-right">
                    <p className="text-gray-400 text-sm">Choose your preferred format and download your {RESUME_TEMPLATES.find(t => t.id === selectedTemplate)?.name} resume!</p>
                </div>
            </div>
        </motion.div>
    );
};

// ---------------------------------------------
// MAIN PROFESSIONAL RESUME BUILDER COMPONENT
// ---------------------------------------------
export const ProfessionalResumeBuilder = ({ setResumeText, setMessage, isAuthError, setIsAuthError }: BuilderPageProps) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedTemplate, setSelectedTemplate] = useState('modern');
    const [resumeData, setResumeData] = useState<ResumeData>({
    
        contact: { 
            name: '', 
            email: '', 
            phone: '', 
            linkedin: '', 
            photoUrl: '',
            title: '',
            location: ''
        },
        summary: '',
        experience: [{ 
            title: '', 
            company: '', 
            startDate: '', 
            endDate: '', 
            description: '',
            location: '',
            current: false
        }],
        education: [{ 
            degree: '', 
            institution: '', 
            gradDate: '',
            location: '',
            gpa: ''
        }],
        skills: '',
        projects: '',
        certifications: '',
    });

    const totalSteps = 6;

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    const steps: Record<number, ReactElement> = {
        1: <TemplateSelectionStep 
              selectedTemplate={selectedTemplate} 
              setSelectedTemplate={setSelectedTemplate} 
              nextStep={nextStep} 
            />,
        2: <ProfessionalContactStep 
              data={resumeData} 
              setData={setResumeData} 
              nextStep={nextStep} 
              prevStep={prevStep} 
              setMessage={setMessage} 
            />,
        3: <ProfessionalExperienceStep 
              data={resumeData} 
              setData={setResumeData} 
              nextStep={nextStep} 
              prevStep={prevStep} 
              setMessage={setMessage} 
            />,
        4: <EducationStep 
              data={resumeData} 
              setData={setResumeData} 
              nextStep={nextStep} 
              prevStep={prevStep} 
              setMessage={setMessage} 
            />,
        5: <SkillsAndOptionalStep 
              data={resumeData} 
              setData={setResumeData} 
              nextStep={nextStep} 
              prevStep={prevStep} 
              setMessage={setMessage} 
            />,
        6: <ReviewAndGenerateStep 
              data={resumeData} 
              setData={setResumeData} 
              nextStep={nextStep} 
              prevStep={prevStep} 
              setMessage={setMessage} 
              setResumeText={setResumeText} 
              isAuthError={isAuthError} 
              setIsAuthError={setIsAuthError} 
              selectedTemplate={selectedTemplate}
            />,
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-semibold mb-2">Professional Resume Builder</h2>
                    <p className="text-gray-400">Create a standout resume in 6 easy steps</p>
                </div>
                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex justify-between mb-2">
                        {[...Array(totalSteps)].map((_, i) => (
                            <div
                                key={i + 1}
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                                    currentStep > i + 1
                                        ? 'bg-green-500 text-white'
                                        : currentStep === i + 1
                                        ? 'bg-purple-500 text-white'
                                        : 'bg-white/10 text-gray-400'
                                }`}
                            >
                                {i + 1}
                            </div>
                        ))}
                    </div>
                    <div className="h-2 bg-white/10 rounded-full">
                        <motion.div
                            className="h-2 bg-purple-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>
                
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        className="min-h-[500px] relative"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {steps[currentStep]}
                    </motion.div>
                </AnimatePresence>
            </div>
        </AuthPageWrapper>
    );
};

// ---------------------------------------------
// OTHER PAGES (Unchanged, included for completeness)
// ---------------------------------------------
export const CoursesPage = ({ resumeText, setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime }: PageProps) => {
    const [careerPath, setCareerPath] = useState<string>('');
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const handleGenerate = async () => {
        if (!resumeText) {
            setMessage({ text: 'Please provide your resume on the Home page or create one first.', type: 'error' });
            return;
        }
        if (!careerPath) {
            setMessage({ text: 'Please enter a career path.', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            const groqPrompt = `As a career advisor, analyze the following resume and recommend 3 courses to help the user transition into the career path of a "${careerPath}". Focus on relevant skills and provide plausible course names, sources, and URLs. Return the response as a JSON object with a single 'courses' property, which is an array of objects. Each object should have 'name', 'source', and 'url' properties.

        Resume:
        ${resumeText}

        Example JSON response:
        {
          "courses": [
            { "name": "Course Title 1", "source": "Coursera", "url": "https://coursera.org/course1" },
            { "name": "Course Title 2", "source": "Udemy", "url": "https://udemy.com/course2" },
            { "name": "Course Title 3", "source": "edX", "url": "https://edx.org/course3" }
          ]
        }`;

            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(groqPrompt)}`);

            if (res.status === 401) {
                return; 
            }

            const data = await res.json();
            const jsonMatch = data.answer.match(/```json\n([\s\S]*?)\n```/);
            let jsonString = data.answer;

            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1];
            } else {
                const fallbackMatch = data.answer.match(/\{[\s\S]*\}/);
                if (fallbackMatch && fallbackMatch[0]) {
                    jsonString = fallbackMatch[0];
                }
            }

            try {
                const parsedCourses: Course[] = JSON.parse(jsonString).courses;
                setCourses(parsedCourses);
                setMessage({ text: 'Course recommendations generated successfully!', type: 'success' });
            } catch (e) {
                console.error('Failed to parse JSON from API response:', e);
                setCourses([]);
                setMessage({ text: 'The API returned an unexpected format. Please try again.', type: 'error' });
            }
        } catch (error) {
            console.error('Failed to generate recommendations:', error);
            setMessage({ text: `Failed to generate recommendations. Error: ${error instanceof Error ? error.message : String(error)}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center">Course Recommendations</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Based on your resume and a desired career path, we'll recommend courses to help you bridge your skill gaps.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        value={careerPath}
                        onChange={(e) => setCareerPath(e.target.value)}
                        placeholder="e.g., Senior Data Scientist"
                        className="flex-1 p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="bg-green-600 text-white py-3 px-6 rounded-full hover:bg-green-700 transition duration-300 disabled:opacity-50 font-semibold"
                    >
                        {loading ? 'Generating...' : 'Generate'}
                    </button>
                </div>
                {courses.length > 0 && (
                    <ul className="space-y-4">
                        {courses.map((course: Course, index: number) => (
                            <li key={index} className="p-4 bg-white/5 rounded-xl shadow-lg border border-white/10 transition duration-300 hover:shadow-2xl">
                                <a href={course.url} target="_blank" rel="noopener noreferrer" className="block">
                                    <h3 className="text-lg font-medium text-purple-400 hover:underline">{course.name}</h3>
                                    <p className="text-sm text-gray-400 mt-1">Source: {course.source}</p>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
                {!loading && courses.length === 0 && <p className="text-gray-500 text-center">No courses found. Try a different career path or check your resume content.</p>}
            </div>
        </AuthPageWrapper>
    );
};

export const InterviewQuestionsPage = ({ resumeText, setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime }: PageProps) => {
    const [careerPath, setCareerPath] = useState<string>('');
    const [questions, setQuestions] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const handleGenerate = async () => {
        if (!resumeText) {
            setMessage({ text: 'Please provide your resume on the Home page or create one first.', type: 'error' });
            return;
        }
        if (!careerPath) {
            setMessage({ text: 'Please enter a career path.', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            const prompt = `Based on the following resume and the target career path of a ${careerPath}, generate 5 challenging interview questions. The questions should be specific and highly relevant to the skills and experiences mentioned in the resume. Format the questions as a numbered list.

        Resume: ${resumeText}`;

            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);

            if (res.status === 401) return;

            const data = await res.json();
            if (data.answer) {
                const generatedQuestions = data.answer.split('\n').filter((q: string) => q.trim() !== '');
                setQuestions(generatedQuestions);
                setMessage({ text: 'Interview questions generated successfully!', type: 'success' });
            } else {
                throw new Error('No answer received from API.');
            }
        } catch (error) {
            console.error('Failed to generate questions:', error);
            setMessage({ text: 'Failed to generate questions. Please try again later.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center">AI Interview Questions</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Get personalized interview questions based on your resume and target role.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        value={careerPath}
                        onChange={(e) => setCareerPath(e.target.value)}
                        placeholder="e.g., Software Engineer"
                        className="flex-1 p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="bg-green-600 text-white py-3 px-6 rounded-full hover:bg-green-700 transition duration-300 disabled:opacity-50 font-semibold"
                    >
                        {loading ? 'Generating...' : 'Generate'}
                    </button>
                </div>
                {questions.length > 0 && (
                    <div className="bg-white/5 p-6 rounded-xl shadow-sm border border-white/10 space-y-4">
                        {questions.map((q: string, index: number) => (
                            <p key={index} className="text-gray-200 font-medium">{`${q}`}</p>
                        ))}
                    </div>
                )}
                {!loading && questions.length === 0 && <p className="text-gray-500 text-center">No questions found. Try a different career path or check your resume content.</p>}
            </div>
        </AuthPageWrapper>
    );
};

export const MockInterviewPage = ({ resumeText, setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime }: PageProps) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [interviewStarted, setInterviewStarted] = useState<boolean>(false);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const chatContainerRef = (node: HTMLDivElement | null) => {
        if (node) {
            node.scrollTop = node.scrollHeight;
        }
    };

    const handleStartInterview = async () => {
        if (!resumeText) {
            setMessage({ text: 'Please provide your resume on the Home page or create one first.', type: 'error' });
            return;
        }
        setInterviewStarted(true);
        setLoading(true);

        const greeting: Message = { text: "Hello, and thank you for coming in today. Can you start by telling me a little about yourself and your experience as detailed in your resume?", sender: 'bot' };
        setMessages([greeting]);
        setLoading(false);
    };

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { text: input, sender: 'user' };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const prompt = `You are an AI interviewer. Respond to the user's answer and continue the interview. Your response should be a single, concise question or a follow-up statement. Do not provide answers.

            Interview Context:
            Resume: ${resumeText}
            Conversation History:
            ${messages.map((msg) => `${msg.sender}: ${msg.text}`).join('\n')}
            User's latest response: ${userMsg.text}`;

            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);
            if (res.status === 401) return;

            const data = await res.json();
            if (data.answer) {
                const botMsg: Message = { text: data.answer, sender: 'bot' };
                setMessages((prev) => [...prev, botMsg]);
            } else {
                throw new Error('No answer received from API.');
            }
        } catch (error) {
            console.error('An error occurred:', error);
            setMessage({ text: 'Sorry, something went wrong. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center">Mock Interview</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Engage in a text-based mock interview where the questions are generated based on your resume.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
                {!interviewStarted ? (
                    <div className="flex justify-center">
                        <button
                            onClick={handleStartInterview}
                            className="bg-purple-800 text-white py-3 px-8 rounded-full font-semibold shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105"
                        >
                            Start Interview
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col h-96 border border-white/20 rounded-xl overflow-hidden shadow-sm bg-white/5">
                        <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-3">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`p-4 rounded-xl w-fit max-w-[80%] break-words transition duration-200
                        ${msg.sender === 'user'
                                            ? 'bg-purple-500 text-white self-end ml-auto'
                                            : 'bg-white/10 text-gray-200 self-start mr-auto'
                                        }`}
                                >
                                    {msg.text}
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-white/10 flex border-t border-white/20">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                className="flex-1 p-3 border border-white/20 bg-white/5 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="Your answer..."
                                disabled={loading}
                            />
                            <button
                                onClick={handleSendMessage}
                                disabled={loading}
                                className="ml-3 bg-indigo-600 text-white py-3 px-6 rounded-full hover:bg-indigo-700 transition duration-300 disabled:opacity-50 font-semibold"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AuthPageWrapper>
    );
};

export const JobsPage = ({ resumeText, setMessage, isAuthError, setIsAuthError, isRateLimited, 
    setIsRateLimited, isTrialExpired, setIsTrialExpired,
    resetTime }: PageProps) => {
    const [jobType, setJobType] = useState<string>('');
    const [location, setLocation] = useState<string>('');
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const { makeAuthenticatedRequest } = useAuthenticatedRequest(setIsAuthError, resetTime, setIsRateLimited, setIsTrialExpired);

    const handleSearch = async () => {
        if (!resumeText) {
            setMessage({ text: 'Please provide your resume on the Home page or create one first.', type: 'error' });
            return;
        }
        if (!jobType) {
            setMessage({ text: 'Please enter a job type.', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            const prompt = `Based on the following resume, job title, and location, generate 5 job listings. The listings should be plausible and tailored to the resume's skills. Return the response as a JSON object with a single 'jobs' property, which is an array of objects. Each object should have 'title', 'company', 'description', and 'url' properties.

        Resume:
        ${resumeText}

        Job Title:
        ${jobType}

        Location:
        ${location || 'Remote/Global'}`;

            const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(prompt)}`);
            if (res.status === 401) return;

            const data = await res.json();
            const jsonMatch = data.answer.match(/```json\n([\s\S]*?)\n```/);
            let jsonString = data.answer;

            if (jsonMatch && jsonMatch[1]) {
                jsonString = jsonMatch[1];
            } else {
                const fallbackMatch = data.answer.match(/\{[\s\S]*\}/);
                if (fallbackMatch && fallbackMatch[0]) {
                    jsonString = fallbackMatch[0];
                }
            }

            try {
                const parsedJobs: Job[] = JSON.parse(jsonString).jobs;
                setJobs(parsedJobs);
                setMessage({ text: 'Job listings generated successfully!', type: 'success' });
            } catch (e) {
                console.error('Failed to parse JSON from API response:', e);
                setJobs([]);
                setMessage({ text: 'The API returned an unexpected format. Please try again.', type: 'error' });
            }
        } catch (error) {
            console.error('Failed to generate job listings:', error);
            setMessage({ text: `Failed to generate job listings. Error: ${error instanceof Error ? error.message : String(error)}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageWrapper isAuthError={isAuthError}>
            <div className="text-white">
                <h2 className="text-3xl font-semibold mb-4 text-center">Global Jobs</h2>
                <p className="text-gray-400 mb-6 text-center">
                    Explore a list of remote and global jobs tailored to your skills and profile.
                </p>
                <AnimatePresence>
                    {(isRateLimited || isTrialExpired) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full rounded-lg p-3 text-center mb-6 transition duration-500"
                        >
                            {isTrialExpired && (
                                <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-4 mb-2">
                                    <p className="font-bold text-lg text-white mb-2 flex items-center justify-center space-x-2">
                                        {/* Ensure AlertTriangle is imported from 'lucide-react' at the top of the file */}
                                        <AlertTriangle size={20} className="text-orange-300"/> 
                                        <span>Trial Expired! ⏳</span>
                                    </p>
                                    <p className="text-sm text-orange-100 mb-3">
                                        Your free trial has ended. Please subscribe to continue using AI features.
                                    </p>
                                    <Link href="/pricing" className="px-4 py-2 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-base">
                                        Upgrade Now
                                    </Link>
                                </div>
                            )}
                            {isRateLimited && (
                                <div className="bg-red-800/80 border border-red-600 rounded-lg p-4 mt-2">
                                    <p className="font-bold text-lg text-white mb-2">Daily Limit Reached! 😔</p>
                                    <p className="text-sm text-red-100">
                                        This feature is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        placeholder="Job title (e.g., Data Scientist)"
                        className="flex-1 p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Location (optional, e.g., Remote)"
                        className="flex-1 p-3 border border-white/20 bg-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                        onClick={handleSearch}
                        disabled={loading}
                        className="bg-green-600 text-white py-3 px-6 rounded-full hover:bg-green-700 transition duration-300 disabled:opacity-50 font-semibold"
                    >
                        {loading ? 'Searching...' : 'Search Jobs'}
                    </button>
                </div>
                {jobs.length > 0 && (
                    <ul className="space-y-4">
                        {jobs.map((job: Job, index: number) => (
                            <li key={index} className="p-4 bg-white/5 rounded-xl shadow-lg border border-white/10 transition duration-300 hover:shadow-2xl">
                                <a href={job.url} target="_blank" rel="noopener noreferrer" className="block">
                                    <h3 className="text-lg font-medium text-purple-400 hover:underline">{job.title}</h3>
                                    <p className="text-sm text-gray-400 mt-1">{job.company}</p>
                                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">{job.description}</p>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
                {!loading && jobs.length === 0 && <p className="text-gray-500 text-center">No job listings found. Try a different search query.</p>}
            </div>
        </AuthPageWrapper>
    );
};

export default App;

