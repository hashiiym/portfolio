import { PageShell } from '@/components/layout/PageShell';
import { HeroSection } from '@/components/home/HeroSection';
import { AboutSection } from '@/components/home/AboutSection';
import { SkillsSection } from '@/components/home/SkillsSection';
import { TrajectorySection } from '@/components/home/TrajectorySection';
import { ProjectsSection } from '@/components/home/ProjectsSection';
import { ContactSection } from '@/components/home/ContactSection';
import {
  getPublicProfile,
  getPublicProjects,
  getPublicSiteSettings,
  getPublicSkills,
  getPublicTrajectory,
} from '@/lib/supabase-public';

export default async function HomePage() {
  const [profile, skills, trajectory, projects, settings] = await Promise.all([
    getPublicProfile(),
    getPublicSkills(),
    getPublicTrajectory(),
    getPublicProjects(),
    getPublicSiteSettings(),
  ]);

  const { sectionVisibility, animationPreferences } = settings;

  return (
    <PageShell>
      {sectionVisibility.hero ? (
        <HeroSection
          profile={profile}
          enableGlow={
            animationPreferences.enableAnimations &&
            animationPreferences.enableHeroGlow
          }
          enableParallax={
            animationPreferences.enableAnimations &&
            animationPreferences.enableParallax
          }
        />
      ) : null}

      {sectionVisibility.about ? <AboutSection profile={profile} /> : null}

      {sectionVisibility.skills ? <SkillsSection skills={skills} /> : null}

      {sectionVisibility.trajectory ? (
        <TrajectorySection items={trajectory} />
      ) : null}

      {sectionVisibility.projects ? (
        <ProjectsSection projects={projects} />
      ) : null}

      {sectionVisibility.contact ? <ContactSection profile={profile} /> : null}
    </PageShell>
  );
}
