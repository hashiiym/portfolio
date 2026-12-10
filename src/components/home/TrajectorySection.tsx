'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageContainer } from '@/components/layout/PageContainer';
import { TRAJECTORY_ITEMS, type TrajectoryItem } from '@/lib/site';
import { MOTION_EASE } from '@/lib/motion';

type TrajectoryCategory = TrajectoryItem['category'];

const TABS: ReadonlyArray<{ id: TrajectoryCategory; label: string }> = [
  { id: 'education', label: 'Education' },
  { id: 'positions', label: 'Positions' },
  { id: 'achievements', label: 'Achievements' },
];

interface TrajectorySectionProps {
  items?: TrajectoryItem[];
}

export function TrajectorySection({
  items = [...TRAJECTORY_ITEMS],
}: TrajectorySectionProps) {
  const [activeTab, setActiveTab] = useState<TrajectoryCategory>('education');
  const prefersReducedMotion = useReducedMotion();

  const visibleItems = items.filter((item) => item.category === activeTab);

  return (
    <section id="journey" className="trajectory-section">
      <PageContainer>
        <div className="trajectory-header">
          <h2 className="trajectory-title-h2">Trajectory</h2>
          <div
            className="trajectory-tabs"
            role="group"
            aria-label="Filter trajectory"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`trajectory-tab ${selected ? 'active' : ''}`}
                  aria-pressed={selected}
                  onClick={() => {
                    if (!selected) setActiveTab(tab.id);
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            className="trajectory-grid"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.01 : 0.25,
                ease: MOTION_EASE,
              },
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { opacity: 0, y: -6, transition: { duration: 0.14 } }
            }
          >
            {visibleItems.map((item) => (
              <div
                key={`${item.category}-${item.title}-${item.date}`}
                className="trajectory-card"
              >
                <div className="trajectory-card-date">{item.date}</div>
                <h3 className="trajectory-card-title">{item.title}</h3>
                <div className="trajectory-card-org">{item.organization}</div>
                <ul className="trajectory-card-bullets">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </PageContainer>
    </section>
  );
}
