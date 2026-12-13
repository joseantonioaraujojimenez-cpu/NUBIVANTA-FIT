
/* Inventario de gimnasio por perfil, sin fotos compartidas, APIs ni servicios externos.
   Estado: sí, no, sin confirmar. Los no se excluyen y los sí se priorizan. */
const FIT_GYM_CATEGORIES=[
 ['Cuádriceps y prensas',[
  ['legpressplate','Prensa inclinada de discos','cuadriceps'],['press','Prensa de piernas estándar','cuadriceps'],
  ['legpresshorizontal','Prensa horizontal','cuadriceps'],['legpressvertical','Prensa vertical','cuadriceps'],
  ['singlepress','Prensa unilateral','cuadriceps'],['hack','Sentadilla hack','cuadriceps'],
  ['pendulum','Sentadilla péndulo','cuadriceps'],['beltsquat','Sentadilla con cinturón / belt squat','cuadriceps'],
  ['smithsquat','Multipower / Smith','cuadriceps'],['quadext','Extensión de cuádriceps','cuadriceps'],
  ['sissy','Máquina de sentadilla sissy','cuadriceps']
 ]],
 ['Isquiotibiales y glúteos',[
  ['seatedcurl','Curl femoral sentado','isquios'],['lyingcurl','Curl femoral tumbado','isquios'],
  ['singlecurl','Curl femoral unilateral','isquios'],['nordic','Máquina Nordic curl','isquios'],
  ['hipmachine','Hip thrust en máquina','gluteos'],['gthrust','Glute drive','gluteos'],
  ['kickback','Patada de glúteo en máquina/polea','gluteos'],
  ['gluteextension','Extensión de glúteo en máquina','gluteos'],
  ['reversehyper','Reverse hyper','gluteos'],['backextension','Banco de hiperextensiones 45°','gluteos'],
  ['ghd','GHD / glute ham developer','isquios']
 ]],
 ['Cadera y pantorrilla',[
  ['adductor','Aductores en máquina','aductores'],['abductor','Abductores en máquina','abductores'],
  ['adductcable','Aducción en polea','aductores'],['abductcable','Abducción en polea','abductores'],
  ['calfseated','Gemelos sentado','gemelos'],['calfstanding','Gemelos de pie','gemelos'],
  ['donkeycalf','Gemelos tipo donkey','gemelos'],['tibialis','Máquina de tibial anterior','gemelos']
 ]],
 ['Pecho, hombros y tríceps',[
  ['benchbar','Press de banca con barra (banco y soportes)','pecho'],['machine','Press de pecho horizontal','pecho'],['inclinemachine','Press de pecho inclinado','pecho'],
  ['declinechest','Press de pecho declinado','pecho'],['chestunilateral','Press de pecho unilateral','pecho'],
  ['fly','Pec deck / aperturas de pecho','pecho'],['shpress','Press de hombros','hombros'],
  ['lateralmachine','Elevaciones laterales en máquina','hombros'],['reardelt','Pájaros / deltoide posterior','hombros'],
  ['tricepsmachine','Extensión de tríceps en máquina','triceps'],
  ['dipmachine','Fondos asistidos','triceps'],['tpush','Tríceps en polea','triceps']
 ]],
 ['Espalda y bíceps',[
  ['pullup','Barra de dominadas (dominadas libres)','espalda'],['weightedpullup','Dominadas con cinturón de lastre','espalda'],
  ['pulldown','Jalón al pecho','espalda'],['narrowpulldown','Jalón agarre neutro','espalda'],
  ['cable','Remo bajo sentado','espalda'],['chestrow','Remo con apoyo de pecho','espalda'],
  ['highrow','Remo alto en máquina','espalda'],['singlecable','Remo unilateral en polea','espalda'],
  ['pull','Dominadas asistidas','espalda'],['pullovermachine','Pullover en máquina','espalda'],
  ['preacher','Curl predicador en máquina','biceps'],['bcurl','Curl de bíceps en polea','biceps']
 ]],
 ['Abdominales y material general',[
  ['crunchmachine','Abdominales en máquina','core'],['cablecrunch','Crunch en polea','core'],
  ['rotarytorso','Rotación de torso en máquina','core'],['cablestation','Estación de poleas regulables',''],
  ['powerrack','Rack / jaula de potencia',''],['platform','Plataforma de peso muerto',''],
  ['benchadjustable','Banco regulable',''],['dumbbells','Mancuernas',''],
  ['barbells','Barras y discos','']
 ]],
 ['Cardio',[
  ['treadmill','Cinta de correr',''],['bikeupright','Bicicleta estática vertical',''],
  ['bikespin','Bicicleta de spinning',''],['bikerecumbent','Bicicleta reclinada',''],
  ['elliptical','Elíptica',''],['stairmaster','Escaladora / StairMaster',''],
  ['rowerg','Máquina de remo',''],['skierg','SkiErg',''],
  ['airbike','Air bike / Assault Bike','']
 ]]
];
const FIT_GYM_ALL=FIT_GYM_CATEGORIES.flatMap(c=>c[1]);
const FIT_GYM_VIDEO_PAGES={
 legpressplate:'https://musclewiki.com/es-es/exercise/machine-leg-press',
 press:'https://musclewiki.com/es-es/exercise/machine-leg-press',
 legpresshorizontal:'https://musclewiki.com/es-es/exercise/machine-horizontal-leg-press',
 singlepress:'https://musclewiki.com/es-es/exercise/machine-single-leg-leg-press',
 quadext:'https://musclewiki.com/es-es/exercise/machine-leg-extension',
 seatedcurl:'https://musclewiki.com/exercise/machine-seated-leg-curl',
 hack:'https://musclewiki.com/exercise/machine-hack-squat?model=f',
 abductor:'https://musclewiki.com/exercise/machine-hip-abduction',
 adductor:'https://musclewiki.com/fr-fr/exercise/machine-hip-adduction?model=f',
 machine:'https://musclewiki.com/exercise/machine-chest-press?model=f'
};
function fitGymCurrentStatus(){
 const x=p(),v=x.gymMachineStatus||{},old=new Set(x.gymMachines||[]);
 const out={...v};
 for(const entry of FIT_GYM_ALL){
  const k=entry[0];if(!Object.hasOwn(out,k)&&old.has(k))out[k]='si';
 }
 // La prensa del vídeo fue confirmada; el resto no.
 if(!Object.hasOwn(out,'legpressplate'))out.legpressplate='si';
 return out;
}
function fitMyGymInventory(){
 const status=fitGymCurrentStatus();
 const count=Object.values(status).filter(v=>v==='si').length;
 const sections=FIT_GYM_CATEGORIES.map(([title,items],i)=>{
  const rows=items.map(([id,name])=>{
   const selected=status[id]||'pendiente';
   return '<div class="between" style="border-top:1px solid #e2eceb;padding:9px 0;align-items:center">'+
    '<label style="flex:1;margin:0 10px 0 0;font-weight:500">'+esc(name)+'</label>'+
    '<select aria-label="Disponibilidad de '+esc(name)+'" name="machine_'+id+'" style="max-width:145px;min-width:120px;padding:8px" onchange="fitGymUpdateCount(this.form)">'+
    '<option value="pendiente"'+(selected==='pendiente'?' selected':'')+'>Por confirmar</option>'+
    '<option value="si"'+(selected==='si'?' selected':'')+'>Sí, la tenemos</option>'+
    '<option value="no"'+(selected==='no'?' selected':'')+'>No la tenemos</option></select></div>';
  }).join('');
  return '<details '+(i===0?'open':'')+' style="margin:6px 0"><summary style="padding:11px 0;font-weight:700">'+esc(title)+' ('+items.length+')</summary>'+rows+'</details>';
 }).join('');
 modal('Mi gimnasio · Inventario completo','<p class="muted small">Marca «Sí» o «No» para cada máquina que conozcas. Deja «Por confirmar» si tienes dudas. Las preferencias son privadas de este perfil.</p>'+
 '<form onsubmit="fitSaveGymInventory(event)"><div class="info" id="fitGymCounter">'+count+' máquinas confirmadas · '+FIT_GYM_ALL.length+' opciones para revisar</div>'+
 sections+'<div class="actions"><button type="submit" class="btn">Guardar inventario</button></div></form>');
}
function fitGymUpdateCount(form){
 const values=[...new FormData(form).entries()].filter(([k])=>k.startsWith('machine_'));
 const yes=values.filter(([,v])=>v==='si').length,no=values.filter(([,v])=>v==='no').length;
 const element=document.getElementById('fitGymCounter');
 if(element)element.textContent=yes+' disponibles · '+no+' descartadas · '+(FIT_GYM_ALL.length-yes-no)+' por confirmar';
}
function fitSaveGymInventory(event){
 event.preventDefault();
 const f=new FormData(event.target),x=p(),previousStatus=x.gymMachineStatus,previousMachines=x.gymMachines;
 const statuses={};
 for(const [id] of FIT_GYM_ALL){statuses[id]=['si','no','pendiente'].includes(f.get('machine_'+id))?f.get('machine_'+id):'pendiente'}
 x.gymMachineStatus=statuses;
 x.gymMachines=Object.entries(statuses).filter(([,v])=>v==='si').map(([k])=>k);
 if(!save()){x.gymMachineStatus=previousStatus;x.gymMachines=previousMachines;return}
 closeModal();render();
 toast('Guardadas '+x.gymMachines.length+' máquinas disponibles');
}
function fitGymAvailableOptions(group,place){
 const options=fitOriginalDetailedOptions(group,place),status=fitGymCurrentStatus();
 return [...new Map(options.filter(([key])=>status[key]!=='no').map(option=>[option[0],option])).values()].sort((a,b)=>Number(status[b[0]]==='si')-Number(status[a[0]]==='si'));
}
fitDetailedOptions=function(group,place){
 return fitGymAvailableOptions(group,place);
};
// Amplía las alternativas si una máquina nueva de tu inventario está disponible.
for(const [id,name,group] of FIT_GYM_ALL){
 if(!group||!FIT_MUSCLE_CATALOG[group]||FIT_MUSCLE_CATALOG[group].some(item=>item[0]===id))continue;
 FIT_MUSCLE_CATALOG[group].push([id,name,'gimnasio']);
}
const fitEarlierWorkoutWithVideo=openWorkout;
openWorkout=function(wid){
 fitEarlierWorkoutWithVideo(wid);
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.type==='revision')return;
 document.querySelectorAll('#modal .workoutExercise').forEach((el,i)=>{
  const e=w.exercises[i];if(!e)return;
  // Elimina la animación esquemática; no se reproducen vídeos ajenos como activos locales.
  el.querySelectorAll('.guide').forEach(details=>details.remove());
  el.querySelectorAll('[data-real-demo]').forEach(x=>x.remove());
  const exact=FIT_GYM_VIDEO_PAGES[e.key],url=exact||'https://www.youtube.com/results?search_query='+encodeURIComponent(e.name+' demostración técnica gimnasio persona real');
  const label=exact?'Ver demostración real del ejercicio':'Buscar vídeo real de este ejercicio';
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  link.dataset.realDemo='1';link.className='btn secondary tiny';
  link.style.display='inline-block';link.style.margin='9px 0';link.style.textDecoration='none';
  link.textContent=label;
  el.appendChild(link);
 });
};


/* Fotos de referencia. Se enlaza la página original para créditos y licencia. 
 * Se usa Commons únicamente; nunca se presenta la foto como el modelo exacto del gimnasio. */
const FIT_GYM_REFERENCE_PHOTOS={
 legpressplate:'Leg press machine loaded with plates.jpg',
 press:'Gym Leg Press Machine.jpg',
 legpresshorizontal:'Leg Press Machine.jpg',
 quadext:'LegExtensionMachineExercise.JPG',
 lyingcurl:'LyingLegCurlMachineExercise.JPG',
 hack:'David Jobson & Ziggy Chima; machine hack squat.jpg',
 machine:'Girl doing chest press machine exercise.jpg',
 cablestation:'Székesfehérvár, Cutler Gym, Combined cable machine.jpg',
 elliptical:'Elliptical machine.jpg',
 rowerg:'Rowing machine.jpg'
};
const FIT_GYM_ENGLISH_TERMS={
 benchbar:'barbell flat bench press correct technique',
 pullup:'strict bodyweight pull ups correct form',
 weightedpullup:'weighted pull ups dip belt correct form',
 legpressplate:'plate loaded leg press machine',
 press:'seated leg press machine',
 legpresshorizontal:'horizontal leg press machine',
 legpressvertical:'vertical leg press exercise machine',
 singlepress:'single leg press machine',
 hack:'hack squat machine',
 pendulum:'pendulum squat gym machine',
 beltsquat:'belt squat exercise machine',
 smithsquat:'Smith machine gym',
 quadext:'leg extension machine gym',
 seatedcurl:'seated leg curl gym machine',
 lyingcurl:'lying leg curl machine',
 singlecurl:'single leg curl machine gym',
 hipmachine:'hip thrust machine gym',
 gthrust:'glute drive machine',
 kickback:'glute kickback machine',
 abductor:'hip abduction machine gym',
 adductor:'hip adduction machine gym',
 calfseated:'seated calf raise machine',
 calfstanding:'standing calf raise machine'
};
const fitCommonsFilePage=filename=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename.replaceAll(' ','_'));
const fitCommonsThumb=filename=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(filename)+'?width=240';
function fitGymPhotoMarkup(id,label){
 const file=FIT_GYM_REFERENCE_PHOTOS[id],term=FIT_GYM_ENGLISH_TERMS[id]||label+' gym machine';
 const search='https://commons.wikimedia.org/w/index.php?search='+encodeURIComponent(term)+'&title=Special:MediaSearch&type=image';
 const photo=file?'<img loading="lazy" decoding="async" src="'+fitCommonsThumb(file)+'" alt="Foto de referencia de '+esc(label)+'" style="width:92px;height:76px;object-fit:contain;background:#f0f3f5;border-radius:9px" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">' :'<div class="fitGymRemotePhoto" data-search="'+esc(term)+'" data-machine="'+id+'" style="width:92px;height:76px;display:grid;place-items:center;background:#eef3f6;border-radius:9px;color:#647589;font-size:11px;text-align:center">Ver foto<br>↓</div>';
 const fallback=file?'<span class="muted small" style="display:none">Imagen no disponible</span>':'';
 const source=file?fitCommonsFilePage(file):search;
 return '<div style="width:98px;flex-shrink:0"><a href="'+source+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir foto de '+esc(label)+'">'+photo+fallback+'</a><a href="'+source+'" target="_blank" rel="noopener noreferrer" style="font-size:10px;display:block;margin-top:3px">Foto y créditos</a></div>';
}
fitMyGymInventory=function(){
 const status=fitGymCurrentStatus();
 const count=Object.values(status).filter(v=>v==='si').length;
 const sections=FIT_GYM_CATEGORIES.map(([title,items],i)=>{
  const rows=items.map(([id,name])=>{
   const selected=status[id]||'pendiente';
   return '<div style="border-top:1px solid #e2eceb;padding:10px 0;display:flex;align-items:center;gap:12px">'+fitGymPhotoMarkup(id,name)+
    '<div style="flex:1;min-width:0"><b style="font-size:13px;display:block;line-height:1.3;margin-bottom:7px">'+esc(name)+'</b>'+
    '<select aria-label="Disponibilidad de '+esc(name)+'" name="machine_'+id+'" style="width:100%;padding:8px;font-size:12px" onchange="fitGymUpdateCount(this.form)">'+
    '<option value="pendiente"'+(selected==='pendiente'?' selected':'')+'>Por confirmar</option>'+
    '<option value="si"'+(selected==='si'?' selected':'')+'>Sí, la tenemos</option>'+
    '<option value="no"'+(selected==='no'?' selected':'')+'>No la tenemos</option></select></div></div>';
  }).join('');
  return '<details '+(i===0?'open':'')+' style="margin:6px 0" ontoggle="if(this.open)fitLoadGymPhotoGroup(this)"><summary style="padding:11px 0;font-weight:700">'+esc(title)+' ('+items.length+')</summary>'+rows+'</details>';
 }).join('');
 modal('Mi gimnasio · Fotos de referencia',
 '<p class="muted small">Fotos orientativas para reconocer el tipo de máquina, no el modelo exacto de tu gimnasio. Se obtienen de Wikimedia Commons; cada foto tiene enlace a sus créditos y licencia. Algunas necesitan conexión y pueden no estar disponibles.</p>'+
 '<form onsubmit="fitSaveGymInventory(event)"><div class="info" id="fitGymCounter">'+count+' máquinas confirmadas · '+FIT_GYM_ALL.length+' opciones para revisar</div>'+
 sections+'<div class="actions"><button type="submit" class="btn">Guardar inventario</button></div></form>');
 const first=document.querySelector('#modal details[open]');if(first)fitLoadGymPhotoGroup(first);
};
async function fitFetchCommonsPhoto(node){
 const query=node.dataset.search,link=node.closest('a');
 if(!query||!link)return;
 node.dataset.search='';
 // Limit queries to Commons and avoid downloading entire photographs to the app.
 const api=new URL('https://commons.wikimedia.org/w/api.php');
 api.searchParams.set('action','query');api.searchParams.set('generator','search');
 api.searchParams.set('gsrsearch','filetype:bitmap '+query);api.searchParams.set('gsrnamespace','6');
 api.searchParams.set('gsrlimit','3');api.searchParams.set('prop','imageinfo');
 api.searchParams.set('iiprop','url');api.searchParams.set('iiurlwidth','200');
 api.searchParams.set('format','json');api.searchParams.set('origin','*');
 try{
  const response=await fetch(api.toString(),{credentials:'omit'});
  if(!response.ok)throw Error('commons');
  const data=await response.json();
  const results=Object.values(data.query?.pages||{}).filter(x=>x.imageinfo?.[0]?.thumburl);
  const selected=results.find(x=>/\.(jpe?g|png|webp)$/i.test(x.title))||results[0];
  if(!selected)throw Error('no result');
  const info=selected.imageinfo[0],url=info.thumburl;
  if(!url.startsWith('https://upload.wikimedia.org/'))throw Error('untrusted image');
  const photo=document.createElement('img');photo.src=url;photo.alt='Foto orientativa: '+query;
  photo.loading='lazy';photo.decoding='async';photo.style.cssText='width:92px;height:76px;object-fit:contain;background:#f0f3f5;border-radius:9px';
  photo.onerror=()=>{photo.remove();node.style.display='grid'};
  node.replaceWith(photo);
  link.href=info.descriptionurl||fitCommonsFilePage(selected.title.replace(/^File:/,''));
  link.closest('div')?.querySelectorAll('a').forEach(a=>a.href=link.href);
 }catch(e){node.textContent='Ver fotos';node.style.display='grid'}
}
function fitLoadGymPhotoGroup(section){
 const nodes=[...section.querySelectorAll('.fitGymRemotePhoto[data-search]:not([data-search=""])')];
 // Request in small batches to limit traffic and respect Commons.
 for(let i=0;i<nodes.length;i+=3){
  const current=nodes.slice(i,i+3);
  setTimeout(()=>current.forEach(fitFetchCommonsPhoto),i*280);
 }
}


/* Fotos verificadas de proveedores de material fitness, sustituyen a las búsquedas
   y archivos genéricos de Commons. No almacenar imágenes de terceros en GitHub. */
const FIT_VERIFIED_FITNESS_PHOTOS={
 legpressplate:{
  image:'https://www.fitnesssuperstore.com/cdn/shop/files/technogymllp-main.webp?v=1758476838&width=1445',
  page:'https://www.fitnesssuperstore.com/products/technogym-pure-strength-linear-leg-press-plate-loaded-remanufactured',
  source:'Technogym · Fitness Superstore'
 },
 quadext:{
  image:'https://cdn.myikas.com/images/22897694-2345-464e-bcac-27ac8c0e06b2/85c91c68-d1c3-455a-97cc-083efb591a91/3840/1fe081.webp',
  page:'https://panattaturkiye.com/fit-evo---leg-extension',
  source:'Panatta Fit Evo'
 },
 seatedcurl:{
  image:'https://cdn.myikas.com/images/22897694-2345-464e-bcac-27ac8c0e06b2/384e4938-5f85-4ab5-9cc7-c6895d2a78d9/3840/1fe083.webp',
  page:'https://panattaturkiye.com/fit-evo---seated-leg-curling',
  source:'Panatta Fit Evo'
 },
 lyingcurl:{
  image:'https://cdn.myikas.com/images/22897694-2345-464e-bcac-27ac8c0e06b2/52d93590-6f78-4ecb-8e59-ad501f64be34/3840/1fw182-2.webp',
  page:'https://panattaturkiye.com/leg-curling',
  source:'Panatta · Curl tumbado'
 },
 hack:{
  image:'https://italy-gym.ru/components/com_jshopping/files/img_products/full_701_936a0afe1b149c23ad6d1da4c5f1d5e1.jpg',
  page:'https://www.panattasport.com/es/freeweight-one/hack-squat/',
  source:'Panatta · Hack squat'
 },
 hipmachine:{
  image:'https://cdn.shopify.com/s/files/1/0922/5592/products/hip.jpg?v=1630326078',
  page:'https://strengthandfitness.ie/products/panatta-fit-evo-hip-thrust',
  source:'Panatta · Hip thrust'
 },
 abductor:{
  image:'https://www.fitnesswholesale.com.au/image/cache/cache/1-1000/131/main/4c9a-abductor-0-1-0-1-1-900x900.png',
  page:'https://www.fitnesswholesale.com.au/abductor-machine',
  source:'Panatta · Abductores'
 },
 calfseated:{
  image:'https://cdn.myikas.com/images/22897694-2345-464e-bcac-27ac8c0e06b2/e94baef4-0181-40b6-a6fb-d23e1dc37dd7/3840/1hp588-2.webp',
  page:'https://panattaturkiye.com/seated-calf',
  source:'Panatta · Gemelos sentado'
 }
};
fitGymPhotoMarkup=function(id,label){
 const ref=FIT_VERIFIED_FITNESS_PHOTOS[id];
 if(ref){
  return '<div style="width:105px;flex-shrink:0">'+
   '<a href="'+ref.page+'" rel="noopener noreferrer" target="_blank" aria-label="Foto de producto de '+esc(label)+'">'+
   '<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+ref.image+'" alt="Máquina '+esc(label)+' · modelo de referencia" style="width:104px;height:95px;object-fit:contain;background:#f4f6f7;border-radius:8px" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">'+
   '<span style="display:none;font-size:12px">Ver foto oficial</span></a>'+
   '<a href="'+ref.page+'" rel="noopener noreferrer" target="_blank" style="font-size:10px;display:block;margin-top:3px">Foto · '+esc(ref.source)+'</a></div>';
 }
 // Sin foto verificada: nunca mostrar una máquina equivocada.
 const query='https://www.google.com/search?tbm=isch&q='+encodeURIComponent('site:panattasport.com '+label+' gym machine');
 return '<div style="width:105px;flex-shrink:0"><div style="width:104px;height:95px;display:flex;align-items:center;justify-content:center;text-align:center;background:#f0f3f5;border-radius:8px;font-size:12px;color:#516471;padding:7px">Foto pendiente de verificar</div>'+
  '<a href="'+query+'" target="_blank" rel="noopener noreferrer" style="font-size:10px;display:block;margin-top:3px">Buscar en catálogo fitness</a></div>';
};
fitLoadGymPhotoGroup=function(){/* No extraer fotos automáticamente por nombre. */};


/* Vídeo de referencia para TODAS las máquinas. Es una búsqueda de YouTube,
   no un vídeo individual verificado. Nunca se muestra una imagen inventada. */
function fitGymYouTubeLink(id,label){
 const term=FIT_GYM_ENGLISH_TERMS[id]||label;
 return 'https://www.youtube.com/results?search_query='+
  encodeURIComponent(term+' machine proper technique exercise demonstration');
}
fitGymPhotoMarkup=function(id,label){
 const ref=FIT_VERIFIED_FITNESS_PHOTOS[id],video=fitGymYouTubeLink(id,label);
 const videoButton='<a href="'+video+'" target="_blank" rel="noopener noreferrer"'+
  ' aria-label="Buscar vídeo de '+esc(label)+' en YouTube"'+
  ' style="display:block;text-align:center;padding:8px 5px;background:#d52928;color:white;border-radius:8px;text-decoration:none;font-weight:650;font-size:12px;margin-top:6px">'+
  '▶ YouTube · vídeo real</a>';
 if(ref){
  return '<div style="width:118px;flex-shrink:0">'+
   '<a href="'+ref.page+'" rel="noopener noreferrer" target="_blank" aria-label="Foto de producto de '+esc(label)+'">'+
   '<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+ref.image+
   '" alt="Máquina '+esc(label)+' · modelo de referencia"'+
   ' style="width:116px;height:91px;object-fit:contain;background:#f4f6f7;border-radius:8px"'+
   ' onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">'+
   '<span style="display:none;font-size:11px">Imagen no disponible; consulta el vídeo.</span></a>'+
   '<a href="'+ref.page+'" rel="noopener noreferrer" target="_blank" style="font-size:10px;display:block;margin-top:3px">Foto · '+esc(ref.source)+'</a>'+
   videoButton+'</div>';
 }
 return '<div style="width:118px;flex-shrink:0">'+
  '<a href="'+video+'" target="_blank" rel="noopener noreferrer" aria-label="Buscar en YouTube '+esc(label)+'"'+
  ' style="width:116px;height:91px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#fce8e7;border:1px solid #e8bbb9;border-radius:8px;text-decoration:none">'+
  '<span style="font-size:30px;color:#bf1e1e;line-height:1">▶</span>'+
  '<span style="font-size:11px;color:#813333;margin-top:7px">Demostraciones reales</span></a>'+
  videoButton+'</div>';
};
