// "use client";

// import { useState, useEffect } from "react";
// import { SparklesCore } from '@/components/sections/ui/Sparkles';
// import toast, { Toaster } from 'react-hot-toast';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';

// export default function ChatbotPage() {
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [url, setUrl] = useState("");
//   const [scraping, setScraping] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [isLoginView, setIsLoginView] = useState(true);
//   const [errorMessage, setErrorMessage] = useState("");
//   const router = useRouter();

//   useEffect(() => {
//     // Check for a token in local storage on page load
//     const token = localStorage.getItem("token");
//     if (token) {
//       setIsLoggedIn(true);
//     }
//   }, []);

//   const handleAuth = async (endpoint) => {
//     setErrorMessage("");
//     try {
//       const res = await fetch(`http://localhost:8000/api/${endpoint}`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.detail || "Authentication failed.");
//       }

//       if (endpoint === "login") {
//         localStorage.setItem("token", data.access_token);
//         setIsLoggedIn(true);
//         // Add a welcome message or status update on login
//         toast.success("Login successful! Welcome back.");
//       } else {
//         toast.success("Signup successful! You can now log in.");
//         setIsLoginView(true);
//       }
//     } catch (error) {
//       console.error("Auth error:", error);
//       toast.error(error.message);
//       setErrorMessage(error.message);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     setIsLoggedIn(false);
//     setEmail("");
//     setPassword("");
//     setMessages([]);
//     setIsLoginView(true);
//     router.push("/");
//     toast("Logged out successfully.", { icon: '👋' });
//   };

//   const makeAuthenticatedRequest = async (path, options = {}) => {
//     const token = localStorage.getItem("token");
//     if (!token) {
//       // If this happens, it means state is out of sync, force logout
//       handleLogout(); 
//       throw new Error("User is not authenticated. Please log in.");
//     }

//     const headers = {
//       ...options.headers,
//       "Authorization": `Bearer ${token}`,
//     };

//     const res = await fetch(`http://localhost:8000${path}`, { ...options, headers });
//     
//     // Handle common authentication failures
//     if (res.status === 401) {
//       handleLogout();
//       throw new Error("Authentication failed. Your session may have expired.");
//     }
//     
//     // Handle the new backend trial/rate-limit errors
//     if (res.status === 403) {
//       const data = await res.json();
//       throw new Error(data.detail || "Your free trial has expired.");
//     }
//     if (res.status === 429) {
//       const data = await res.json();
//       throw new Error(data.detail || "Daily request limit reached. Upgrade for unlimited access.");
//     }

//     return res;
//   };

//   const handleScrape = async () => {
//     const trimmedUrl = url.trim();
//     if (!trimmedUrl) return;
//     setScraping(true);
//     setMessages((prev) => [...prev, { text: `Scraping data from: ${trimmedUrl}...`, sender: "bot" }]);

//     try {
//       const res = await makeAuthenticatedRequest(`/scrape?url=${encodeURIComponent(trimmedUrl)}`);
//       const data = await res.json();
//       setMessages((prev) => [...prev, { text: data.message, sender: "bot" }]);
//     } catch (error) {
//       console.error("An error occurred during scraping:", error);
//       // Use toast for rate limit/trial errors on non-chat endpoints as well
//       toast.error(error.message);
//       setMessages((prev) => [...prev, { text: `Error: ${error.message}`, sender: "bot" }]);
//     } finally {
//       setScraping(false);
//       setUrl("");
//     }
//   };

//   const handleSendMessage = async (messageToSend) => {
//     const messageValue = messageToSend || input;
//     const trimmedInput = String(messageValue).trim();
//     
//     if (!trimmedInput) return;

//     const userMsg = { text: trimmedInput, sender: "user" };
//     setMessages((prev) => [...prev, userMsg]);
//     
//     if (messageToSend === undefined) {
//       setInput("");
//     }

//     try {
//       const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(trimmedInput)}`);
//       const data = await res.json();
//       const botMsg = { text: data.answer, sender: "bot" };
//       setMessages((prev) => [...prev, botMsg]);
//     } catch (error) {
//       console.error("An error occurred:", error);
//       // Display the error (e.g., trial expired or rate limit) as a bot message
//       const errorMessage = error.message.includes("limit reached") || error.message.includes("expired")
//         ? `🚨 ${error.message}` // Use a clear emoji for service limits
//         : `Error: ${error.message}`;
//       
//       setMessages((prev) => [...prev, { text: errorMessage, sender: "bot" }]);
//       toast.error(error.message); // Also use toast for visibility
//     }
// };

//   // This is the updated renderAuthForm function
// const renderAuthForm = () => (
//   <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl shadow-lg w-full max-w-lg z-10 animate-fade-in">
//     <h2 className="text-3xl font-extrabold text-gray-800 mb-6">
//       {isLoginView ? "Welcome Back" : "Create Account"}
//     </h2>
//     <div className="w-full space-y-5">
//       {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
//       <input
//         type="email"
//         placeholder="Email address"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)}
//         className="w-full p-5 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 text-gray-800"
//       />
//       <input
//         type="password"
//         placeholder="Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)}
//         className="w-full p-5 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 text-gray-800"
//       />
//       <button
//         onClick={() => handleAuth(isLoginView ? "login" : "signup")}
//         className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition duration-300 transform hover:scale-105"
//       >
//         {isLoginView ? "Log In" : "Sign Up"}
//       </button>
//       <div className="w-full text-center text-sm text-gray-500 font-bold mt-4">
//         {isLoginView ? (
//           <>
//             Need an account?{' '}
//             <button
//               onClick={() => {
//                 setIsLoginView(false);
//                 setErrorMessage(""); // Clear error when switching views
//               }}
//               className="text-blue-600 hover:underline"
//             >
//               Sign Up
//             </button>
//           </>
//         ) : (
//           <>
//             Already have an account?{' '}
//             <button
//               onClick={() => {
//                 setIsLoginView(true);
//                 setErrorMessage(""); // Clear error when switching views
//               }}
//               className="text-blue-600 hover:underline"
//             >
//               Log In
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   </div>
// );

//   const renderChatInterface = () => (
//     <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl flex flex-col p-8 h-[80vh] z-10 animate-fade-in">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-extrabold text-gray-800">AI Assistant</h1>
//         <button
//           onClick={handleLogout}
//           className="bg-red-500 font-bold text-white py-2 px-5 rounded-full text-sm hover:bg-red-600 transition duration-200 shadow-md"
//         >
//           Logout
//         </button>
//       </div>

//       {/* URL Input Section (Kept commented out but functional if uncommented) */}
//       {/**       <div className="flex rounded-full overflow-hidden mb-6 border border-gray-300 shadow-sm">
//         <input
//           value={url}
//           onChange={(e) => setUrl(e.target.value)}
//           onKeyDown={(e) => e.key === "Enter" && handleScrape()}
//           className="flex-1 py-4 px-6 focus:outline-none text-gray-700 placeholder-gray-400"
//           placeholder="Enter website URL to load data..."
//           disabled={scraping}
//         />
//         <button
//           onClick={handleScrape}
//           className="font-semibold bg-green-500 text-white py-4 px-6 font-medium hover:bg-green-600 focus:outline-none transition duration-200 transform hover:scale-105"
//           disabled={scraping}
//         >
//           {scraping ? "Loading..." : "Load Data"}
//         </button>
//       </div>
//       */}

//       {/* Chat Interface */}
//       <div className="flex-1 overflow-y-auto mb-6 space-y-4 p-4 border border-gray-200 rounded-xl bg-gray-50 shadow-inner">
//         {messages.map((msg, idx) => (
//           <div
//             key={idx}
//             className={`flex ${
//               msg.sender === "user" ? "justify-end" : "justify-start"
//             }`}
//           >
//             <div
//               className={`p-4 rounded-3xl max-w-xs md:max-w-md shadow-lg text-lg ${
//                 msg.sender === "user"
//                   ? "bg-blue-600 text-white rounded-br-none"
//                   : "bg-gray-200 text-gray-800 rounded-tl-none"
//               }`}
//             >
//               {msg.text}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Chat Message Input */}
//       <div className="flex rounded-xl overflow-hidden border-2 border-blue-500 shadow-xl">
//         <input
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
//           className="flex-1 py-4 px-6 text-lg focus:outline-none text-gray-800 placeholder-gray-500"
//           placeholder="Type your message here..."
//         />
//         <button
//           onClick={() => handleSendMessage()}
//           className="font-extrabold bg-blue-600 text-white py-4 px-6 hover:bg-blue-700 focus:outline-none transition duration-200 transform hover:scale-100"
//         >
//           Send
//         </button>
//       </div>
//     </div>
//   );

//   return (
//     <div className="min-h-screen relative flex flex-col items-center justify-center p-4">
//       <Toaster position="top-center" reverseOrder={false} />
//       <SparklesCore
//         id="sparkles-bg"
//         background="#0000"
//         minSize={2.0}
//         maxSize={1.5}
//         particleDensity={200}
//         className="absolute inset-0 z-0 h-full w-full"
//         particleColor="#ffff"
//       />
//       {isLoggedIn ? renderChatInterface() : renderAuthForm()}
//     </div>
//   );
// }