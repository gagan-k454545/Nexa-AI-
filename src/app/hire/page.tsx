// 'use client';

// import { useState, useEffect, useCallback } from 'react';
// import Head from 'next/head';

// type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'awaiting_input'; 
// type ProjectStatus = 'pending' | 'in_progress' | 'completed';

// interface Task {
//     task_id: string;
//     description: string;
//     assignee: string;
//     due_date: string;
//     status: TaskStatus;
//     execution_log?: string;
// }

// interface Project {
//     project_id: string;
//     goal: string;
//     tasks: Task[];
//     status: ProjectStatus;
//     created_at: string;
// }

// const API_BASE_URL = 'http://localhost:8000/api/orchestrator';
// const POLLING_INTERVAL = 2000; // Poll every 2 seconds
// const LOCAL_STORAGE_KEY = 'activeProjectIds'; // Key for history storage

// const OrchestratorPage = () => {
//     const [goal, setGoal] = useState<string>('');
//     const [projectId, setProjectId] = useState<string | null>(null);
//     const [project, setProject] = useState<Project | null>(null);
//     const [message, setMessage] = useState<string>('');
//     const [loading, setLoading] = useState<boolean>(false);
//     const [isPolling, setIsPolling] = useState<boolean>(false);

//     // --- NEW STATE: To store the input for an 'AWAITING INPUT' task ---
//     const [taskInput, setTaskInput] = useState<string>('');

//     // --- NEW STATE: Project History from Local Storage ---
//     const [historyIds, setHistoryIds] = useState<string[]>([]);

//     // --- HELPER FUNCTION: Local Storage Management ---
//     const updateLocalHistory = useCallback((newId: string | null = null, deleteId: string | null = null) => {
//         const storedIdsString = localStorage.getItem(LOCAL_STORAGE_KEY);
//         let storedIds: string[] = storedIdsString ? JSON.parse(storedIdsString) : [];

//         if (newId) {
//             // Add to the end (most recent)
//             if (!storedIds.includes(newId)) {
//                 storedIds.push(newId);
//             }
//             // Keep history list manageable (e.g., last 10 projects)
//             storedIds = storedIds.slice(-10);
//         }

//         if (deleteId) {
//             storedIds = storedIds.filter(id => id !== deleteId);
//         }

//         localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(storedIds));
//         // We reverse it for display so the most recent is at the top of the history sidebar
//         setHistoryIds(storedIds.slice().reverse());
//         return storedIds;
//     }, []);

//     // *** MODIFIED: getProjectStatus to accept an optional ID and is memoized ***
//     const getProjectStatus = useCallback(async (id?: string) => {
//         const targetId = id || projectId;
//         if (!targetId) return;

//         try {
//             const token = localStorage.getItem('token');
//             if (!token) {
//                 setIsPolling(false);
//                 return;
//             }

//             const response = await fetch(`${API_BASE_URL}/status/${targetId}`, {
//                 headers: {
//                     'Authorization': `Bearer ${token}`,
//                 },
//             });

//             if (!response.ok) {
//                 if (response.status === 404 || response.status === 401) {
//                     // Project not found (e.g., deleted), clean up local storage
//                     updateLocalHistory(null, targetId);
//                     setProjectId(null);
//                     setProject(null);
//                     setIsPolling(false);
//                 }
//                 throw new Error(`Error: ${response.statusText}`);
//             }

//             const data: Project = await response.json();
//             setProject(data);
            
//             // 💡 FIX: REMOVED the line setTaskInput(''); from here. 
//             // It was clearing the input on every 2-second poll.
            
//             const isAnyTaskAwaitingInput = data.tasks.some(task => task.status === 'awaiting_input');

//             if (data.status === 'in_progress' || isAnyTaskAwaitingInput) {
//                 setIsPolling(true);
//             } else if (data.status === 'completed' || data.status === 'pending') {
//                 setIsPolling(false);
//             }
            
//         } catch (error: any) {
//             console.error('Failed to fetch status:', error);
//         }
//     }, [projectId, updateLocalHistory]); // Added updateLocalHistory

//     // --- NEW FUNCTION: Submit Input for 'AWAITING INPUT' Task (like a date/time) ---
//     const submitTaskInput = useCallback(async (taskId: string, input: string) => {
//         if (!projectId || !input) return;

//         setLoading(true);
//         try {
//             const token = localStorage.getItem('token');
//             if (!token) throw new Error('No authentication token found.');

//             // NOTE: The backend endpoint is /provide-input/{project_id}/{task_id}
//             const response = await fetch(`${API_BASE_URL}/provide-input/${projectId}/${taskId}`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${token}`,
//                 },
//                 body: JSON.stringify({ user_input: input }), // Assuming backend expects 'user_input'
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `Error: ${response.statusText}`);
//             }

//             const data = await response.json();
//             setMessage(data.message || 'Input submitted successfully. Automation resumed.');
//             setTaskInput(''); // ✅ This is the correct place to clear the input after submission
//             await getProjectStatus(projectId); // Immediately refresh status
//             setIsPolling(true); // Ensure polling continues after submitting input

//         } catch (error: any) {
//             setMessage(`Failed to submit input: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     }, [projectId, getProjectStatus]);


//     // --- NEW FUNCTION: Load a project from history ---
//     const loadProjectFromHistory = useCallback((id: string) => {
//         if (id === projectId) return;
//         setProjectId(id);
//         setProject(null); // Clear old project data
//         setMessage(`Loading project ID: ${id}...`);
//         getProjectStatus(id);
//     }, [projectId, getProjectStatus]);

//     // --- NEW FUNCTION: Delete a project snapshot ---
//     const deleteProjectSnapshot = useCallback(async (id: string) => {
//         setLoading(true);
//         try {
//             const token = localStorage.getItem('token');
//             if (!token) throw new Error('No authentication token found.');

//             const response = await fetch(`${API_BASE_URL}/project/${id}`, {
//                 method: 'DELETE',
//                 headers: {
//                     'Authorization': `Bearer ${token}`,
//                 },
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `Error deleting project: ${response.statusText}`);
//             }

//             setMessage(`Project ${id} successfully deleted from the server.`);
//             updateLocalHistory(null, id); // Remove from local storage history

//             if (projectId === id) {
//                 setProjectId(null);
//                 setProject(null);
//                 setIsPolling(false);
//             }
//         } catch (error: any) {
//             setMessage(`Failed to delete project: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     }, [projectId, updateLocalHistory]);

//     // --- NEW FUNCTION: Mark Manual Task as Completed ---
//     const completeManualTask = useCallback(async (taskId: string) => {
//         if (!projectId) return;

//         setLoading(true);
//         try {
//             const token = localStorage.getItem('token');
//             if (!token) throw new Error('No authentication token found.');

//             const response = await fetch(`${API_BASE_URL}/complete-manual-task/${projectId}/${taskId}`, {
//                 method: 'POST',
//                 headers: {
//                     'Authorization': `Bearer ${token}`,
//                 },
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `Error: ${response.statusText}`);
//             }

//             const data = await response.json();
//             setMessage(data.message);
//             await getProjectStatus(projectId); // Immediately refresh the project status
//             setIsPolling(true); // Ensure polling continues after manual update
//         } catch (error: any) {
//             setMessage(`Failed to complete task: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     }, [projectId, getProjectStatus]);

//     // *** MODIFIED: createPlan to manage Local Storage ***
//     const createPlan = async () => {
//         setLoading(true);
//         setMessage('');
//         try {
//             const token = localStorage.getItem('token');
//             if (!token) {
//                 throw new Error('No authentication token found. Please log in.');
//             }

//             const response = await fetch(`${API_BASE_URL}/create-plan`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${token}`,
//                 },
//                 body: JSON.stringify({ goal }),
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `Error: ${response.statusText}`);
//             }

//             const data = await response.json();
//             const newProjectId = data.project_id;

//             // --- LOCAL STORAGE: Store new ID for history and resilience ---
//             updateLocalHistory(newProjectId);
            
//             setProjectId(newProjectId);
//             setMessage(data.message);
//             setProject(null);

//             await getProjectStatus(newProjectId);
            
//         } catch (error: any) {
//             setMessage(`Failed to create plan: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     };
    
//     // Function to start the project execution (Unchanged logic)
//     const startProject = async () => {
//         if (!projectId) return;

//         setLoading(true);
//         setMessage('');
//         try {
//             const token = localStorage.getItem('token');
//             if (!token) throw new Error('No authentication token found.');

//             const response = await fetch(`${API_BASE_URL}/start/${projectId}`, {
//                 method: 'POST',
//                 headers: {
//                     'Authorization': `Bearer ${token}`,
//                 },
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `Error: ${response.statusText}`);
//             }

//             const data = await response.json();
//             setMessage(data.message);
//             setIsPolling(true);
//         } catch (error: any) {
//             setMessage(`Failed to start project: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // --- MODIFIED useEffect: Load history and current project on mount (Resilience) ---
//     useEffect(() => {
//         // Load and set the history IDs immediately
//         const storedIdsString = localStorage.getItem(LOCAL_STORAGE_KEY);
//         let storedIds: string[] = storedIdsString ? JSON.parse(storedIdsString) : [];
//         setHistoryIds(storedIds.slice().reverse()); // Reverse for most recent first

//         // Only load the most recent project if no project is currently loaded (e.g., first mount after a refresh)
//         if (!projectId && storedIds.length > 0) {
//             const mostRecentId = storedIds[storedIds.length - 1];
//             setProjectId(mostRecentId);
//             // DO NOT call getProjectStatus here. Call it in the second useEffect
//         }
//     }, [projectId]); // Depend only on projectId to prevent infinite loop

//     useEffect(() => {
//         if (projectId && !project) {
//              // Fetch the status for the ID from local storage or newly set ID
//              getProjectStatus(projectId);
//         }
//     }, [projectId, project, getProjectStatus]);


//     // Poll for status updates when a project is in progress
//     useEffect(() => {
//         let interval: NodeJS.Timeout | null = null;
//         if (isPolling && projectId) {
//             interval = setInterval(() => {
//                 getProjectStatus();
//             }, POLLING_INTERVAL);
//         } else if (interval) {
//             clearInterval(interval);
//         }

//         if (project?.status === 'completed') {
//             if (interval) clearInterval(interval);
//             setIsPolling(false);
//             setMessage(`Project '${project.goal}' is fully completed! 🎉`);
//         }

//         return () => {
//             if (interval) clearInterval(interval);
//         };
//     }, [isPolling, projectId, project?.status, project?.goal, getProjectStatus]);

//     return (
//         <div className="min-h-screen bg-gray-100 py-10">
//             <Head>
//                 <title>Project Orchestrator</title>
//             </Head>
//             <main className="container mx-auto px-4 flex">
                
//                 {/* --- CORRECTED HISTORY SIDEBAR --- */}
//                 <aside className="w-64 bg-white p-4 rounded-lg shadow-md mr-8 h-fit sticky top-10">
//                     <h3 className="text-xl font-bold mb-4 text-gray-700 border-b pb-2">
//                         Project History 📜
//                     </h3>
//                     <ul className="space-y-2">
//                         {historyIds.length === 0 ? (
//                             <li className="text-sm text-gray-500">No recent projects.</li>
//                         ) : (
//                             historyIds.map((id) => (
//                                 <li 
//                                     key={id} 
//                                     className={`p-2 rounded-md cursor-pointer text-sm transition-colors break-words
//                                         ${id === projectId ? 'bg-blue-500 text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`
//                                     }
//                                 >
//                                     <div onClick={() => loadProjectFromHistory(id)}>
//                                         <p className="font-semibold">
//                                             {id === projectId && project 
//                                                 ? project.goal 
//                                                 : `Project ${id.substring(0, 8)}...`}
//                                         </p>
//                                         <p className="text-xs">{id}</p>
//                                     </div>
//                                     <button
//                                         onClick={() => deleteProjectSnapshot(id)}
//                                         disabled={loading}
//                                         className="mt-1 w-full text-xs text-red-500 hover:text-red-700 disabled:text-gray-400 text-left"
//                                         title="Delete snapshot from server and history"
//                                     >
//                                         Delete
//                                     </button>
//                                 </li>
//                             ))
//                         )}
//                     </ul>
//                 </aside>
//                 {/* --- END CORRECTED HISTORY SIDEBAR --- */}


//                 <div className="flex-1">
//                     <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
//                         AI Office Automation Agent 🤖
//                     </h1>

//                     <section className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
//                         <h2 className="text-2xl font-semibold mb-4 text-gray-700">Define Automation Goal</h2>
//                         <div className="flex flex-col space-y-4">
//                             <input
//                                 type="text"
//                                 className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 placeholder="e.g., Fully automate the onboarding of a new software engineer"
//                                 value={goal}
//                                 onChange={(e) => setGoal(e.target.value)}
//                             />
//                             <button
//                                 onClick={createPlan}
//                                 disabled={!goal || loading}
//                                 className="w-full bg-blue-600 text-white p-3 rounded-md font-bold hover:bg-blue-700 transition-colors disabled:bg-gray-400"
//                             >
//                                 {loading && !projectId ? 'Generating Plan...' : 'Generate Automation Plan'}
//                             </button>
//                         </div>
//                     </section>

//                     {message && (
//                         <div className={`mt-6 text-center font-medium p-3 rounded-md max-w-2xl mx-auto ${message.includes('completed') ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
//                             {message}
//                         </div>
//                     )}

//                     {projectId && project?.status === 'pending' && (
//                         <section className="mt-8 bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
//                             <h2 className="text-2xl font-semibold mb-4 text-gray-700">Ready for Execution</h2>
//                             <div className="space-y-4">
//                                 <p className="font-mono bg-gray-100 p-2 rounded-md break-words">
//                                     <strong>Project ID:</strong> {projectId}
//                                 </p>
//                                 <button
//                                     onClick={startProject}
//                                     disabled={loading || isPolling}
//                                     className="w-full bg-green-600 text-white p-3 rounded-md font-bold hover:bg-green-700 transition-colors disabled:bg-gray-400"
//                                 >
//                                     {loading ? 'Starting...' : 'Start Automation'}
//                                 </button>
//                             </div>
//                         </section>
//                     )}

//                     {project && (
//                         <section className="mt-8 bg-white p-6 rounded-lg shadow-xl max-w-4xl mx-auto">
//                             <h2 className="text-2xl font-semibold mb-4 text-gray-700">
//                                 Project: <span className="font-bold text-blue-600">{project.goal}</span>
//                             </h2>
//                             <p className="text-lg mb-4">
//                                 Overall Status: <span className={`font-bold ${project.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
//                                     {project.status.toUpperCase()} {project.status === 'in_progress' ? '...' : ''}
//                                 </span>
//                             </p>
                            
//                             <h3 className="text-xl font-bold mb-3 border-b pb-2 text-gray-800">Tasks ({project.tasks.filter(t => t.status === 'completed').length} / {project.tasks.length} Completed)</h3>
                            
//                             <ul className="space-y-4">
//                                 {project.tasks.map((task, index) => { 
//                                     const isManualStep = task.execution_log?.includes('Requires manual human execution by');
//                                     const isAwaitingInput = task.status === 'awaiting_input';
                                    
//                                     return (
//                                         <li key={task.task_id} className="p-4 border border-gray-200 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 hover:shadow-lg transition-all duration-300">
//                                             <div className='flex-1 pr-4'>
//                                                 <p className="font-bold text-gray-900">{index + 1}. {task.description}</p>
//                                                 <p className="text-sm text-gray-500 mt-1">
//                                                     Assigned to: <span className="font-semibold">{task.assignee}</span> | Due: {task.due_date}
//                                                 </p>
                                                
//                                                 {/* Execution Log Display - Crucial for "Real" Status */}
//                                                 {task.execution_log && (
//                                                     <p className={`mt-2 text-xs font-mono p-2 rounded-md whitespace-pre-wrap
//                                                         ${task.execution_log.includes('SUCCESS') ? 'bg-green-100 text-green-700 border border-green-300' :
//                                                         task.execution_log.includes('ERROR') ? 'bg-red-100 text-red-700 border border-red-300' :
//                                                         task.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700 border border-yellow-300' :
//                                                         'bg-gray-200 text-gray-600'}`
//                                                     }>
//                                                         <span className="font-extrabold">{task.status === 'completed' ? 'FINAL LOG: ' : 'STATUS: '}</span>{task.execution_log}
//                                                     </p>
//                                                 )}

//                                                 {/* --- NEW UI BLOCK: AWAITING USER INPUT FIELD --- */}
//                                                 {isAwaitingInput && (
//                                                     <div className="mt-3 flex space-x-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
//                                                         <input
//                                                             type="text"
//                                                             className="flex-1 p-2 border border-blue-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
//                                                             placeholder="Enter date and time (e.g., 2025-10-15 at 10:00 AM)"
//                                                             value={taskInput}
//                                                             // The onChange now works without being reset by polling
//                                                             onChange={(e) => setTaskInput(e.target.value)}
//                                                         />
//                                                         <button
//                                                             onClick={() => submitTaskInput(task.task_id, taskInput)}
//                                                             disabled={loading || !taskInput}
//                                                             className="px-4 py-2 text-sm font-bold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:bg-gray-400"
//                                                         >
//                                                             Submit Date/Time 
//                                                         </button>
//                                                     </div>
//                                                 )}
//                                                 {/* --- END NEW UI BLOCK --- */}
//                                             </div>
                                            
//                                             <div className='flex items-center mt-3 sm:mt-0'>
//                                                 {/* --- MANUAL COMPLETION BUTTON - Show if manual AND not yet completed --- */}
//                                                 {isManualStep && task.status !== 'completed' && !isAwaitingInput && (
//                                                     <button
//                                                         onClick={() => completeManualTask(task.task_id)}
//                                                         disabled={loading}
//                                                         className="px-3 py-1 text-sm font-bold rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition-colors mr-4 disabled:bg-gray-400"
//                                                         title="Acknowledge that you have completed this manual task."
//                                                     >
//                                                         Mark as Completed 🛠️
//                                                     </button>
//                                                 )}
//                                                 {/* --- END MANUAL COMPLETION BUTTON --- */}

//                                                 {/* --- START MODIFIED STATUS DISPLAY LOGIC --- */}
//                                                 {(() => {
//                                                     let statusText = task.status.replace('_', ' ').toUpperCase();
//                                                     let statusClass = 'bg-gray-300 text-gray-700';

//                                                     if (task.status === 'completed' && isManualStep) {
//                                                         statusText = 'MANUAL COMPLETE';
//                                                         statusClass = 'bg-indigo-600 text-white';
//                                                     } else if (task.status === 'completed') {
//                                                         statusText = 'COMPLETED';
//                                                         statusClass = 'bg-green-600 text-white';
//                                                     } else if (isAwaitingInput) {
//                                                         statusText = 'AWAITING INPUT';
//                                                         statusClass = 'bg-blue-400 text-white animate-pulse'; // Blue for Input
//                                                     } else if (isManualStep && task.status !== 'completed') {
//                                                         statusText = 'AWAITING USER';
//                                                         statusClass = 'bg-indigo-400 text-white animate-pulse'; // Indigo for Manual Acknowledgment
//                                                     } else if (task.status === 'in_progress') {
//                                                         statusText = 'IN PROGRESS';
//                                                         statusClass = 'bg-yellow-400 text-gray-800 animate-pulse';
//                                                     } 
                                                        
//                                                     return (
//                                                         <span
//                                                             className={`px-3 py-1 text-sm font-bold rounded-full whitespace-nowrap min-w-[120px] text-center ${statusClass}`}
//                                                             title={isAwaitingInput ? "Requires user-provided data to proceed" : undefined}
//                                                         >
//                                                             {statusText}
//                                                         </span>
//                                                     );
//                                                 })()}
//                                                 {/* --- END MODIFIED STATUS DISPLAY LOGIC --- */}
//                                             </div>
//                                         </li>
//                                     )
//                                 })}
//                             </ul>
//                         </section>
//                     )}
//                 </div>
//             </main>
//         </div>
//     );
// };

// export default OrchestratorPage;