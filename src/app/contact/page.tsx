// components/ContactPage.js
"use client";

import { useState } from 'react';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { SparklesCore } from '@/components/sections/ui/Sparkles';


export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState('');

  const handleChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setStatus('Sending...');

    // This is a placeholder for your form submission logic.
    // In a real application, you would send the data to a backend API.
    try {
      // Example of an API call (replace with your actual endpoint)
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus('Message sent successfully!');
        setFormData({ name: '', email: '', message: '' }); // Clear the form
      } else {
        setStatus('Failed to send message. Please try again.');
      }
    } catch (error) {
      setStatus('Failed to send message. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
      <main className="bg-gray-950/40 text-white min-h-screen py-10">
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
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            Contact us
          </h1>
          <p className="text-lg text-gray-400 mb-12 align-left justify-left font-semibold ">
            Get in touch with our support team using the form below.
          </p>
          
          <div className="bg-gray-800/50 backdrop-blur-md p-8 rounded-3xl border border-gray-700 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="sr-only">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Name*"
                  required
                  className="w-full text-size-lg font-semibold px-4 py-3 rounded-lg bg-gray-500 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email*"
                  required
                  className="w-full font-semibold px-4 py-3 rounded-lg bg-gray-500 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label htmlFor="message" className="sr-only">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Message"
                  required
                  className="w-full font-semibold px-4 py-3 rounded-lg bg-gray-500 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                ></textarea>
              </div>
              
              {status && (
                <p className={`text-center font-medium ${status.includes('successfully') ? 'text-green-400' : 'text-red-400'}`}>
                  {status}
                </p>
              )}

              <div className="text-center">
                <button
                  type="submit"
                  className="px-8 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
    
  );
}