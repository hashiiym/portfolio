import { PageShell } from '@/components/layout/PageShell';
import { HeroSection } from '@/components/home/HeroSection';
import { MobileProofSection } from '@/components/home/MobileProofSection';
import { AboutSection } from '@/components/home/AboutSection';
import { TechnologyCarousel } from '@/components/home/TechnologyCarousel';
import { SkillsSection } from '@/components/home/SkillsSection';
import { TrajectorySection } from '@/components/home/TrajectorySection';
import { ProjectsSection } from '@/components/home/ProjectsSection';
import { ContactSection } from '@/components/home/ContactSection';
import { MobileQuickBar } from '@/components/layout/MobileQuickBar';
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
      <div className="home-flow">
        {sectionVisibility.hero ? (
          <HeroSection
            profile={profile}
            enableAnimations={
              animationPreferences.enableAnimations &&
              !animationPreferences.reducedMotion
            }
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

        {sectionVisibility.about ? (
          <MobileProofSection profile={profile} />
        ) : null}

        {sectionVisibility.about ? (
          <AboutSection
            profile={profile}
            enableAnimations={
              animationPreferences.enableAnimations &&
              !animationPreferences.reducedMotion
            }
          />
        ) : null}

        <TechnologyCarousel
          skills={skills}
          enableAnimations={
            animationPreferences.enableAnimations &&
            !animationPreferences.reducedMotion
          }
        />

        {sectionVisibility.skills ? <SkillsSection skills={skills} /> : null}

        {sectionVisibility.trajectory ? (
          <TrajectorySection items={trajectory} />
        ) : null}

        {sectionVisibility.projects ? (
          <ProjectsSection projects={projects} />
        ) : null}

        {sectionVisibility.contact ? <ContactSection profile={profile} /> : null}
      </div>

      <MobileQuickBar profile={profile} />
    </PageShell>
  );
}
