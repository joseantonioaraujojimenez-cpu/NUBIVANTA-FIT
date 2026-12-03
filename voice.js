'use strict';
// In-page commands only. No audio upload, no remote recognition fallback.
let voiceMic=null,voiceSession=0,voicePlan=null,voiceMeal='';
const voiceLang='es-ES';
const voiceHome=home;
home=function(){
 return voiceHome().replace('<button class="btn secondary" onclick="coach()">Asistente local</button>', '<button class="btn secondary" onclick="openFitVoice()">🎙 Hablar con el asistente</button>');
};
function fitVoiceStatus(s){const el=document.querySelector('#fitVoiceStatus');if(el)el.textContent=s}
function stopFitMic(){const r=voiceMic;voiceMic=null;if(r)try{r.abort()}catch{}}
function openFitVoice(){
 stopFitMic();voiceSession++;voicePlan=null;voiceMeal='';
 modal('Hablar con el asistente',`<p class="muted small">Pídele un entreno, una adaptación o los macros de una comida. La app interpreta instrucciones concretas, no es un chat de IA general.</p>
 <form id="fitVoiceForm" onsubmit="submitFitVoice(event)">
 <label>Dime qué necesitas<textarea name="message" rows="2" maxlength="850" placeholder="Hoy tengo 25 minutos y quiero entrenar piernas en casa…" enterkeyhint="send"></textarea></label>
 <div class="actions"><button type="button" class="btn secondary" onclick="startFitVoice()">🎙 Dictar</button><button class="btn">Enviar</button></div></form>
 <p class="info" id="fitVoiceStatus" aria-live="polite">En iPhone, toca Dictar y usa el micrófono del teclado si aparece.</p>
 <div class="actions"><button class="btn ghost tiny" onclick="fitVoiceExample('¿Qué entreno hoy?')">Entreno de hoy</button><button class="btn ghost tiny" onclick="fitVoiceExample('¿Cuáles son mis macros?')">Mis macros</button><button class="btn ghost tiny" onclick="closeModal();coach()">Ajustes manuales</button></div>
 <div id="fitVoiceReply" aria-live="polite"></div>`);
 const area=document.querySelector('#fitVoiceForm textarea');
 area.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.currentTarget.form.requestSubmit();}});
}
const closeBeforeVoice=closeModal;
closeModal=function(){
 if(document.querySelector('#fitVoiceForm')){voiceSession++;stopFitMic();try{window.speechSynthesis?.cancel()}catch{}}
 closeBeforeVoice();
};
async function startFitVoice(){
 const area=document.querySelector('#fitVoiceForm textarea');
 if(!area)return;
 // Keep focus synchronous for the iOS keyboard. Standard Safari speech may use servers.
 area.focus();
 if(voiceMic){stopFitMic();fitVoiceStatus('Dictado detenido. Puedes revisar el texto antes de enviar.');return;}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const fallback='Toca el micrófono del teclado y dicta. Después pulsa Enviar.';
 if(!Recognition||typeof Recognition.available!=='function'){fitVoiceStatus(fallback);return;}
 const token=voiceSession;
 try{
  const rec=new Recognition();
  if(!('processLocally' in rec)){fitVoiceStatus(fallback);return;}
  rec.processLocally=true;
  const avail=await Recognition.available({langs:[voiceLang],processLocally:true});
  if(token!==voiceSession||!area.isConnected)return;
  if(avail!=='available'||rec.processLocally!==true){fitVoiceStatus(fallback);return;}
  rec.lang=voiceLang;rec.continuous=false;rec.interimResults=false;
  rec.onresult=e=>{
   if(token!==voiceSession||!area.isConnected)return;
   const sentence=Array.from(e.results).filter(x=>x.isFinal).map(x=>x[0]?.transcript||'').join(' ').trim();
   if(sentence){area.value=sentence.slice(0,850);fitVoiceStatus('Texto listo. Puedes corregirlo y pulsar Enviar.');}
  };
  rec.onerror=()=>{if(token===voiceSession)fitVoiceStatus(fallback)};
  rec.onend=()=>{if(voiceMic===rec)voiceMic=null};
  voiceMic=rec;
  rec.start();fitVoiceStatus('Escuchando en el dispositivo…');
 }catch{stopFitMic();if(token===voiceSession)fitVoiceStatus(fallback)}
}
function fitVoiceSpeak(){
 const el=document.querySelector('#fitVoiceText'),synth=window.speechSynthesis;
 if(!el||!synth||typeof window.SpeechSynthesisUtterance!=='function'){fitVoiceStatus('La lectura en voz alta no está disponible en este navegador.');return;}
 const voices=synth.getVoices().filter(v=>v.localService===true&&/^es[-_]/i.test(v.lang));
 const voice=voices.find(v=>v.lang.replace('_','-').toLowerCase()===voiceLang.toLowerCase())||voices[0];
 if(!voice){fitVoiceStatus('No se ha encontrado una voz española local. La respuesta sigue disponible en pantalla.');return;}
 const line=new SpeechSynthesisUtterance(el.textContent.replaceAll('kcal','kilocalorías'));line.voice=voice;line.lang=voice.lang;line.rate=.99;
 synth.cancel();synth.speak(line);
}
function fitVoiceExample(e){const f=document.querySelector('#fitVoiceForm');if(!f)return;f.elements.message.value=e;f.requestSubmit();}
function fitVoiceShow(text,action=''){
 const e=document.querySelector('#fitVoiceReply');if(!e)return;
 e.innerHTML=`<article class="card"><b>Asistente</b><p id="fitVoiceText">${esc(text)}</p><div class="actions"><button class="btn ghost tiny" onclick="fitVoiceSpeak()">Escuchar</button>${action}</div></article>`;
}
function fitVoiceMacros(t){return `${fmt(t.kcal)} kcal, ${fmt(t.protein)} gramos de proteína, ${fmt(t.carbs)} de carbohidratos y ${fmt(t.fats)} de grasa`;}
const voicePlannedButton='<button class="btn tiny" onclick="fitVoiceOpenPlan()">Ver entreno</button>';
function submitFitVoice(e){
 e.preventDefault();stopFitMic();
 const input=e.target.elements.message,raw=input.value.trim(),s=Fit.normalize(raw),now=today();
 if(!s){fitVoiceStatus('Dicta o escribe una frase.');return;}
 const old=voicePlan;voicePlan=null;voiceMeal='';
 const q=Fit.intent(s),food=foodDay(now),t=targetFor(),planned=plDay(now);
 if(/\b(he comido|he cenado|he desayunado|he merendado|anota (?:que )?comi|registra (?:mi )?(?:comida|cena|desayuno|merienda))\b/.test(s)){
  voiceMeal=raw.replace(/^\s*(?:(?:hoy\s+)?he\s+(?:comido|cenado|desayunado|merendado)|anota\s+(?:que\s+)?com[ií]|registra\s+(?:mi\s+)?(?:comida|cena|desayuno|merienda))\s*[:,-]?\s*/i,'').trim().replace(/[.!?]+$/,'');
  const r=Fit.parseFood(voiceMeal);
  if(!r.rows.length||r.missing.length){fitVoiceShow('Dime los alimentos con cantidades, por ejemplo: 150 gramos de pollo, 200 gramos de arroz cocido y 10 gramos de aceite. No se ha guardado nada.');return;}
  fitVoiceShow('Estimación: '+fitVoiceMacros(r.totals)+'. Puedes revisar la comida antes de guardarla.','<button class="btn tiny" onclick="fitVoiceReviewMeal()">Revisar comida</button>');return;
 }
 if(/\b(cuantas|cuantos|cuales|dime|ver|mis)\b/.test(s)&&/\b(macros|calorias|proteina[s]?|kcal)\b/.test(s)){
  if(/\b(quedan?|me quedan|restan|faltan)\b/.test(s)&&t){
   fitVoiceShow('Te quedan '+fitVoiceMacros({kcal:Math.max(0,t.kcal-money(food)),protein:Math.max(0,t.protein-mac(food,'protein')),carbs:Math.max(0,t.carbs-mac(food,'carbs')),fats:Math.max(0,t.fats-mac(food,'fats'))})+' según tus registros de hoy.');return;
  }
  fitVoiceShow(t?'Tu objetivo diario estimado es '+fitVoiceMacros(t)+'.':'Todavía no hay un objetivo nutricional disponible para este perfil.',t?'':'<button class="btn tiny" onclick="closeModal();openProfile()">Ver perfil</button>');return;
 }
 if(/\b(que|cual)\s+(?:me\s+)?(?:toca|entreno|entrenamiento|sesion)\b/.test(s)&&!Object.keys(q).length){
  fitVoiceShow(planned?`Hoy tienes ${planned.title}${planned.minutes?' de '+planned.minutes+' minutos':''}.`:'No tienes entreno previsto para hoy. Dime cuánto tiempo tienes, dónde estarás y qué quieres trabajar.',planned?voicePlannedButton:'');return;
 }
 if(Object.keys(q).length&&p().fitSetup){
  const revision=q.feel==='molestias'||Fit.restricted(p());
  if(revision){fitVoiceShow('No te voy a proponer una sesión automática si hay dolor o limitaciones pendientes de revisar.');return;}
  const place=q.place||old?.place||planned?.place||p().location,feel=q.feel||old?.feel||'bien',base=q.type||old?.type||planned?.type||'cuerpo',rawMin=q.minutes||old?.rawMin||planned?.minutes||p().minutes||40;
  const min=feel==='cansado'?Math.min(25,rawMin):rawMin,type=feel==='cansado'?'recuperacion':base;
  const w=Fit.workout({...p(),location:place},type,min);
  voicePlan={pid:p().id,date:now,type,place,min,rawMin,feel};
  fitVoiceShow(`${w.title}, ${w.minutes} minutos. ${w.warm} ${w.exercises.length?'Después: '+w.exercises.map(x=>x.name).join(', ')+'.':w.main} ${w.cool} Aún no he cambiado tu agenda.`,'<button class="btn tiny" onclick="fitVoiceApply()">Aplicar a hoy</button>');return;
 }
 if(Object.keys(q).length&&!p().fitSetup){fitVoiceShow('Antes de preparar entrenos, necesito que guardes tu perfil.','<button class="btn tiny" onclick="closeModal();openProfile()">Completar perfil</button>');return;}
 fitVoiceShow('Puedo decirte qué entreno toca, ajustar la sesión por tiempo y lugar, consultar macros o preparar el registro de una comida. Prueba: «Tengo 25 minutos y quiero entrenar piernas en casa».');
}
function fitVoiceOpenPlan(){const w=plDay(today());if(!w)return;closeModal();openWorkout(w.id);}
function fitVoiceApply(){const x=voicePlan;if(!x||x.pid!==p().id)return;applySession(x.date,x.type,x.min,x.place);}
function fitVoiceReviewMeal(){
 if(!voiceMeal)return;
 const s=voiceMeal;closeModal();selectedDate=today();mealForm();document.querySelector('#fitMeal textarea').value=s;estimateMeal();
}
render();
