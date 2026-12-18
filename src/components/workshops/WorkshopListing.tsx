'use client';

import { useMemo, useState } from 'react';
import type { WorkshopItem } from '@/types/workshop';
import { WorkshopCard } from '@/components/workshops/WorkshopCard';
import { EmptyState } from '@/components/ui/EmptyState';

interface WorkshopListingProps {
  workshops: WorkshopItem[];
}

export function WorkshopListing({ workshops }: WorkshopListingProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const item of workshops) {
      if (item.category) unique.add(item.category);
    }
    return ['ALL', ...Array.from(unique)];
  }, [workshops]);

  const visibleWorkshops = useMemo(() => {
    if (selectedCategory === 'ALL') return workshops;
    return workshops.filter((w) => w.category === selectedCategory);
  }, [workshops, selectedCategory]);

  if (workshops.length === 0) {
    return (
      <EmptyState
        label="// WORKSHOPS"
        title="No published workshops yet."
        description="Hands-on lab guides, wiring references, firmware snippets, and session slides will appear here once published from the workshop hub."
        actionHref="/hardware"
        actionLabel="Explore Hardware Lab"
      />
    );
  }

  return (
    <div>
      {categories.length > 2 ? (
        <div
          className="workshop-filter-bar"
          role="tablist"
          aria-label="Filter workshops by category"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`workshop-filter-pill${
                  active ? ' workshop-filter-pill--active' : ''
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        className={`projects-grid${
          visibleWorkshops.length >= 3 ? ' projects-grid--compact' : ''
        }`}
      >
        {visibleWorkshops.map((workshop, index) => (
          <WorkshopCard key={workshop.id} workshop={workshop} index={index} />
        ))}
      </div>
    </div>
  );
}
