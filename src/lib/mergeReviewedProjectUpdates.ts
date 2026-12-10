import { defaultPortfolioContent } from '../data/portfolioData';
import type { PortfolioContent } from '../data/portfolioData';

type PortfolioProject = PortfolioContent['projects'][number];

const previousProjectCopy: Record<string, Partial<PortfolioProject>> = {
  'meals-app': {
    tagline: 'Learning Flutter through recipes and meal planning',
    description: 'A Flutter learning project for discovering recipes and organizing meal plans.',
    problem: 'This project was part of learning Flutter: recipe discovery and meal planning offered a practical product flow to build.',
    features: ['Browse recipes', 'Choose recipes for a meal plan', 'Review planned meals'],
    contributions: ['Developed the Flutter recipe-discovery and meal-planning flows as a hands-on learning project.'],
  },
  'role-dice-app': {
    title: 'Role Dice App',
    tagline: 'Learning Flutter through a role-playing dice roller',
    description: 'A Flutter learning project that simulates dice rolls for role-playing games.',
    problem: 'This project was part of learning Flutter: a dice roller provided a compact interactive app flow to design and build.',
  },
};

const previousFirebaseEvidenceIds = ['e-wise', 'chat-app', 'step-up', 'face-lock', 'flicknfit', 'fitspace', 'stocarbon'];
const previousThesisWorkflowOutput = 'A low-resource baseline for classifying major/minor triad chords in known audio segments. It supports harmonic-function analysis in tonal context but does not predict Roman numerals or locate chord boundaries.';

// The public CMS still has these earlier lists. Upgrade only exact matches so
// later edits made in the admin remain the source of truth.
const previousTechnologies: Record<string, string[][]> = {
  sprout: [['SwiftUI', 'SwiftData', 'Core ML', 'Foundation Models', 'Speech', 'AVFoundation', 'Go', 'FastAPI', 'Qdrant', 'Ollama', 'bge-m3', 'Docker']],
  foamy: [['SwiftUI', 'SwiftData', 'AVFoundation', 'Vision', 'URLSession', 'Combine', 'REST API', 'DeepSeek (server-side fallback)']],
  hichef: [['SwiftUI', 'SwiftData', 'Foundation Models', 'NaturalLanguage', 'Speech', 'AVFoundation']],
  muncakin: [['SwiftUI', 'Observation', 'Foundation']],
  'step-up': [['SwiftUI', 'ActivityKit', 'WidgetKit']],
  'ppt-generator': [['Python', 'FastAPI', 'LangChain', 'Hugging Face Embeddings', 'FAISS', 'SearXNG', 'Crawl4AI', 'Playwright', 'React', 'Vite', 'TypeScript', 'Server-Sent Events']],
  'document-formatting': [
    ['Python', 'Excel processing', 'LLM workflows'],
    ['Python', 'FastAPI', 'Excel processing', 'LLM workflows'],
  ],
  'face-lock': [['InsightFace', 'ArcFace', 'Python', 'Go', 'Gin', 'MySQL', 'Flutter', 'React']],
  flicknfit: [['Flutter', 'Dart', 'Go', 'Fiber', 'GORM', 'MySQL', 'Firebase']],
  fitspace: [['React', 'JavaScript', 'Flutter', 'Dart', 'Python', 'Flask', 'geopy', 'Firebase', 'Maps']],
  stocarbon: [['Flutter', 'Dart', 'Firebase Authentication', 'Google Sign-In', 'fl_chart']],
  'music-information-retrieval-ta': [['Python', 'PyTorch', 'librosa', 'Demucs', 'HPSS', 'MFCC', 'Chromagram', 'RNN', 'GRU', 'LSTM', 'BiLSTM', 'Transformer']],
  'e-wise': [
    ['Flutter', 'Dart', 'Firebase'],
    ['Flutter', 'Dart', 'Firebase Authentication', 'Cloud Firestore', 'FlutterMap', 'Geolocator'],
  ],
  'mabrur-hajj-umrah': [[]],
};

function isSameList(left: string[], right: string[]) {
  return left.length === right.length && left.every((item, index) => item === right[index]);
}

export function mergeReviewedProjectUpdates(content: PortfolioContent): PortfolioContent {
  const reviewedById = new Map(defaultPortfolioContent.projects.map((project) => [project.id, project]));
  let changed = false;
  const projects = content.projects.map((project) => {
    const previous = previousTechnologies[project.id];
    const reviewed = reviewedById.get(project.id);
    if (!reviewed) return project;

    let updated = project;
    if (!Array.isArray(project.experienceIds) && reviewed.experienceIds?.length) {
      updated = { ...updated, experienceIds: reviewed.experienceIds };
    }
    if (previous?.some((list) => isSameList(project.technologies, list))) {
      updated = { ...updated, technologies: reviewed.technologies };
    }

    const previousCopy = previousProjectCopy[project.id];
    if (previousCopy) updated = mergeExactCopy(updated, reviewed, previousCopy);

    if (project.id === 'music-information-retrieval-ta' && project.workflow?.output === previousThesisWorkflowOutput && reviewed.workflow) {
      updated = { ...updated, workflow: reviewed.workflow };
    }

    if (project.id === 'mabrur-hajj-umrah') {
      if (isSameList(project.platforms, ['Mobile'])) updated = { ...updated, platforms: reviewed.platforms };
      if (!project.architecture && reviewed.architecture) updated = { ...updated, architecture: reviewed.architecture };
      if (!project.links?.length && reviewed.links) updated = { ...updated, links: reviewed.links };
    }

    if (project.id === 'hichef' && !project.links?.length && reviewed.links?.length) {
      updated = { ...updated, links: reviewed.links };
    }

    if (project.id === 'e-wise') {
      if (!updated.featured && reviewed.featured) updated = { ...updated, featured: reviewed.featured };
      if (!updated.links?.length && reviewed.links?.length) updated = { ...updated, links: reviewed.links };
    }

    if (project.id === 'role-dice-app' && updated.gallery?.length === 1 && reviewed.gallery?.length === 1
      && updated.gallery[0].alt === 'Role Dice App opening screen with a yellow two-dot die on an orange gradient.') {
      updated = { ...updated, gallery: [{ ...updated.gallery[0], alt: reviewed.gallery[0].alt }] };
    }

    if (updated !== project) changed = true;
    return updated;
  });

  const reviewedFirebase = defaultPortfolioContent.skillCategories
    .flatMap((category) => category.skills)
    .find((skill) => skill.name === 'Firebase');
  const skillCategories = content.skillCategories.map((category) => {
    if (category.name !== 'Backend & software systems') return category;
    let categoryChanged = false;
    const skills = category.skills.map((skill) => {
      if (skill.name !== 'Firebase' || !isSameList(skill.evidenceIds, previousFirebaseEvidenceIds) || !reviewedFirebase) return skill;
      categoryChanged = true;
      return { ...skill, evidenceIds: reviewedFirebase.evidenceIds };
    });
    if (categoryChanged) changed = true;
    return categoryChanged ? { ...category, skills } : category;
  });

  return changed ? { ...content, projects, skillCategories } : content;
}

function mergeExactCopy(current: PortfolioProject, reviewed: PortfolioProject, previous: Partial<PortfolioProject>): PortfolioProject {
  let updated = current;
  for (const key of Object.keys(previous) as (keyof PortfolioProject)[]) {
    const oldValue = previous[key];
    const currentValue = updated[key];
    const reviewedValue = reviewed[key];
    const matchesPrevious = Array.isArray(oldValue) && Array.isArray(currentValue)
      ? isSameList(oldValue as string[], currentValue as string[])
      : currentValue === oldValue;
    if (matchesPrevious && reviewedValue !== undefined) {
      updated = { ...updated, [key]: reviewedValue };
    }
  }
  return updated;
}
