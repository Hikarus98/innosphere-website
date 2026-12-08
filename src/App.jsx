import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { DomainsSection } from './sections/DomainsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ActivitiesSection } from './sections/ActivitiesSection';
import { TeamSection } from './sections/TeamSection';
import { JoinSection } from './sections/JoinSection';
import { ContactSection } from './sections/ContactSection';

export default function App() {
  const [selectedDomain, setSelectedDomain] = useState('');

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <DomainsSection onSelectDomain={setSelectedDomain} />
        <ProjectsSection />
        <ActivitiesSection />
        <TeamSection />
        <JoinSection
          preferredDomain={selectedDomain}
          onPreferredDomainChange={setSelectedDomain}
        />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
