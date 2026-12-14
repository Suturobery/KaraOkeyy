import { createServer } from 'node:http';
import { readFileSync, createReadStream, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const songs = JSON.parse(html.match(/id="songData">([\s\S]*?)<\/script>/)[1]);
const files = new Map(['index.html', ...Array.from(html.matchAll(/\bsrc="([^"]+)"/g), m=>m[1]),
    ...songs.flatMap(s=>[s.audioSrc,s.videoSrc])].filter(Boolean).map(name=>['/'+name,fileURLToPath(new URL(name,root))]));
const types={html:'text/html; charset=utf-8',jpg:'image/jpeg',webm:'video/webm',mp3:'audio/mpeg',mp4:'video/mp4'};
const server=createServer((req,res)=>{
    try {
        const path=decodeURIComponent(req.url.split('?')[0]);
        const file=files.get(path==='/'?'/index.html':path);
        if (!file || !['HEAD','GET'].includes(req.method)) return res.writeHead(404).end();
        const {size}=statSync(file);
        const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
        const start=Number(range?.[1]||0), end=Math.min(size-1,Number(range?.[2]||size-1));
        if(start>end) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
        if(range) res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
        res.writeHead(range?206:200,{'Content-Type':types[file.split('.').pop()]||'application/octet-stream',
            'Accept-Ranges':'bytes','Content-Length':end-start+1,'Cache-Control':'no-cache'});
        if(req.method==='HEAD') return res.end();
        const stream=createReadStream(file,{start,end});
        res.on('close',()=>stream.destroy());
        stream.on('error',()=>res.destroy()).pipe(res);
    } catch {res.writeHead(404).end()}
});
server.listen(0,'127.0.0.1',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/';
    console.log(url);
    if(process.argv.includes('--open')) spawn('explorer.exe',[url],{windowsHide:true});
});
