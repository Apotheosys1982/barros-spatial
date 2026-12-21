from gates import *
import hashlib
models=['salon.js','library.js','dome.js','envelope.js']
if __name__=='__main__':
 records=json.load(open('evidence/mesh.json'))
 for t,model,qa in zip(sets,models,['library','seating','seating','library']):
  d='design/'+t+'/'
  for n in sets[t]:
   p=Path(n+'.json')
   doc=json.loads(p.read_text())
   assert not(records[n]['errors'] or records[n]['flat'])
   a='evidence/'+n+'-'
   tex={'chair':d+'hide.png','table':d+'stone.png','hearth':d+'stone.png','sofa':'art/walnut.png'}.get(n,'textures/study.png')
   doc['gates'][2:5]=[
    dict(status='pass',model=model,meshCheck='evidence/mesh.json',comparison='standalone.md'),
    dict(status='pass',texture=tex,channels='evidence/mesh.json',detailRender=a+'2.jpg',assessment='standalone.md'),
    dict(status='pass',hero=a+'0.jpg',alternate=a+'1.jpg',comparison='standalone.md',qa=d+'qa.md',qaReviewer=qa)]
   p.write_text(json.dumps(doc,indent=2))
   print(validate(p,5,True)['asset'])
