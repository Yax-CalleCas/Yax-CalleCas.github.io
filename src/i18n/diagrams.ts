/**
 * Textos de los diagramas SVG. Los nombres de herramientas (Java, Spring Boot,
 * PostgreSQL, Angular, React, Android…) no se traducen y quedan escritos en
 * cada diagrama.
 */
import type { Lang } from '../lib/cv';

const es = {
  // Pipeline del hero
  heroTitle: 'Esquema conceptual del stack: cliente, API REST, base de datos y aplicación',
  heroDesc:
    'Esquema conceptual de una aplicación full-stack: el cliente con Angular, React y Android consume una API REST con Spring Boot y Spring Security, que lee y escribe en PostgreSQL, MySQL o SQL Server.',
  sources: 'Cliente',
  sourceWeb: 'Angular',
  sourceReact: 'React',
  sourceMobile: 'Android',
  integration: 'API REST',
  storage: 'Base de datos',
  result: 'Aplicación',
  appHotel: 'Sistema hotelero',
  decisions: 'En producción',
};

const en: typeof es = {
  heroTitle: 'Conceptual stack diagram: client, REST API, database and application',
  heroDesc:
    'Conceptual diagram of a full-stack application: the client, built with Angular, React and Android, consumes a REST API with Spring Boot and Spring Security, which reads and writes to PostgreSQL, MySQL or SQL Server.',
  sources: 'Client',
  sourceWeb: 'Angular',
  sourceReact: 'React',
  sourceMobile: 'Android',
  integration: 'REST API',
  storage: 'Database',
  result: 'Application',
  appHotel: 'Hotel system',
  decisions: 'In production',
};

export type DiagramText = typeof es;
export const diagramText = (lang: Lang): DiagramText => (lang === 'en' ? en : es);
