import http from 'node:http';
import { URL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const magis = require('./magis/magis.js');
const PORT = Number(process.env.PORT || 10000);
const HOST = '0.0.0.0';
const APP_KEY = process.env.KINOX_API_KEY || '';

function send(res, status, data) {
  res.writeHead(status, {'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization,x-kinox-key'});
  res.end(JSON.stringify(data));
}
function authorized(req) { return !APP_KEY || (req.headers['x-kinox-key'] || '') === APP_KEY; }
function readBody(req) { return new Promise((resolve,reject)=>{ let raw=''; req.on('data',c=>{raw+=c; if(raw.length>1024*1024) reject(Object.assign(new Error('Solicitud demasiado grande'),{status:413}));}); req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'));}catch{reject(Object.assign(new Error('JSON inválido'),{status:400}));}}); req.on('error',reject); }); }
function callbackCall(fn, args) { return new Promise((resolve,reject)=>{ fn(...args,(err,data,extra)=> err ? reject(err) : resolve(extra === undefined ? data : {data,extra})); }); }
function ok(data={}) { return {returnValue:true,...(data && typeof data==='object' ? data : {data})}; }
async function action(method,p={}) {
  switch(method) {
    case 'ping': return ok({service:'kinox-magis-backend',version:'2.2.2',provider:'magis-original',portalHosts:'magis'});
    case 'heartbeat': return ok({alive:true,timestamp:Date.now()});
    case 'keepAlive': return ok({subscribed:false});
    case 'accountLogin': return await callbackCall(magis.loginAccount,[p]);
    case 'accountStatus': return ok(magis.accountStatus());
    case 'accountLogout': return await callbackCall(magis.logoutAccount,[]);
    case 'home': return await callbackCall(magis.home,[p.root || 'movies']);
    case 'search': return await callbackCall(magis.search,[p.value || '',{pageNum:p.pageNum,pageSize:p.pageSize}]);
    case 'detail': return await callbackCall((id,cb)=>magis.detail(id,cb,{title:p.title}),[p.contentId]);
    case 'audioInfo': return await callbackCall((id,opts,cb)=>magis.audioInfo(id,opts,cb),[p.contentId,{movie:p.movie===true}]);
    case 'mediaInfo': return await callbackCall(magis.mediaInfo,[p.contentId,p.seriesContentId]);
    case 'resolve': case 'resolveSmooth': return await callbackCall((id,series,opts,cb)=>magis.resolve(id,series,opts,cb),[p.contentId,p.seriesContentId,{trackIndex:p.trackIndex,preferHeight:p.preferHeight}]);
    case 'liveChannels': case 'getLiveChannels': return await new Promise((resolve,reject)=>magis.getLiveChannels(p.columnId,p.pageNum,p.pageSize,p.background===true?{priority:'background'}:null,(err,channels,hasMore)=>err?reject(err):resolve({channels:channels||[],pageNum:Math.max(1,parseInt(p.pageNum,10)||1),hasMore:!!hasMore})));
    case 'liveCategories': case 'getLiveCategories': return await callbackCall(magis.getLiveCategories,[]).then(x=>({categories:x||[]}));
    case 'resolveLive': return await callbackCall(magis.resolveLive,[p.channelCode]);
    case 'fetchM3u': return await callbackCall(magis.fetchM3u,[p.url]).then(x=>({channels:x||[]}));
    case 'prewarm': return await callbackCall(magis.ensureSession,[]).then(()=>({sn:magis.session.sn,userId:magis.session.userId}));
    default: throw Object.assign(new Error(`Acción no soportada: ${method}`),{status:404});
  }
}
const server=http.createServer(async(req,res)=>{
  if(req.method==='OPTIONS') return send(res,204,{});
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/health') return send(res,200,{ok:true,service:'kinox-backend',providerConfigured:true,provider:'magis-original'});
  if(!authorized(req)) return send(res,401,{returnValue:false,errorText:'API key incorrecta'});
  try {
    if(url.pathname==='/api/service'&&req.method==='POST') {
      const body=await readBody(req); const result=await action(String(body.method||''),body.parameters||{}); return send(res,200,ok(result));
    }
    return send(res,404,{returnValue:false,errorText:'Ruta no encontrada'});
  } catch(e) { const status=e.status||502; console.error(`[magis] ${status}: ${e.stack||e}`); return send(res,status,{returnValue:false,error:e.message||String(e),errorText:e.message||String(e),errorCode:e.portalCode||status}); }
});
process.on('uncaughtException',e=>console.error('[kinox] uncaughtException',e));
process.on('unhandledRejection',e=>console.error('[kinox] unhandledRejection',e));
server.listen(PORT,HOST,()=>console.log(`Kinox Magis original backend listening on ${HOST}:${PORT}`));
