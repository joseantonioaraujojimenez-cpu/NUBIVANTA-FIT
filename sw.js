const CACHE='nubivanta-fit-private-v11-20270102';
const scope=new URL(self.registration.scope);
const clips='sentadilla prensa bisagra puente zancada gemelos flexion press remo w dominada curl plancha deadbug birddog equilibrio tobillo cadera torax'.split(' ');
const files=['./index.html','./design-system-2027.css','./navigation-icons.js','./itovital-home.js','./history-access.js','./itovital-runner.svg','./itovital-foto-corriendo.svg','./planner.js','./upgrade.js','./voice.js','./custom-week.js','./muscles.js','./workout-customizer.js','./gym-catalog.js','./double-sessions.js','./workout-clock-photo.js','./workout-history.js','./supersets.js','./numbered-workouts.js','./machine-photos.js','./exercise-reference-library.js','./exercise-reference-photo.js','./guided-workout.js','./rest-history.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png',...clips.map(v=>'./videos/'+v+'.mp4')];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('nubivanta-fit-private-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const target=files.find(f=>new URL(f,scope).pathname===url.pathname);
 if(req.mode==='navigate'&&(url.pathname===scope.pathname||target==='./index.html')){
  e.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;
 }
 if(!target)return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const cached=await c.match(target);if(!cached)return fetch(req);
  if(!req.headers.has('range'))return cached;
  const match=req.headers.get('range').match(/^bytes=(\d+)-(\d*)$/);if(!match)return fetch(req);
  const bytes=await cached.arrayBuffer(),start=Number(match[1]),end=Math.min(match[2]?Number(match[2]):bytes.byteLength-1,bytes.byteLength-1);
  if(start>=bytes.byteLength||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${start}-${end}/${bytes.byteLength}`,'Accept-Ranges':'bytes','Content-Length':String(end-start+1)}});
 }));
});
