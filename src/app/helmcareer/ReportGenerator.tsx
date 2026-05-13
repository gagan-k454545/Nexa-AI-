'use client';

import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown'; 
// NOTE: You'll also need to install the 'prose-sm' tailwind plugin or adjust
// the style property for the Markdown rendering to look good.

// --- Define Types ---

// The frontend now handles file upload, so the state structure changes
interface FormDataState {
    candidate_name: string;
    position: string;
    interview_date: string;
    audio_file: File | null; // NEW: Holds the selected audio file
}

interface ReportResponse {
    message: string;
    candidate: string;
    report_format: string;
    report: string; // The Markdown content
}

const ReportGenerator = () => {
    // 1. UPDATED STATE for form data
    const [formData, setFormData] = useState<FormDataState>({
        candidate_name: '',
        position: '',
        interview_date: new Date().toISOString().slice(0, 10), // Default to today
        audio_file: null, // Initialize file state
    });
    const [loading, setLoading] = useState(false);
    const [generatedReport, setGeneratedReport] = useState<string | null>(null);

    // 2. NEW: Handle file selection
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFormData(prev => ({
                ...prev,
                audio_file: e.target.files[0],
            }));
        }
    };

    // 3. Keep existing input handler for text fields
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    // 4. UPDATED SUBMIT HANDLER to use FormData
    const handleGenerateReport = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic validation
        if (!formData.audio_file || !formData.candidate_name || !formData.position) {
            toast.error('Please fill in all required fields (Audio File, Name, Position).');
            return;
        }

        const API_URL = `${BACKEND_URL}/api/reports/generate'; 
        const token = localStorage.getItem('token'); 

        setLoading(true);
        setGeneratedReport(null);
        toast.loading('Uploading audio and generating report...', { id: 'reportToast', duration: 15000 }); // Longer toast for transcription time

        try {
            // Use FormData for file upload
            const data = new FormData();
            data.append('audio_file', formData.audio_file);
            data.append('candidate_name', formData.candidate_name);
            data.append('position', formData.position);
            data.append('interview_date', formData.interview_date);
            
            // NOTE: axios will automatically set the 'Content-Type' header to 
            // 'multipart/form-data' when sending a FormData object.
            const response = await axios.post<ReportResponse>(API_URL, data, { 
                headers: { 
                    // Do NOT manually set Content-Type for FormData
                    'Authorization': `Bearer ${token}`,
                },
            });

            const responseData: ReportResponse = response.data;

            if (responseData.report) {
                setGeneratedReport(responseData.report);
                toast.success('Report generated successfully!', { id: 'reportToast' });
            } else {
                toast.error(responseData.message || 'Report generation failed.', { id: 'reportToast' });
            }
        } catch (error) {
            console.error('API Error:', error);
            if (axios.isAxiosError(error) && error.response) {
                toast.error(`Error: ${error.response.data.detail || 'An API error occurred.'}`, { id: 'reportToast' });
            } else {
                toast.error('An unexpected error occurred during report generation.', { id: 'reportToast' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-gray-900 rounded-xl shadow-2xl">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">AI Interview Report Generator (faster-whisper + Groq)</h2>

            {/* 1. Input Form */}
            <form onSubmit={handleGenerateReport} className="space-y-6">
                {/* Candidate & Position Details (Unchanged layout) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Candidate Name Input */}
                    <div>
                        <label htmlFor="candidate_name" className="block text-sm font-medium text-gray-300 mb-1">
                            Candidate Name
                        </label>
                        <input
                            type="text"
                            id="candidate_name"
                            name="candidate_name"
                            value={formData.candidate_name}
                            onChange={handleInputChange}
                            required
                            className="w-full p-3 bg-gray-700 text-white rounded-lg placeholder-gray-400 border border-gray-600 focus:border-purple-500 focus:ring-purple-500"
                        />
                    </div>
                    {/* Position Input */}
                    <div>
                        <label htmlFor="position" className="block text-sm font-medium text-gray-300 mb-1">
                            Position Applied For
                        </label>
                        <input
                            type="text"
                            id="position"
                            name="position"
                            value={formData.position}
                            onChange={handleInputChange}
                            required
                            className="w-full p-3 bg-gray-700 text-white rounded-lg placeholder-gray-400 border border-gray-600 focus:border-purple-500 focus:ring-purple-500"
                        />
                    </div>
                    {/* Interview Date Input */}
                    <div>
                        <label htmlFor="interview_date" className="block text-sm font-medium text-gray-300 mb-1">
                            Interview Date
                        </label>
                        <input
                            type="date"
                            id="interview_date"
                            name="interview_date"
                            value={formData.interview_date}
                            onChange={handleInputChange}
                            required
                            className="w-full p-3 bg-gray-700 text-white rounded-lg placeholder-gray-400 border border-gray-600 focus:border-purple-500 focus:ring-purple-500"
                        />
                    </div>
                </div>

                {/* 2. Audio File Input (REPLACED TEXTAREA) */}
                <div>
                    <label htmlFor="audio_file" className="block text-sm font-medium text-gray-300 mb-1">
                        Upload Interview Audio (.mp3, .wav, .m4a)
                    </label>
                    <input
                        type="file"
                        id="audio_file"
                        name="audio_file"
                        onChange={handleFileChange}
                        required
                        accept=".mp3,.wav,.m4a,.mp4" // Restrict file types
                        className="w-full p-3 bg-gray-700 text-white rounded-lg placeholder-gray-400 border border-gray-600 focus:border-purple-500 focus:ring-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        The backend will automatically transcribe this file using **faster-whisper**.
                    </p>
                </div>

                {/* 3. Submit Button */}
                <button
                    type="submit"
                    disabled={loading || !formData.audio_file}
                    className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition duration-300 disabled:opacity-50 font-semibold"
                >
                    {loading ? 'Processing Audio & Generating Report...' : '✨ Upload & Generate Interview Report'}
                </button>
            </form>

            {/* 4. Display Report (Unchanged) */}
            {generatedReport && (
                <div className="mt-8 pt-6 border-t border-gray-700">
                    <h3 className="text-2xl font-semibold text-white mb-4">Generated Report:</h3>
                    <div className="p-6 bg-gray-800 rounded-lg prose prose-invert max-w-none">
                        <ReactMarkdown>{generatedReport}</ReactMarkdown>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportGenerator;