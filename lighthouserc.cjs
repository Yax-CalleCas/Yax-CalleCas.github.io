module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: [
        'http://localhost/', 'http://localhost/en/',
        'http://localhost/cv/', 'http://localhost/en/cv/',
        'http://localhost/proyectos/hotel-pms/', 'http://localhost/en/projects/hotel-pms/',
        'http://localhost/proyectos/agrocorp/', 'http://localhost/en/projects/agrocorp/',
      ],
      numberOfRuns: 3,
      settings: { chromeFlags: '--headless --no-sandbox' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
