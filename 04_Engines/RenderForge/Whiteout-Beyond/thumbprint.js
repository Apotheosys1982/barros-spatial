// Hand-drawn friction ridges. Broken loops, forks and short islands.
// Only a visual cue. All touch events still belong to the canvas.
export function prints(field){
 const ridges=[
 'M25 9 Q44 -3 64 9 M14 22 C32 2 61 1 78 23',
 'M8 35 C15 15 41 6 59 13 Q72 17 81 34',
 'M6 45 C15 22 34 14 49 15 M54 16 Q76 21 83 46',
 'M4 60 C8 45 20 19 45 19 C70 18 76 38 84 58',
 'M4 71 C14 55 13 27 42 23 C70 19 73 47 83 68',
 'M6 77 C15 62 17 49 22 40 M25 35 C33 25 56 20 66 40 C71 51 73 63 82 73',
 'M8 82 C21 64 19 31 44 31 C70 30 60 64 80 79',
 'M11 86 C26 67 20 40 41 35 Q53 33 59 46 M60 51 Q66 75 78 84',
 'M14 90 C29 70 23 42 42 39 C60 36 53 69 75 88',
 'M17 94 Q27 82 30 60 C34 35 50 40 51 54 C53 69 61 84 72 92',
 'M20 97 C27 88 32 76 34 60 Q35 48 42 47 C48 46 46 61 53 74 M55 79 Q60 90 69 96',
 'M24 99 C36 83 36 70 38 58 Q39 51 42 51 Q44 51 44 58 C45 68 52 88 65 99',
 'M42 56 C42 73 37 89 28 102 M42 68 Q47 89 61 102',
 'M32 104 Q40 94 42 81 Q47 93 57 104 M36 105 Q40 99 43 93 Q47 101 52 105',
 'M28 103 Q44 117 61 102 M39 105 Q44 97 49 105 M22 40 Q19 43 17 50 M66 40 Q68 43 70 44 M30 60 L28 65 M53 75 L53 76 M10 41 L9 43'
 ]
 const sides=['west','east'].map((id,i)=>{
  const n=document.createElementNS('http://www.w3.org/2000/svg','svg')
  n.classList.add('thumb',id);n.setAttribute('viewBox','0 0 88 114');n.setAttribute('aria-hidden','true')
  n.innerHTML='<g transform="rotate(-2 44 55)">'+ridges.map((d,j)=>'<path d="'+d+'" stroke-width="'+(j<2?1.6:j%3===0?2.36:2.12)+'" opacity="'+(j<3?.7:1)+'"/>').join('')+'</g>'
  field.append(n);return n
 })
 const ids=new Map()
 return (type,id,x)=>{
  if(type==='clear'){ids.clear();sides.forEach(o=>o.classList.remove('held'));return}
  if(type==='down'){const side=sides[+(x>=innerWidth/2)];ids.set(id,side);side.classList.add('held')}
  else{ids.get(id)?.classList.remove('held');ids.delete(id)}
 }
}
