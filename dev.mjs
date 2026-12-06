import http from 'node:http';
import {loadEnvFile} from 'node:process';
try { loadEnvFile(new URL('./.env.local', import.meta.url)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const root=import.meta.dirname;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
const port=Number(process.env.PORT||4173);
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 if(['/api/radar','/api/track','/api/vorlage','/api/places'].includes(url.pathname)){
   let body='',size=0;
   for await(const chunk of req){size+=chunk.length;if(size>1000000){res.writeHead(413);res.end('Request too large');return;}body+=chunk;}
   req.body=body?JSON.parse(body):{};
   res.status=code=>{res.statusCode=code;return res;};res.json=value=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};
   const handler=(await import(`.${url.pathname}.js`)).default;await handler(req,res);return;
 }
 let pathname=decodeURIComponent(url.pathname);if(pathname==='/')pathname='/index.html';else if(pathname.endsWith('/'))pathname+='index.html';
 const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)||pathname.split('/').some(p=>p.startsWith('.'))||pathname.startsWith('/api/')){res.writeHead(404);res.end('Not found');return;}
 const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);
 }catch(error){res.writeHead(error.code==='ENOENT'?404:500);res.end('Request failed');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}/`));
