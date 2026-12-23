
/* Referencias de ejercicios: fuente libre y sin coste.
 * https://github.com/yuhonas/free-exercise-db (Unlicense).
 * Fotos de ejecución orientativas, nunca se hacen pasar por el modelo de máquina del usuario.
 */
const FIT_REFERENCE_BASE='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const FIT_REFERENCE_KEYS={
 benchbar:'Barbell Bench Press - Medium Grip',bench:'Dumbbell Bench Press',machine:'Machine Bench Press',
 push:'Incline Push-Up',inclinedb:'Incline Dumbbell Press',
 inclinemachine:'Leverage Incline Chest Press',
 pullup:'Pullups',weightedpullup:'Weighted Pull Ups',cable:'Seated Cable Rows',dbrow:'One-Arm Dumbbell Row',
 pulldown:'Wide-Grip Lat Pulldown',shpress:'Machine Shoulder (Military) Press',
 dbshoulder:'Dumbbell Shoulder Press',lateral:'Side Lateral Raise',dcurl:'Dumbbell Bicep Curl',
 bcurl:'Cable Hammer Curls - Rope Attachment',tpush:'Triceps Pushdown',tdumb:'Standing Dumbbell Triceps Extension',
 dead:'Dead Bug',plank:'Plank',press:'Leg Press',legpressplate:'Leg Press',
 quadext:'Leg Extensions',seatedcurl:'Seated Leg Curl',lyingcurl:'Lying Leg Curls',curl:'Seated Leg Curl',
 hack:'Hack Squat',squat:'Goblet Squat',chair:'Bodyweight Squat',
 hinge:'Romanian Deadlift',bhinge:'Romanian Deadlift',bridge:'Barbell Glute Bridge',
 gthrust:'Barbell Hip Thrust',hipmachine:'Barbell Hip Thrust',kickback:'Glute Kickback',
 calfseated:'Seated Calf Raise',calfstanding:'Standing Calf Raises',calf:'Standing Calf Raises',
 butterfly:'Butterfly',pecdeck:'Butterfly',crossover:'Cable Crossover',
 dip:'Dips - Chest Version',tricepsdip:'Dips - Triceps Version',straightarm:'Straight-Arm Pulldown',
 rowmachine:'Seated Cable Rows',abcrunch:'Ab Crunch Machine'
};
const FIT_REFERENCE_NAMES={
 'press de banca con barra':'Barbell Bench Press - Medium Grip',
 'press banca barra':'Barbell Bench Press - Medium Grip',
 'press de banca':'Barbell Bench Press - Medium Grip',
 'press con mancuernas':'Dumbbell Bench Press',
 'press inclinado con mancuernas':'Incline Dumbbell Press',
 'press inclinado con barra':'Barbell Incline Bench Press - Medium Grip',
 'press de pecho en maquina':'Machine Bench Press',
 'press de pecho horizontal':'Machine Bench Press',
 'press de pecho inclinado':'Leverage Incline Chest Press',
 'aperturas de pecho':'Butterfly',
 'aperturas en maquina':'Butterfly',
 'aperturas en polea':'Cable Crossover',
 'dominadas':'Pullups','dominadas libres':'Pullups','dominadas con lastre':'Weighted Pull Ups',
 'remo sentado en polea':'Seated Cable Rows',
 'remo con mancuerna a una mano':'One-Arm Dumbbell Row',
 'jalon al pecho':'Wide-Grip Lat Pulldown',
 'extension de cuadriceps':'Leg Extensions',
 'extension de piernas':'Leg Extensions',
 'prensa de piernas':'Leg Press',
 'curl femoral sentado':'Seated Leg Curl',
 'curl femoral en maquina':'Seated Leg Curl',
 'curl femoral tumbado':'Lying Leg Curls',
 'sentadilla hack':'Hack Squat',
 'sentadilla goblet':'Goblet Squat',
 'sentadilla con barra':'Barbell Squat',
 'sentadilla libre':'Barbell Squat',
 'peso muerto rumano':'Romanian Deadlift',
 'peso muerto rumano con barra':'Romanian Deadlift',
 'hip thrust':'Barbell Hip Thrust',
 'hip thrust con barra':'Barbell Hip Thrust',
 'puente de gluteos':'Barbell Glute Bridge',
 'elevaciones laterales con mancuernas':'Side Lateral Raise',
 'press de hombros en maquina':'Machine Shoulder (Military) Press',
 'press de hombros con mancuernas':'Dumbbell Shoulder Press',
 'curl de biceps con mancuernas':'Dumbbell Bicep Curl',
 'extension de triceps en polea':'Triceps Pushdown',
 'plancha frontal':'Plank',
 'dead bug':'Dead Bug',
 'gemelos sentado':'Seated Calf Raise',
 'gemelos de pie':'Standing Calf Raises'
};
function fitRefNormalize(str){
 return String(str||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
}
function fitReferenceExercise(e){
 if(typeof FIT_EXERCISE_IMAGE_LIBRARY==='undefined')return null;
 const names=FIT_EXERCISE_IMAGE_LIBRARY;
 const byName=new Map(names.map(row=>[fitRefNormalize(row[0]),row]));
 let term=FIT_REFERENCE_KEYS[e.key]||FIT_REFERENCE_NAMES[fitRefNormalize(e.name)];
 // An exact English exercise name provided by the user is also safe to match.
 if(!term)term=e.name;
 const row=byName.get(fitRefNormalize(term));
 if(!row)return null;
 return {image:FIT_REFERENCE_BASE+row[1].split('/').map(encodeURIComponent).join('/'),
  source:'Foto orientativa de ejercicio · free-exercise-db',
  page:'https://github.com/yuhonas/free-exercise-db',name:row[0]};
}
function fitReferenceImageSearch(e){
 return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent((e.name||'ejercicio gimnasio')+' ejercicio fitness técnica foto');
}
function fitExerciseDemoLink(e){
 // A real-person demo search is always accessible, even for custom exercises.
 const known=typeof fitGymYouTubeLink==='function';
 if(known&&e.key&&!String(e.key).startsWith('custom_'))return fitGymYouTubeLink(e.key,e.name);
 return 'https://www.youtube.com/results?search_query='+
 encodeURIComponent((e.name||'ejercicio')+' ejercicio tecnica correcta demostracion persona');
}
function fitExercisePhotoInfo(e){
 const key=typeof fitExercisePhotoKey==='function'?fitExercisePhotoKey(e):'key:'+e.key;
 const machine=typeof fitSelectedMachine==='function'?fitSelectedMachine(e):null;
 if(machine?.photo)return {image:machine.photo,label:'Tu máquina habitual',personal:true,machineId:machine.id};
 // For profiles migrating from the older single-photo storage.
 const legacy=p().fitExercisePhotos?.[key];
 if(legacy&&/^data:image\/(jpeg|png|webp);base64,/.test(legacy))
  return {image:legacy,label:'Tu foto anterior',personal:true};
 // A machine identified in a prior completed session remains the reference.
 const old=own(state.workouts).filter(w=>w.completed).sort((a,b)=>b.date.localeCompare(a.date))
  .flatMap(w=>(w.exercises||[]).filter(old=>e.key&&old.key===e.key||old.name===e.name))
  .find(x=>x.fitMachineId);
 if(old){
  const list=p().fitExerciseMachines?.[key]||[];
  const previous=list.find(m=>m.id===old.fitMachineId);
  if(previous?.photo)return {image:previous.photo,label:'Máquina utilizada anteriormente',personal:true,machineId:previous.id};
 }
 // Prefer a precisely curated machine picture when available.
 const verified=typeof FIT_VERIFIED_FITNESS_PHOTOS==='undefined'?null:FIT_VERIFIED_FITNESS_PHOTOS[e.key];
 if(verified?.image)return {image:verified.image,label:'Foto de referencia de máquina · '+verified.source,page:verified.page,personal:false};
 const ref=fitReferenceExercise(e);
 return ref?{image:ref.image,label:ref.source,page:ref.page,personal:false}:null;
}
