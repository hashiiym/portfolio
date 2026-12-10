'use client';

import { useRef, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { ProjectWorld, WorldConfig } from '@/types/project';
import { WORLD_ORDER } from '@/lib/projects';
import { TOGGLE_SPRING } from '@/lib/motion';

interface ProjectWorldToggleProps {
  activeWorld: ProjectWorld;
  worlds: Record<ProjectWorld, WorldConfig>;
  panelId: string;
  onChange: (world: ProjectWorld) => void;
}

export function ProjectWorldToggle({
  activeWorld,
  worlds,
  panelId,
  onChange,
}: ProjectWorldToggleProps) {
  const prefersReducedMotion = useReducedMotion();
  const buttonRefs = useRef<Record<ProjectWorld, HTMLButtonElement | null>>({
    hardware: null,
    software: null,
  });

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex = -1;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      nextIndex = (currentIndex + 1) % WORLD_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      nextIndex = (currentIndex - 1 + WORLD_ORDER.length) % WORLD_ORDER.length;
    } else if (event.key === 'Home') {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      nextIndex = WORLD_ORDER.length - 1;
    }

    if (nextIndex !== -1) {
      const nextWorld = WORLD_ORDER[nextIndex];
      onChange(nextWorld);
      buttonRefs.current[nextWorld]?.focus();
    }
  };

  return (
    <div
      className="world-toggle"
      role="tablist"
      aria-label="Project category"
      data-active-world={activeWorld}
    >
      {WORLD_ORDER.map((worldId, index) => {
        const isSelected = activeWorld === worldId;
        const config = worlds[worldId];

        return (
          <button
            key={worldId}
            ref={(el) => {
              buttonRefs.current[worldId] = el;
            }}
            type="button"
            role="tab"
            id={`world-tab-${worldId}`}
            aria-selected={isSelected}
            aria-controls={panelId}
            tabIndex={isSelected ? 0 : -1}
            data-world={worldId}
            onClick={() => {
              if (!isSelected) onChange(worldId);
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`world-toggle-option ${isSelected ? 'is-active' : ''}`}
          >
            {isSelected ? (
              <motion.span
                layoutId="project-world-active-pill"
                aria-hidden="true"
                className="world-toggle-pill-motion"
                transition={
                  prefersReducedMotion ? { duration: 0.01 } : TOGGLE_SPRING
                }
              />
            ) : null}
            <span className="relative z-10">{config.toggleLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
