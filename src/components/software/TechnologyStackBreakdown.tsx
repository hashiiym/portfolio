import type { TechStackGroup } from '@/types/project';
import { ProjectRichText } from '@/components/projects/ProjectRichText';

interface TechnologyStackBreakdownProps {
  groups?: TechStackGroup[];
  rawDetails?: string;
  fallbackStack?: string[];
}

export function TechnologyStackBreakdown({
  groups = [],
  rawDetails,
  fallbackStack = [],
}: TechnologyStackBreakdownProps) {
  if (groups.length > 0) {
    return (
      <div className="case-study-stack-groups">
        {groups.map((group) => (
          <div key={group.category} className="case-study-stack-row">
            <span className="case-study-stack-category">{group.category}</span>
            <div className="case-study-stack-items">
              {group.items.map((item) => (
                <span key={item} className="case-study-stack-pill">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (rawDetails && rawDetails.trim()) {
    return <ProjectRichText text={rawDetails} />;
  }

  if (fallbackStack.length > 0) {
    return (
      <div className="case-study-stack-items">
        {fallbackStack.map((item) => (
          <span key={item} className="case-study-stack-pill">
            {item}
          </span>
        ))}
      </div>
    );
  }

  return null;
}
