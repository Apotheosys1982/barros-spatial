"""Read the actual transport formats and preserve native polygon loops in OBJ."""
import array
from collections import Counter, namedtuple
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import struct
from zipfile import ZipFile
import zlib

ENGINE = Path(__file__).resolve().parents[1]
LIBRARY = ENGINE.parents[1] / '07_AssetLibrary/Mishellxy'
Node = namedtuple('Node', 'name props children')

def fbx_nodes(data):
    if not data.startswith(b'Kaydara FBX Binary  '):
        raise ValueError('Binary FBX header required')
    version, = struct.unpack_from('<I', data, 23)
    header = struct.Struct('<QQQB' if version >= 7500 else '<IIIB')
    scalars = {'Y':'h','C':'?','I':'i','F':'f','D':'d','L':'q'}
    arrays = {'f':'f','d':'d','l':'q','i':'i','b':'B','c':'B'}

    def nodes(offset, end):
        result = []
        while offset + header.size <= end:
            stop, count, prop_bytes, name_size = header.unpack_from(data, offset)
            if not stop:
                break
            offset += header.size
            name = data[offset:offset+name_size].decode()
            offset += name_size
            prop_end = offset + prop_bytes
            properties = []
            for _ in range(count):
                kind = chr(data[offset])
                offset += 1
                if kind in scalars:
                    fmt = '<' + scalars[kind]
                    value, = struct.unpack_from(fmt,data,offset)
                    offset += struct.calcsize(fmt)
                elif kind in arrays:
                    length, compressed, size = struct.unpack_from('<III',data,offset)
                    offset += 12
                    raw = data[offset:offset+size]
                    offset += size
                    value = array.array(arrays[kind])
                    value.frombytes(zlib.decompress(raw) if compressed else raw)
                    assert len(value) == length
                elif kind in 'SR':
                    size, = struct.unpack_from('<I',data,offset)
                    offset += 4
                    value = data[offset:offset+size]
                    offset += size
                    if kind == 'S':
                        value = value.decode('utf8','replace').split('\0')[0]
                else:
                    raise ValueError(f'Unknown FBX property {kind}')
                properties.append(value)
            assert offset == prop_end and stop <= end
            result.append(Node(name,properties,nodes(offset,stop)))
            offset = stop
        return result
    return version, nodes(27,len(data))

def child(node,name,default=None):
    return next((item.props[0] for item in node.children if item.name==name),default)

def faces(indices):
    face = []
    for index in indices:
        face.append(-index-1 if index<0 else index)
        if index<0:
            yield face
            face = []
    assert not face

def topology(geometry):
    vertices = child(geometry,'Vertices')
    loops=list(faces(child(geometry,'PolygonVertexIndex')))
    count=len(vertices)//3
    parent=list(range(count))

    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i

    edges=Counter()
    used=set()
    for face in loops:
        for a,b in zip(face,face[1:]+face[:1]):
            assert 0<=a<count and 0<=b<count
            used.add(a)
            if a!=b:
                edges[tuple(sorted((a,b)))]+=1
                parent[root(a)]=root(b)
    islands=Counter(root(i) for i in used)
    return {'native_vertex_islands':len(islands),'largest_island_vertices':max(islands.values(),default=0),
            'boundary_edges':sum(n==1 for n in edges.values()),
            'nonmanifold_edges':sum(n>2 for n in edges.values()),
            'unused_control_points':count-len(used),
            'bounds':[[fn(vertices[axis::3]) for axis in range(3)] for fn in [min,max]]}

def fbx_inventory(data):
    version,nodes=fbx_nodes(data)
    objects=next(n.children for n in nodes if n.name=='Objects')
    geometries=[n for n in objects if n.name=='Geometry' and n.props[2]=='Mesh']
    transforms=[{str(p.props[0]):p.props[4:] for p in n.children[0].children
                 if p.name=='P' and str(p.props[0]).startswith(('Lcl','Geometric'))}
                for n in objects if n.name=='Model' and n.children]
    return dict(version=version,objects=dict(Counter(n.name for n in objects)),
      faces=dict(Counter(len(f) for g in geometries for f in faces(child(g,'PolygonVertexIndex')))),
      transforms=[t for t in transforms if t],
      topology=[topology(g) for g in geometries],
      uv_layers=sum(n.name=='LayerElementUV' for g in geometries for n in g.children),
      control_points=sum(len(child(g,'Vertices'))//3 for g in geometries)),geometries

def quad_obj(out, geometry, texture):
    vertices=child(geometry,'Vertices')
    loops=list(faces(child(geometry,'PolygonVertexIndex')))
    layer=next(n for n in geometry.children if n.name=='LayerElementUV')
    assert child(layer,'MappingInformationType')=='ByPolygonVertex'
    uvs=child(layer,'UV')
    uvindex=child(layer,'UVIndex')
    assert child(layer,'ReferenceInformationType') in ('IndexToDirect','Direct')
    indices=iter(uvindex if uvindex is not None else range(len(uvs)//2))
    with out.open('w') as f:
        f.write('mtllib Mishellxy.mtl\no Mishellxy_Quad_Master\nusemtl BARROS_Original_Ink\n')
        for x,y,z in zip(vertices[::3],vertices[1::3],vertices[2::3]):
            f.write(f'v {x:.9g} {y:.9g} {z:.9g}\n')
        for u,v in zip(uvs[::2],uvs[1::2]):
            f.write(f'vt {u:.9g} {v:.9g}\n')
        for face in loops:
            f.write('f '+' '.join(f'{index+1}/{next(indices)+1}' for index in face)+'\n')
    out.with_name('Mishellxy.mtl').write_text(f'newmtl BARROS_Original_Ink\nKd 1 1 1\nmap_Kd {texture}\n')

def inspect():
    output=LIBRARY/'v0.1.0'
    manifest=json.loads((LIBRARY/'source-manifest.json').read_text())
    receipt={}
    for entry in manifest['originals']:
        p=LIBRARY/'originals'/entry['name']
        data=p.read_bytes()
        assert sha256(data).hexdigest()==entry['sha256']
        info={}
        if data[:4]==b'glTF':
            size,kind=struct.unpack_from('<I4s',data,12)
            assert kind==b'JSON'
            doc=json.loads(data[20:20+size])
            pr=[p for m in doc['meshes'] for p in m['primitives']]
            assert all(p.get('mode',4)==4 for p in pr)
            access=doc['accessors']
            info.update(meshes=len(doc['meshes']),nodes=len(doc['nodes']),
                triangles=sum(access[p.get('indices',p['attributes']['POSITION'])]['count']//3 for p in pr),
                skins=len(doc.get('skins',[])),animations=len(doc.get('animations',[])),
                materials=doc.get('materials',[]),images=doc.get('images',[]),
                extensions=doc.get('extensionsUsed',[]),
                uv_primitives=sum('TEXCOORD_0' in p['attributes'] for p in pr),
                authored_transform_nodes=sum(any(k in n for k in ('matrix','translation','rotation','scale')) for n in doc['nodes']),
                default_scene=doc.get('scene',0))
        else:
            with ZipFile(BytesIO(data)) as z:
                assert z.testzip() is None
                info['members']={n.filename:n.file_size for n in z.infolist()}
                if p.suffix=='.usdz':
                    member=next(n for n in z.namelist() if n.endswith('BaseColor.jpg'))
                    (output/'Original-Ink-4K.jpg').write_bytes(z.read(member))
                for name in z.namelist():
                    if name.endswith('.fbx'):
                        fbx,geometry=fbx_inventory(z.read(name)); info.update(fbx)
                        if p.name=='Mishellxy.fbx':
                            assert len(geometry)==1
                            for member in z.namelist():
                                if member.lower().endswith('.jpg'):
                                    label='Original-Ink.jpg' if '/tripo_image_' in member else Path(member).name
                                    (output/label).write_bytes(z.read(member))
                            quad_obj(output/'Mishellxy-quad.obj',geometry[0],'Original-Ink.jpg')
                    elif name.endswith('.usdc'):
                        info['crate_signature']=z.read(name)[:8].decode('ascii')
        receipt[p.name]=info
    path=ENGINE.parents[1]/'09_Verification/characterforge/source-inventory.json'
    path.write_text(json.dumps(receipt,indent=2)+'\n')
    print({k:{j:v for j,v in d.items() if j not in ('materials','members','images','transforms','topology')} for k,d in receipt.items()})

if __name__=='__main__':
    inspect()
