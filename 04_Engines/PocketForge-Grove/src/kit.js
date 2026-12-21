import atlas from '../direction/kit.png'
import style from './kit.css'
export {atlas}
export const names=['Starblade','Oak shield','Dawn bow','Berry sling','Satchel','Journal','Acorns','Letter','Berries','River glass','Wild rose','Jay feather','Pip','Lantern','Rose tonic','Star pin']
export const verbs=['Swipe','Guard','Shoot','Sling']
export const goods=[8,9,10,11,14,15]
const values={8:2,9:7,10:3,11:5,14:9,15:18}
const desc=['Sweep to trim a hedge. Use Chop for a downward cut.','Raise the leaf crest to catch the glow from a practice bell.','Call a star arrow. It seeks a nearby firefly.','Send a bouncing berry toward a nearby firefly.']
export const icon=i=>'<i class="glyph" aria-hidden="true" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>'
export function freshKit(){return {slot:0,coins:14,bag:{8:2},cut:{},marks:{},tasks:{},trades:0}}
export function install(root){
 const el=document.createElement('style');el.textContent=style.replace('var(--sheet)','url("'+atlas+'")');root.append(el)
}
export function trade(k,shop,mode,id){
 const b=k.bag,price=values[id],from=shop==='berry'?8:10,to=shop==='berry'?11:9
 if(mode==='buy'&&price&&k.coins>=price){k.coins-=price;b[id]=(b[id]||0)+1}
 else if(mode==='sell'&&price&&b[id]>0){k.coins+=Math.max(1,Math.floor(price*.55));b[id]--}
 else if(mode==='trade'&&b[from]>=2){b[from]-=2;b[to]=(b[to]||0)+1}
 else return false
 k.trades++;return true
}
export function book(root,k,close,save,shop=null,mode='buy',message=''){
 const veil=root.querySelector('.veil')
 const market=!!shop,west=shop==='berry',from=west?8:10,to=west?11:9
 const card=document.createElement('section');card.className='folio'
 const qty=i=>k.bag[i]||0
 const btn=(action,t,cl='',disabled=false)=>'<button class="'+cl+'" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
 const coin=n=>'<span class="wallet">'+icon(6)+n+'</span>'
 const title=market?(west?'Bramble Pantry':'Quill & Co.'):'Pip’s satchel'
 let body=''
 if(!market){
  body='<div class="gear">'+[0,1,2,3].map(i=>btn('slot'+i,icon(i)+'<span>'+names[i]+'</span><small>'+(i===k.slot?'Equipped':'Equip · '+(i+1))+'</small>',i===k.slot?'chosen':'')).join('')+'</div>'+
   '<div class="caption">'+desc[k.slot]+'</div><div class="divider">Keepsakes & supplies</div><div class="supplies">'+goods.map(i=>btn('item'+i,icon(i)+'<span>'+names[i]+'</span><b>×'+qty(i)+'</b>',qty(i)?'':'empty')).join('')+'</div>'
 }else{
  body='<div class="tabs">'+['buy','sell','trade'].map(t=>btn(t,t[0].toUpperCase()+t.slice(1),mode===t?'chosen':'')).join('')+'</div>'
  if(mode==='trade'){
   body='<div class="swap">'+icon(from)+'<b>2 '+names[from]+'</b> &nbsp; → &nbsp; '+icon(to)+'<b>1 '+names[to]+'</b>'+btn('tradeNow','Exchange','chosen',qty(from)<2)+'</div><p>In your bag • '+qty(from)+' '+names[from]+' and '+qty(to)+' '+names[to]+'</p>'
  }else{
   const list=mode==='sell'?goods:(west?[8,10,14]:[9,11,15])
   body+='<div class="stock">'+list.map(i=>{
    let cost=mode==='sell'?Math.max(1,Math.floor(values[i]*.55)):values[i]
    return btn('item'+i,icon(i)+'<span>'+names[i]+'<small>Owned '+qty(i)+'</small></span>'+coin(cost),'',mode==='sell'?!qty(i):cost>k.coins)
   }).join('')+'</div>'
  }
 }
 card.innerHTML='<header>'+icon(market?13:4)+'<h2>'+title+'</h2>'+coin(k.coins)+btn('close','×','close')+'</header><article>'+body+'</article><footer aria-live="polite">'+(message||(market?'Choose an item to '+mode+'.':'Select an item to inspect it.'))+'</footer>'
 card.querySelector('.close').setAttribute('aria-label','Close')
 card.onclick=e=>{
  const a=e.target.closest('button')?.dataset.act;if(!a)return
  const i=Number(a.slice(4))
  if(a==='close')return close()
  if(a.startsWith('slot')){k.slot=i;save();return close()}
  if(['buy','sell','trade'].includes(a))return book(root,k,close,save,shop,a)
  let note=''
  if(market){
   if(trade(k,shop,mode,i)){
    note=(mode==='buy'?'Bought ':mode==='sell'?'Sold ':'Received ')+names[mode==='trade'?to:i]+' · '+k.coins+' acorns left'
    save()
   }
  }else if(i===14&&qty(i)){k.bag[i]--;k.haste=45;note='Rose tonic • Faster steps for 45 seconds.';save()}
  else note=names[i]+' • '+({8:'Trade two at Bramble Pantry.',9:'Polished by the river. Sell for 3 acorns.',10:'Trade two at Quill & Co.',11:'A bright plume worth 2 acorns.',14:'Drink for speed. Sold at Bramble Pantry.',15:'Wear it for extra acorns when gathering.'})[i]
  book(root,k,close,save,shop,mode,note)
 }
 veil.hidden=false;veil.className='veil';veil.replaceChildren(card)
}
