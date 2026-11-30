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
    'Esquema conceptual de una aplicación full-stack: el cliente con Angular, Android e iOS consume una API REST con Spring Boot y Spring Security, que lee y escribe en PostgreSQL y se apoya en RabbitMQ para los eventos.',
  sources: 'Cliente',
  sourceWeb: 'Angular',
  sourceReact: 'Android',
  sourceMobile: 'iOS',
  integration: 'API REST',
  storage: 'Datos y eventos',
  result: 'Aplicación',
  appHotel: 'En producción',
  decisions: 'En producción',
};

const en: typeof es = {
  heroTitle: 'Conceptual stack diagram: client, REST API, database and application',
  heroDesc:
    'Conceptual diagram of a full-stack application: the client, built with Angular, Android and iOS, consumes a REST API with Spring Boot and Spring Security, which reads and writes to PostgreSQL and relies on RabbitMQ for events.',
  sources: 'Client',
  sourceWeb: 'Angular',
  sourceReact: 'Android',
  sourceMobile: 'iOS',
  integration: 'REST API',
  storage: 'Data & events',
  result: 'Application',
  appHotel: 'In production',
  decisions: 'In production',
};

export type DiagramText = typeof es;
export const diagramText = (lang: Lang): DiagramText => (lang === 'en' ? en : es);
