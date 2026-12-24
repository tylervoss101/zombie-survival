// Compiles story/lighthouse.ink into story.js, which index.html loads.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { Compiler, CompilerOptions } = createRequire(import.meta.url)('inkjs/full');
const problems = [];
const src = readFileSync(new URL('story/lighthouse.ink', import.meta.url), 'utf8');
let story;
try {
  story = new Compiler(src, new CompilerOptions(null, [], true, m => problems.push(m), null)).Compile();
} catch (e) { problems.push(e.message); }
if (problems.length) { console.error(problems.join('\n')); if (!story || problems.some(p => /error/i.test(p))) process.exit(1); }
writeFileSync(new URL('story.js', import.meta.url), 'window.STORY = ' + JSON.stringify(story.ToJson().replace(/^\uFEFF/, '')) + ';\n');
console.log('story.js written,', src.split(/\s+/).length, 'words of source');
