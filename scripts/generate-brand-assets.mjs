import * as icons from 'simple-icons';
import { mkdir, writeFile } from 'node:fs/promises';

const selected = {
  react: 'siReact', nextjs: 'siNextdotjs', typescript: 'siTypescript', javascript: 'siJavascript',
  nodejs: 'siNodedotjs', nestjs: 'siNestjs', python: 'siPython', fastapi: 'siFastapi',
  postgresql: 'siPostgresql', mongodb: 'siMongodb', docker: 'siDocker', git: 'siGit',
  github: 'siGithub', opencv: 'siOpencv', pytorch: 'siPytorch', qdrant: 'siQdrant',
  vercel: 'siVercel', vite: 'siVite', redux: 'siRedux', graphql: 'siGraphql',
  apollo: 'siApollographql', express: 'siExpress', huggingface: 'siHuggingface', tailwind: 'siTailwindcss',
  html5: 'siHtml5', css: 'siCss', mui: 'siMui', redis: 'siRedis', cloudinary: 'siCloudinary',
  axios: 'siAxios', reactquery: 'siReactquery', kakaotalk: 'siKakaotalk',
};
await mkdir('public/brands', { recursive: true });
const sources = [];
for (const [name, key] of Object.entries(selected)) {
  const icon = icons[key];
  if (!icon) throw new Error(`Missing official icon: ${key}`);
  const colored = icon.svg.replace('<svg ', `<svg fill="#${icon.hex}" `);
  const light = icon.svg.replace('<svg ', `<svg fill="${['nextjs','express','github','vercel','apollo'].includes(name) ? '#F8FAFC' : `#${icon.hex}`}" `);
  await writeFile(`public/brands/${name}.svg`, colored);
  await writeFile(`public/brands/${name}-dark.svg`, light);
  sources.push({ name, title: icon.title, source: icon.source, hex: icon.hex, license: icon.license });
}
await writeFile('public/brands/sources.json', JSON.stringify(sources, null, 2));
console.log(`Generated ${sources.length} curated Simple Icons assets and dark-surface variants.`);
