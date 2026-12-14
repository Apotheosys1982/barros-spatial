"""Version the multipart GLB hierarchy while preserving every primitive and byte of BIN data."""
import json
from pathlib import Path
import struct

LIBRARY=Path(__file__).resolve().parents[3]/'07_AssetLibrary/Mishellxy'
labels=['Hair','Raised leg','Upper torso','Hips','Extended arm','Bent arm',
        'Raised shoe','Lower leg','Face','Neck','Lower shoe']

def center(doc, node):
    primitive=doc['meshes'][node['mesh']]['primitives'][0]
    position=doc['accessors'][primitive['attributes']['POSITION']]
    return [(a+b)/2+t for a,b,t in zip(position['min'],position['max'],node.get('translation',[0,0,0]))]

def main():
    data=(LIBRARY/'originals/Mishellxy(1).glb').read_bytes()
    length,=struct.unpack_from('<I',data,12)
    doc=json.loads(data[20:20+length])
    original_scene=doc['scenes'][doc.get('scene',0)]
    direct=original_scene['nodes']
    parent=doc['nodes'][direct[0]]
    assert len(direct)==1 and set(parent)=={'name','children'}, parent
    original_parts=parent['children'][:]
    by_source={int(doc['nodes'][i]['name'].rsplit('_',1)[1]):i for i in original_parts}
    assert len(by_source)==185
    main_groups={number:[by_source[number]] for number in range(len(labels))}
    centers={number:center(doc,doc['nodes'][indices[0]]) for number,indices in main_groups.items()}
    for number,index in by_source.items():
        if number<len(labels):
            continue
        point=center(doc,doc['nodes'][index])
        closest=min(centers,key=lambda k:sum((a-b)**2 for a,b in zip(centers[k],point)))
        main_groups[closest].append(index)
    parent['name']='SF-CHAR-001 Assembly'
    parent['children']=[]
    for number,label in enumerate(labels):
        parent['children'].append(len(doc['nodes']))
        doc['nodes'].append({'name':label,'children':main_groups[number],
          'extras':{'characterforgeGroup':label,'assignment':'inspected primary and proximity-assigned fragments'}})
    doc['asset']['extras']={'id':'SF-CHAR-001','revision':'0.1.0','role':'segment inspection and placement'}
    payload=json.dumps(doc,separators=(',',':')).encode()
    payload+=b' '*((-len(payload))%4)
    tail=data[20+length:]
    out=struct.pack('<4sII I4s',b'glTF',2,20+len(payload)+len(tail),len(payload),b'JSON')+payload+tail
    (LIBRARY/'v0.1.0/Mishellxy-assembly.glb').write_bytes(out)
    print({label:len(main_groups[i]) for i,label in enumerate(labels)})

if __name__=='__main__':
    main()
