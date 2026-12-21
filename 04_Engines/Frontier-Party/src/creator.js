const schema={
 detail:['Surface detail',0,1.5,1],shine:['Finish gloss',.72,1.45,1],
 exposure:['Exposure',.72,1.3,1],water:['Water shimmer',0,1.6,1],
 grass:['Meadow variation',0,1.5,1],day:['Daylight · min',1,60,10],night:['Night · min',1,30,3]
};
const key='frontier.creator.1';
const defaults=Object.fromEntries(Object.entries(schema).map(([id,s])=>[id,s[3]]));
export const knobs=Object.fromEntries(Object.entries(defaults).map(([id,value])=>[id,{value}]));
function parse(text){
 const {version,settings}=JSON.parse(text);
 if(version!==1||!settings)throw Error('Choose a Frontier Ground v1 settings file.');
 for(const [id,[label,min,max]] of Object.entries(schema)){
   const v=settings[id];if(!Number.isFinite(v)||v<min||v>max)throw Error('Check '+label+' range.');
 }
 return Object.fromEntries(Object.keys(schema).map(k=>[k,settings[k]]));
}
function apply(values){for(const id in schema)knobs[id].value=values[id];}
try{if(localStorage.getItem(key))apply(parse(localStorage.getItem(key)));}catch{}
export function mountCreator(world,find){
 const panel=find('creator'),msg=find('creator-status'),inputs={};
 function serialize(){
   return JSON.stringify({version:1,settings:Object.fromEntries(Object.entries(knobs).map(([k,s])=>[k,s.value]))},null,2);
 }
 function sync(save=true){
   for(const [id,input] of Object.entries(inputs)){
     input.value=knobs[id].value;
     input.nextElementSibling.value=Number(input.value).toFixed(['day','night'].includes(id)?0:2);
   }
   if(save){
     try{localStorage.setItem(key,serialize());msg.textContent='Saved on this device';}
     catch{msg.textContent='Session only · Export to keep settings';}
     world.refreshLighting();
   }
 }
 for(const [id,[text,min,max]] of Object.entries(schema)){
   const label=document.createElement('label');label.textContent=text;
   const input=document.createElement('input');inputs[id]=input;
   Object.assign(input,{type:'range',min,max,step:['day','night'].includes(id)?1:.01,id:'create-'+id});
   input.oninput=()=>{knobs[id].value=input.valueAsNumber;sync();};
   label.append(input,document.createElement('output'));panel.querySelector('section').append(label);
 }
 find('create-reset').onclick=()=>{apply(defaults);sync();};
 find('create-export').onclick=()=>{
   const a=document.createElement('a');a.download='Frontier-Ground.json';
   a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
 const file=find('create-file');
 find('create-import').onclick=()=>file.click();
 file.onchange=async()=>{
   if(!file.files.length)return;
   try{if(file.files[0].size>16384)throw Error('File too large');apply(parse(await file.files[0].text()));sync();}
   catch(e){msg.textContent='Import failed · '+e.message;}
   file.value='';
 };
 sync(false);
}
