from pathlib import Path as P
s=P('../Whiteout-Windup/run.mjs').read_text()
s=s[:s.index(' const q=await hold(1);await snap')]+P('.tmp/route').read_text()+s[s.index(' const measures='):]
s=s.replace("fps=pace?60:24","fps=pace?60:24").replace("if(phone)await p.tap", """if(process.argv.includes('--fast'))await p.evaluate(()=>{window.render=rf.view.render;rf.view.render=()=>{}})
 if(phone)await p.tap""").replace("let dist=0,fire=false","let dist=0,fire=!!a.iris").replace("if(a.bots[0]===0","if(s.stage<5&&(a.bots[0]===0").replace('a.bots[0]===5)controls','a.bots[0]===5))controls').replace("if(controls.has('KeyW'))","""if(a.use){send('down',7,120,255);send('move',7,120,130);send('up',7,120,130)}
 if(controls.has('KeyW'))""").replace("if(challenge||phone||pace)return;","if(challenge||phone||pace)return;await p.evaluate(()=>{if(window.render)window.render()});").replace("if(film||pace){","if(pace){").replace("if(film){","if(film&&n%2===0){").replace("String(fps),'-vcodec'","String(fps/2),'-vcodec'").replace("quality:91","quality:83").replace('film?1280','film?960').replace('film?720','film?540')
P('run.mjs').write_text(s)
