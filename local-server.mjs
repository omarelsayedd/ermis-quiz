// Optional: run "node local-server.mjs" (Node 22 or newer).
// Only serves the quiz's fixed public files and its seven public Drive clips.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {serveClip} from './lib/clip-stream.mjs';

const base='http://127.0.0.1:8906';
const files=new Map([
 ['index.html','text/html; charset=utf-8'],['style.css','text/css; charset=utf-8'],
 ['app.js','text/javascript; charset=utf-8'],['data.js','text/javascript; charset=utf-8'],
 ['Regular.ttf','font/ttf'],['Bold.ttf','font/ttf'],['mark.svg','image/svg+xml'],
 ['hero.svg','image/svg+xml'],['guide.pdf','application/pdf'],['fonts-license.txt','text/plain; charset=utf-8']
]);
createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)||req.headers.host!=='127.0.0.1:8906'){res.writeHead(403).end();return}
    const {pathname}=new URL(req.url,base);
    if(pathname.startsWith('/clips/')){
      const headers=req.headers.range?{Range:req.headers.range}:{};
      const reply=await serveClip(new Request(base+pathname,{method:req.method,headers}));
      res.writeHead(reply.status,Object.fromEntries(reply.headers));
      res.end(Buffer.from(await reply.arrayBuffer()));
      return
    }
    const filename=pathname==='/'?'index.html':pathname.slice(1);
    if(!files.has(filename)){res.writeHead(404).end();return}
    const bytes=await readFile(new URL('./'+filename,import.meta.url));
    res.writeHead(200,{'Content-Type':files.get(filename),'Content-Length':bytes.length});
    res.end(req.method==='HEAD'?null:bytes);
  }catch{if(!res.headersSent)res.writeHead(500);res.end()}
}).listen(8906,'127.0.0.1',()=>console.log('Open '+base));
