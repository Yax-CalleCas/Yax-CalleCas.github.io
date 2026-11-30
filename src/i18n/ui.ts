/**
 * Textos de interfaz (no son contenido del CV): navegación, botones,
 * títulos de sección y etiquetas de accesibilidad, en español e inglés.
 */
import type { Lang } from '../lib/cv';

const es = {
  skip: 'Ir al contenido principal',
  navLabel: 'Principal',
  brandLabel: 'ir al inicio',
  nav: {
    'sobre-mi': 'Sobre mí',
    proyectos: 'Proyectos',
    experiencia: 'Experiencia',
    tecnologias: 'Tecnologías',
    habilidades: 'Habilidades',
    educacion: 'Educación',
    contacto: 'Contacto',
  },
  themeToLight: 'Cambiar a modo claro',
  themeToDark: 'Cambiar a modo oscuro',
  menuOpen: 'Abrir menú',
  /** Botón de idioma: lleva a la otra versión */
  langSwitch: { short: 'EN', label: 'View this site in English', hreflang: 'en' },
  downloadCv: 'Descargar CV',
  downloadCvPdf: 'Descargar CV (PDF)',
  /** Franja de tecnologías bajo el hero */
  strip: {
    label: 'Tecnologías con las que trabajo',
    /** Exigido por la política de marca de dbt Labs al usar su logo */
    dbtNotice: 'dbt y el logo de dbt son marcas de dbt Labs, LLC. Este sitio no está afiliado a dbt Labs.',
  },
  contact: 'Contactar',
  newTab: '(se abre en una pestaña nueva)',
  about: 'Sobre mí',
  /** Textos de los diagramas de proyecto */
  aboutStats: {
    years: 'años de experiencia profesional',
    projects: 'proyectos',
    certifications: 'certificaciones',
  },
  journey: 'Trayectoria',
  projects: 'Proyectos',
  projectsLede:
    'Proyectos personales y académicos. Algunos repositorios son privados o forman parte de trabajos de curso.',
  projectsPro: 'Proyectos profesionales',
  projectsAcademic: 'Proyectos académicos',
  projectsPersonal: 'Proyectos personales',
  projectsPersonalEmpty: 'Próximamente: nuevos proyectos publicados en GitHub…',
  projectsPersonalEmptyHint: 'Proyectos propios publicados en GitHub.',
  projectDescriptionPending: '[PENDIENTE]',
  projectUpdated: 'Última actualización',
  projectCode: 'Ver código',
  projectDemo: 'Ver demo',
  projectLineage: 'Ver linaje (dbt docs)',
  projectDashboard: 'Ver dashboard',
  projectStatus: { en_desarrollo: 'En desarrollo', en_curso: 'En curso', finalizado: 'Finalizado' },
  /** Proyectos y páginas de caso de estudio */
  caseStudy: {
    proLabel: 'Caso profesional',
    personalLabel: 'Proyecto personal',
    academicLabel: 'Proyecto académico',
    view: 'Ver proyecto',
    back: 'Todos los proyectos',
    summary: 'Resumen',
    problem: 'Problema',
    solution: 'Solución',
    myWork: 'Mi trabajo',
    details: 'Detalles',
    type: 'Tipo',
    year: 'Año',
    role: 'Rol',
    status: 'Estado',
    stack: 'Stack',
    links: 'Enlaces',
    more: 'Más proyectos',
    keepExploring: 'Sigue explorando',
    illustration: 'Ilustración propia; no muestra datos del cliente.',
    pending: 'pendiente',
    ctaTitle: 'Conversemos',
  },
  projectMetrics: 'Ver métricas en vivo',
  clientBadge: 'Proyecto para cliente',
  techUsed: 'Tecnologías usadas',
  experience: 'Experiencia',
  present: 'Presente',
  /** Etiqueta del cargo vigente en Experiencia */
  currentRole: 'Actual',
  technologies: 'Tecnologías',
  technologiesLede: 'Las herramientas con las que trabajo, agrupadas por área.',
  filterLabel: 'Filtrar tecnologías por área',
  filterAll: 'Todas',
  skills: 'Habilidades',
  skillsLede: 'Lo que hago con esas herramientas.',
  languages: 'Idiomas',
  education: 'Educación',
  courses: 'Formación complementaria',
  inProgress: 'En curso',
  completed: 'Completado',
  email: 'Email',
  copyEmail: 'Copiar email',
  backToTop: 'Volver arriba',
  /** Textos que usa js/main.js (se inyectan como JSON en la página) */
  js: {
    themeToLight: 'Cambiar a modo claro',
    themeToDark: 'Cambiar a modo oscuro',
    menuOpen: 'Abrir menú',
    menuClose: 'Cerrar menú',
    filterAll: 'Mostrando todas las áreas',
    filterOne: 'Mostrando',
    copied: 'Email copiado',
    copiedStatus: 'Email copiado al portapapeles',
  },
  cv: {
    backToSite: 'Volver al portafolio',
    download: 'Descargar PDF',
    profile: 'Perfil',
    experience: 'Experiencia laboral',
    projects: 'Proyectos',
    education: 'Educación',
    skills: 'Habilidades',
    present: 'Actualidad',
  },
};

export type UI = typeof es;

const en: UI = {
  skip: 'Skip to main content',
  navLabel: 'Main',
  brandLabel: 'go to top',
  nav: {
    'sobre-mi': 'About',
    proyectos: 'Projects',
    experiencia: 'Experience',
    tecnologias: 'Technologies',
    habilidades: 'Skills',
    educacion: 'Education',
    contacto: 'Contact',
  },
  themeToLight: 'Switch to light mode',
  themeToDark: 'Switch to dark mode',
  menuOpen: 'Open menu',
  langSwitch: { short: 'ES', label: 'Ver este sitio en español', hreflang: 'es' },
  downloadCv: 'Download CV',
  downloadCvPdf: 'Download CV (PDF)',
  strip: {
    label: 'Technologies I work with',
    dbtNotice: 'dbt and the dbt logo are trademarks of dbt Labs, LLC. This site is not affiliated with dbt Labs.',
  },
  contact: 'Get in touch',
  newTab: '(opens in a new tab)',
  about: 'About me',
  aboutStats: {
    years: 'years of professional experience',
    projects: 'projects',
    certifications: 'certifications',
  },
  journey: 'Career path',
  projects: 'Projects',
  projectsLede:
    'Personal and academic projects. Some repositories are private or part of coursework.',
  projectsPro: 'Professional projects',
  projectsAcademic: 'Academic projects',
  projectsPersonal: 'Personal projects',
  projectsPersonalEmpty: 'Coming soon: new projects published on GitHub…',
  projectsPersonalEmptyHint: 'My own projects, published on GitHub.',
  projectDescriptionPending: '[PENDING]',
  projectUpdated: 'Last updated',
  projectCode: 'View code',
  projectDemo: 'View demo',
  projectLineage: 'View lineage (dbt docs)',
  projectDashboard: 'View dashboard',
  projectStatus: { en_desarrollo: 'In progress', en_curso: 'Ongoing', finalizado: 'Completed' },
  caseStudy: {
    proLabel: 'Professional case',
    personalLabel: 'Personal project',
    academicLabel: 'Academic project',
    view: 'View project',
    back: 'All projects',
    summary: 'Overview',
    problem: 'Problem',
    solution: 'Solution',
    myWork: 'My work',
    details: 'Details',
    type: 'Type',
    year: 'Year',
    role: 'Role',
    status: 'Status',
    stack: 'Stack',
    links: 'Links',
    more: 'More projects',
    keepExploring: 'Keep exploring',
    illustration: 'Original illustration; it shows no client data.',
    pending: 'pending',
    ctaTitle: "Let's talk",
  },
  projectMetrics: 'View live metrics',
  clientBadge: 'Client project',
  techUsed: 'Technologies used',
  experience: 'Experience',
  present: 'Present',
  currentRole: 'Current',
  technologies: 'Technologies',
  technologiesLede: 'The tools I work with, grouped by area.',
  filterLabel: 'Filter technologies by area',
  filterAll: 'All',
  skills: 'Skills',
  skillsLede: 'What I do with those tools.',
  languages: 'Languages',
  education: 'Education',
  courses: 'Additional training',
  inProgress: 'In progress',
  completed: 'Completed',
  email: 'Email',
  copyEmail: 'Copy email',
  backToTop: 'Back to top',
  js: {
    themeToLight: 'Switch to light mode',
    themeToDark: 'Switch to dark mode',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    filterAll: 'Showing all areas',
    filterOne: 'Showing',
    copied: 'Email copied',
    copiedStatus: 'Email copied to clipboard',
  },
  cv: {
    backToSite: 'Back to portfolio',
    download: 'Download PDF',
    profile: 'Summary',
    experience: 'Work experience',
    projects: 'Projects',
    education: 'Education',
    skills: 'Skills',
    present: 'Present',
  },
};

export const ui: Record<Lang, UI> = { es, en };

export function useUI(lang: Lang): UI {
  return ui[lang];
}

/** Rutas de cada página por idioma */
export const routes = {
  home: { es: '/', en: '/en/' },
  cv: { es: '/cv/', en: '/en/cv/' },
} as const;

/** Página de caso de estudio de un proyecto (mismo slug en ES y EN). */
export function projectPath(lang: Lang, slug: string): string {
  return lang === 'en' ? `/en/projects/${slug}/` : `/proyectos/${slug}/`;
}

/** Nombre del PDF del CV por idioma. */
export function cvPdfPath(lang: Lang): string {
  return lang === 'en' ? '/assets/CV_Yaxon_Calle_Castillo_EN.pdf' : '/assets/CV_Yaxon_Calle_Castillo.pdf';
}
