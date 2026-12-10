import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/animations/Reveal';
import { Badge } from '@/components/ui/Badge';
import { SKILL_GROUPS, type SkillGroup } from '@/lib/site';

interface SkillsSectionProps {
  skills?: SkillGroup[];
}

export function SkillsSection({ skills = [...SKILL_GROUPS] }: SkillsSectionProps) {
  return (
    <section id="skills">
      <PageContainer>
        <SectionHeader
          label="// SKILLS"
          heading="What I work with."
          className="mb-12"
        />

        <div className="skills-grid">
          {skills.map((group, idx) => (
            <Reveal
              key={group.title}
              className="skills-column"
              delay={idx * 0.08}
            >
              <div className="skills-column-title">{group.title}</div>
              <div className="skills-list">
                {group.items.map((item) => (
                  <Badge key={item}>{item}</Badge>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
