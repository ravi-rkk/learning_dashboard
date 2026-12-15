export function formatTopicTitle(str) {
  if (!str) return 'Untitled';
  const acronyms = {
    react: 'React',
    jsx: 'JSX',
    dom: 'DOM',
    api: 'API',
    apis: 'APIs',
    html: 'HTML',
    css: 'CSS',
    js: 'JS',
    javascript: 'JavaScript',
    dsa: 'DSA',
    sql: 'SQL',
    nosql: 'NoSQL',
    rest: 'REST',
    ui: 'UI',
    ux: 'UX',
    npm: 'NPM',
    ssr: 'SSR',
    ssg: 'SSG',
    spa: 'SPA',
    json: 'JSON',
    http: 'HTTP',
    https: 'HTTPS',
    oop: 'OOP',
    jvm: 'JVM',
    crud: 'CRUD',
    jwt: 'JWT',
    orm: 'ORM',
    aws: 'AWS',
    k8s: 'K8s',
    ci: 'CI',
    cd: 'CD',
  };

  return str
    .split(' ')
    .map((word, i) => {
      const match = word.match(/^([^a-zA-Z0-9]*)([a-zA-Z0-9]+)([^a-zA-Z0-9]*)$/);
      if (!match) return word;
      const [, prefix, core, suffix] = match;
      const lower = core.toLowerCase();
      let formatted = acronyms[lower] || (core.charAt(0).toUpperCase() + core.slice(1).toLowerCase());
      if (i > 0 && ['a', 'an', 'the', 'and', 'or', 'for', 'of', 'in', 'on', 'with', 'to', 'at', 'by'].includes(lower)) {
        formatted = lower;
      }
      return prefix + formatted + suffix;
    })
    .join(' ');
}
