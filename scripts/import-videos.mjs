// Register local full-length karaoke videos with lyrics visible in the picture.
import { readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const page = join(root, 'index.html');
const html = await readFile(page, 'utf8');
const data = html.match(/<script type="application\/json" id="songData">([\s\S]*?)<\/script>/)[1];
const songs = JSON.parse(data);
const files = await readdir(join(root, 'music'));
let count = 0;
for (const song of songs) {
    const name = String(song.id).padStart(2, '0') + '.mp4';
    if (!files.includes(name)) continue;
    const src = 'music/' + name;
    const {streams, format} = JSON.parse(execFileSync('ffprobe', [
        '-v', 'error', '-show_streams', '-show_format', '-of', 'json', join(root, src)
    ], {encoding:'utf8'}));
    if (!streams.some(s => s.codec_type === 'video' && !s.disposition.attached_pic)
        || !streams.some(s => s.codec_type === 'audio') || !(Number(format.duration) > 0))
        throw Error('Missing video, audio or duration in ' + name);
    console.log(name, song.title, Math.round(format.duration), 'seconds');
    if (song.videoSrc !== src) {
        song.videoSrc = src;
        count++;
    }
}
if (count) {
    const updated = html.replace(data, () => '\n' + JSON.stringify(songs, null, 1) + '\n');
    await writeFile(page + '.tmp', updated, {flag:'wx'});
    await rename(page + '.tmp', page);
}
console.log(count, 'new videos registered. Original MP3 files retained.');
