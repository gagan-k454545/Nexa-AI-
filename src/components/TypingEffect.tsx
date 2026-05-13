// components/TypingEffect.js
"use client"
import React, { useState, useEffect } from 'react';

const words = ['Discover Your Potential', 'Create Something Amazing', 'Share with the World']; // Words to be typed

const TypingEffect = () => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [currentWord, setCurrentWord] = useState('');

  useEffect(() => {
    // Add a guard clause to handle cases where the words array might be empty or undefined.
    if (!words || words.length === 0) {
      return;
    }
    
    // Typing logic
    if (subIndex < words[index].length && !reverse) {
      const timeout = setTimeout(() => {
        setCurrentWord(words[index].substring(0, subIndex + 1));
        setSubIndex(subIndex + 1);
      }, 100); // Typing speed
      return () => clearTimeout(timeout);
    } 
    
    // Erasing logic
    else if (subIndex > 0 && reverse) {
      const timeout = setTimeout(() => {
        setCurrentWord(words[index].substring(0, subIndex - 1));
        setSubIndex(subIndex - 1);
      }, 50); // Erasing speed
      return () => clearTimeout(timeout);
    } 
    
    // Pause before erasing or moving to the next word
    else if (subIndex === words[index].length && !reverse) {
      const timeout = setTimeout(() => {
        setReverse(true);
      }, 1500); // Pause duration
      return () => clearTimeout(timeout);
    }

    // Move to the next word when erasing is complete
    else if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prevIndex) => (prevIndex + 1) % words.length);
    }
    
    // The dependency array is crucial for the effect to re-run when the state changes
  }, [subIndex, index, reverse]);

  return (
    <span className="mt-6 text-lg md:text-xl text-blue-400 font-extrabold">
      {currentWord}
    </span>
  );
};

export default TypingEffect;