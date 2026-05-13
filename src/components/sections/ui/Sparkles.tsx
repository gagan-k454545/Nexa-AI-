"use client";
import React from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useCallback, useEffect, useState } from "react";
import type { Container, Engine } from "@tsparticles/engine";

export const SparklesCore = ({ id, background, minSize, maxSize, particleDensity, className, particleColor }: { id: string; background: string; minSize: number; maxSize: number; particleDensity: number; className: string; particleColor: string; }) => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine: Engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesLoaded = useCallback(async (container: Container | undefined) => {
    //
  }, []);

  if (!init) {
    return null;
  }

  return (
    <Particles
      id={id}
      particlesLoaded={particlesLoaded}
      options={{
        background: { color: { value: background } },
        fullScreen: { enable: false, zIndex: -1 },
        fpsLimit: 120,
        interactivity: {
          events: {
            onClick: { enable: true, mode: "push" },
            onHover: { enable: true, mode: "repulse" },
          },
          modes: {
            push: { quantity: 4 },
            repulse: { distance: 200, duration: 0.4 },
          },
        },
        particles: {
          number: { value: particleDensity, density: { enable: true } },
          color: { value: particleColor },
          shape: { type: "circle" },
          opacity: { 
            value: 0.5, // Using a single value
            animation: { enable: false, speed: 1, sync: false } 
          },
          size: { 
            value: { min: minSize, max: maxSize }, // Using a min/max range
            animation: { enable: false, speed: 4, sync: false } 
          },
          links: { enable: false },
          move: {
            enable: true,
            speed: 1,
            direction: "none",
            random: true,
            straight: false,
            outModes: {
              default: "out",
            },
            attract: { enable: false },
          },
        },
        detectRetina: true,
      }}
      className={className}
    />
  );
};