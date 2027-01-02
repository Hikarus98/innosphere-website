// Frontend-only research taxonomy. Existing database records retain their original metadata.
export const RESEARCH_DOMAINS = [
  { id: 'ai', title: 'AI & Computer Science', icon: 'Cpu', color: '#67e8f9', description: 'Artificial intelligence, software, data and computing.', terms: ['ai','artificial intelligence','machine learning','deep learning','neural network','computer science','software','programming','data science','computer vision','edge ai','quantized vision','tinyml'], aliases: ['AI & Emerging Technologies'], ideas: ['Compare two AI models on a small public dataset.', 'Build an accessibility-focused campus web tool.', 'Study energy-efficient computing on low-power devices.'] },
  { id: 'cyber', title: 'Cybersecurity & Digital Forensics', icon: 'ShieldCheck', color: '#93c5fd', description: 'Digital evidence, privacy, network security and incident response.', terms: ['cybersecurity','cyber security','digital forensics','computer forensics','incident response','network security','digital evidence','malware analysis','privacy','security audit','phishing','dfir'], aliases: [], ideas: ['Compare file integrity verification methods using sample files.', 'Study common phishing-warning signs using fictional emails.', 'Build a timeline from synthetic security logs.'] },
  { id: 'robotics', title: 'Robotics, IoT & Engineering', icon: 'Bot', color: '#a78bfa', description: 'Robots, embedded systems, sensors and practical engineering.', terms: ['robotics','robot','iot','internet of things','engineering','embedded systems','sensor','sensors','microcontroller','esp32','hardware','cad','telemetry'], aliases: ['Science & Engineering'], ideas: ['Prototype a low-cost classroom sensor.', 'Compare obstacle-detection methods in a simulation.', 'Design an energy-efficient automated irrigation prototype.'] },
  { id: 'agriculture', title: 'Agriculture & Sustainability', icon: 'Sprout', color: '#86efac', description: 'Smart farming, water, climate and environmental sustainability.', terms: ['agriculture','farming','crop','crops','soil','irrigation','sustainability','sustainable','climate','environmental','water conservation','air quality','microclimate','renewable energy'], aliases: [], ideas: ['Compare soil-moisture measurements in a small plant study.', 'Design a water-saving irrigation model.', 'Audit campus waste or energy use without collecting personal data.'] },
  { id: 'health', title: 'Healthcare & Life Sciences', icon: 'HeartPulse', color: '#f9a8d4', description: 'Biology, biotechnology, health informatics and assistive design.', terms: ['healthcare','health care','life sciences','biology','biotech','biotechnology','medical','health informatics','physiology','eeg','neural interface','bci','patient','public health'], aliases: [], ideas: ['Review public research on wearable health monitoring.', 'Study accessible design for health-information interfaces.', 'Compare plant growth under different light conditions.'] },
  { id: 'business', title: 'Business & Entrepreneurship', icon: 'BriefcaseBusiness', color: '#fcd34d', description: 'Market research, innovation, finance and entrepreneurship.', terms: ['business','entrepreneurship','startup','startups','market research','marketing','finance','commerce','economics','product strategy','customer discovery'], aliases: ['Entrepreneurship & Startups'], ideas: ['Validate a campus-service idea through voluntary feedback.', 'Compare digital marketing strategies using public examples.', 'Create a basic business model for a sustainable product.'] },
  { id: 'space', title: 'Space & Emerging Technologies', icon: 'Rocket', color: '#c4b5fd', description: 'Astronomy, space science and frontier technologies.', terms: ['space science','space technology','astronomy','astrolabe','observatory','planetary','satellite','space exploration','quantum computing','emerging technologies','spatial computing','frontier technology'], aliases: [], ideas: ['Visualize publicly available planetary datasets.', 'Create a simple orbital-motion simulation.', 'Review an emerging technology and its real-world limitations.'] },
  { id: 'social', title: 'Social Sciences & Humanities', icon: 'Users', color: '#fda4af', description: 'Human behavior, society, culture, design and communication.', terms: ['social science','social sciences','humanities','psychology','sociology','culture','history','education','communication','human centered','human centered design','design','ethics','social impact'], aliases: ['Design & Creative Innovation'], ideas: ['Study student preferences through an anonymous voluntary survey.', 'Analyze the readability of public university information.', 'Explore the social impact of emerging technology through a literature review.'] },
];

export const getResearchDomain = (id) => RESEARCH_DOMAINS.find((domain) => domain.id === id);

function normalize(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function matchesResearchDomain(record, domainId) {
  if (domainId === 'All') return true;
  const domain = getResearchDomain(domainId);
  if (!domain || !record) return false;
  const explicit = normalize(record.domain);
  if ([domain.title, ...domain.aliases].some((label) => normalize(label) === explicit)) return true;
  const haystack = ' ' + normalize([
    record.title, record.abstract, record.description, record.summary, record.background,
    record.body, record.details, record.domain, record.keywords, record.tags, record.technologies, record.techStack,
  ].flat(Infinity).filter(Boolean).join(' ')) + ' ';
  return domain.terms.some((term) => haystack.includes(' ' + normalize(term) + ' '));
}

export const researchDomainLabel = (record) => RESEARCH_DOMAINS.filter(
  (domain) => matchesResearchDomain(record, domain.id)
).map((domain) => domain.title).join(' / ') || record?.domain || 'Interdisciplinary';
export const isPublishedResearch = (paper) => paper?.approvalStatus === 'Approved' && paper?.publicationStatus === 'Published';
