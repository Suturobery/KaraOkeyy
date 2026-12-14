import { copyFile, mkdir, readFile, realpath, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = await realpath(fileURLToPath(new URL('..', import.meta.url)));
const output = join(project, 'www');
const html = await readFile(join(project, 'index.html'), 'utf8');
const catalog = html.match(/<script type="application\/json" id="songData">([\s\S]*?)<\/script>/);
if (!catalog) throw new Error('The embedded song catalog is missing.');

const markup = html.slice(0, catalog.index);
const sourceFiles = Array.from(markup.matchAll(/\bsrc="([^"]+)"/g), match => match[1]);
const songFiles = JSON.parse(catalog[1]).flatMap(song => [song.audioSrc, song.videoSrc]).filter(Boolean);
const files = new Set(['index.html', ...sourceFiles, ...songFiles]);
for (const file of files) {
    if (file.split('/').some(part => !part || part === '.' || part === '..' || /[:\\]/.test(part))) {
        throw new Error('Invalid local asset path: ' + file);
    }
}

let resolvedOutput;
try {
    resolvedOutput = await realpath(output);
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}
if (resolvedOutput && resolvedOutput !== output) throw new Error('The web output path links outside www.');

await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const file of files) {
    const target = join(output, file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(project, file), target);
}
console.log(`Staged ${files.size} offline assets in www.`);
