// Accept only the public files referenced by the final quiz. No credentials,
// cookies, arbitrary URLs or permanent audio copies are used.
const ids = new Set([
  '1qv8o671Hc4_FSyUzOH8jlpb9AuwoIwSq',
  '1EdzXhXEvvDV3IU_6xJRwAeXi0xylvuuT',
  '1t56CHi0f0gFo9yVPsLl1dekKoD8oFTd9',
  '16wS4usGyzu9ZOj-oq24_Cs_QJEUTnO_5',
  '1tNAQRFJWeLrVlAThbneE7Dl2zo_jtgTS',
  '1S1jlO_0oK3alef1Q8gmAknu_Vgp4XcxQ',
  '19rxRrhTnhfr7LKDtnkBLim8ZGZFGjt15',
]);
const limit=12*1024*1024;
function audioType(b){
  const at=(i,s)=>[...s].every((c,j)=>b[i+j]===c.charCodeAt(0));
  if(at(0,'RIFF')&&at(8,'WAVE'))return 'audio/wav';
  if(at(0,'ID3')||(b[0]===255&&(b[1]&224)===224))return 'audio/mpeg';
  if(at(0,'OggS'))return 'audio/ogg';
  if(at(0,'fLaC'))return 'audio/flac';
  if(at(4,'ftyp'))return 'audio/mp4';
  if(at(0,'\x1a\x45\xdf\xa3'))return 'audio/webm';
}
function byteRange(header,size){
  if(!header)return [0,size-1];
  const parsed=header.match(/^bytes=(\d*)-(\d*)$/i);
  if(!parsed||(!parsed[1]&&!parsed[2]))return null;
  let [,left,right]=parsed;
  const a=left?+left:Math.max(0,size-(+right));
  const b=left&&right?Math.min(size-1,+right):size-1;
  return a<=b?[a,b]:null
}
async function readClip(res){
  if(!res.ok||!res.body||Number(res.headers.get('content-length'))>limit||/^(?:text\/|application\/(?:json|xml))/.test(res.headers.get('content-type')||'')){
    await res.body?.cancel();
    return null
  }
  const reader=res.body.getReader();
  let len=0;
  const parts=[];
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    len+=value.length;
    if(len>limit){await reader.cancel();return null}
    parts.push(value);
  }
  const buf=new Uint8Array(len);
  let ptr=0;
  for(const part of parts){buf.set(part,ptr);ptr+=part.length}
  return buf;
}
export async function serveClip(req){
  const id=new URL(req.url).pathname.match(/^\/clips\/([a-zA-Z0-9_-]+)$/)?.[1];
  if(!ids.has(id))return new Response(null,{status:404});
  if(!['HEAD','GET'].includes(req.method))return new Response(null,{status:405});
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),9000);
  try{
    const url='https://drive.usercontent.google.com/download?id='+id+'&export=download';
    const upstream=await fetch(url,{redirect:'follow',credentials:'omit',signal:abort.signal});
    const bytes=await readClip(upstream);
    const mime=bytes&&audioType(bytes);
    if(!mime)return new Response(null,{status:502});
    const range=req.headers.get('range');
    const coords=byteRange(range,bytes.length);
    if(!coords)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}});
    const [start,end]=coords;
    const headers=new Headers({'Content-Type':mime,'Content-Length':String(end-start+1),
      'Accept-Ranges':'bytes','Cache-Control':'private, max-age=600','X-Content-Type-Options':'nosniff'});
    if(range)headers.set('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
    const body=req.method==='HEAD'?null:bytes.slice(start,end+1);
    return new Response(body,{headers,status:range?206:200});
  }catch{return new Response(null,{status:502})}
  finally{clearTimeout(timer)}
}
