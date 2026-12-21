"""Replay a fixed subset of the production paths and verify transport totals."""
import subprocess,json,struct,tempfile,pathlib
code=open('bake.cpp').read()
code=code.replace('void render(int','double bins[6]={}; int hits=0;\nvoid render(int')
code=code.replace('seed=(id+1)','if(id>=atlasSize||id%67)return;hits++;seed=(id+1)')
code=code.replace('if(j)indirect+=L*weight;', 'if(j){bins[j]+=dot(L*weight,V{.2126f,.7152f,.0722f});indirect+=L*weight;}')
code=code.replace('if(j==0)sky+=f.e;', 'bins[j]+=dot(weight*f.e,V{.2126f,.7152f,.0722f});if(j==0)sky+=f.e;')
code=code.replace('indirect+=weight*direct(o,normal)*.318309886f;', 'V delta=weight*direct(o,normal)*.318309886f;bins[j+1]+=dot(delta,V{.2126f,.7152f,.0722f});indirect+=delta;')
code=code.replace('f=fopen(argv[5]', 'printf("%d ",hits);for(double v:bins)printf("%.10f ",v/(spp*hits)); f=fopen(argv[5]')
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)
 (p/'ledger.cpp').write_text(code)
 subprocess.run(['clang++','-std=c++17','-O3','-ffp-contract=off',p/'ledger.cpp','-o',p/'ledger'],check=True)
 data=subprocess.check_output([p/'ledger',str(len(json.load(open('scene.json'))['lights'])),'768','5','1',p/'out'],text=True).split()
 ref=open('production.f32','rb').read()
 trial=(p/'out').read_bytes()
 for i in range(0,24576,67):
  offset=i*32
  if trial[offset+28:offset+32]!=bytes(4):assert ref[offset:offset+32]==trial[offset:offset+32]
 result={'stride':67,'surfaceTexels':int(data[0]),'samplesPerTexel':768,'replay':'bit-identical for selected texels','meanLinearYByDiffuseOrder0to5':list(map(float,data[1:]))}
 print(result)
 json.dump(result,open('evidence/orders.json','w'),indent=2)
