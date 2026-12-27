"""Synthetic structural controls, never evidence of creative acceptance."""
import sys,unittest,tempfile,json,struct,zlib
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import lab,photographic as gate

class TestQualification(unittest.TestCase):
 def setUp(self):
    tmp=tempfile.TemporaryDirectory()
    self.addCleanup(tmp.cleanup)
    self.root=Path(tmp.name)
    self.order=dict(id='VIS-fixture',revision='1.0.0',objective='Property rendering',assigned_engine='RenderForge',authorized_scope=['local'],verification_procedures=['BRS-VIS-002'],deliverables=[])
    self.counter=0
    shared={k:self.write()['sha256'] for k in ('engine','entry','controls','builder','delivery')}
    self.doc=dict(subject=self.order['id'],revision=self.order['revision'],unresolved=[],author='test',shared={k:{'path':v,'sha256':v} for k,v in shared.items()},projects=[])
    for name in ('Solace Arroyo','Residence 001','Other'):
        scene=self.write()
        build=self.write()
        record=dict(shared=shared,scene=scene['sha256'],build=build['sha256'],exercised=True,negativeControlRejected=True)
        item=dict(name=name,scene=scene,build=build,runtime=self.write(json.dumps(record).encode()),dimensions={k:self.write() for k in gate.DIMENSIONS},rounds=[])
        for n in range(1,4):
            camera=self.write()
            def frame():
                return dict(self.image(),camera=camera['sha256'],scene=scene['sha256'],build=build['sha256'])
            item['rounds'].append(dict(round=n,critic='fixture',defect='fixture',observation='fixture',correction='fixture',reference=self.image(),camera=camera,change=self.write(),before=frame(),after=frame(),physical=frame()))
        self.doc['projects'].append(item)
    self.packet=self.root/'09_Verification/receipts/VIS-fixture-1.0.0.visual.json'
    self.approval=self.root/'00_MissionControl/Approvals/VIS-fixture-1.0.0.visual.json'
    self.packet.parent.mkdir(parents=True)
    self.approval.parent.mkdir(parents=True)
 def write(self,b=None):
    self.counter+=1
    data=b or str(self.counter).encode()
    h=gate.sha256(data).hexdigest()
    (self.root/h).write_bytes(data)
    return dict(path=h,sha256=h)
 def image(self):
    def chunk(k,b):
        return struct.pack('>I',len(b))+k+b+struct.pack('>I',zlib.crc32(k+b))
    return self.write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',1,1,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(struct.pack('>I',self.counter)))+chunk(b'IEND',b''))
 def verify(self,approve=True):
    self.packet.write_text(json.dumps(self.doc))
    if approve:
        self.approval.write_text(json.dumps(dict(schema_version=1,kind='visual',issuer='BARROS Mission Control',subject=self.order['id'],revision='1.0.0',timestamp='2026-12-26T12:00:00Z',scope=['local'],channel_record='synthetic',manifest_sha256=lab.digest(self.packet))))
    with patch.object(lab,'ROOT',self.root):gate.verify(self.order,lab)
 def test_structure_and_stale_decision(self):
    self.verify()
    self.doc['author']='different'
    with self.assertRaises(ValueError):self.verify(False)
 def test_missing_approval(self):
    with self.assertRaises(ValueError):self.verify(False)
 def test_partial(self):
    self.doc['projects'][0]['rounds'].pop()
    with self.assertRaises(ValueError):self.verify()
 def test_ignored_player(self):
    self.doc['shared']['entry']=self.write()
    with self.assertRaises(ValueError):self.verify()
 def test_unresolved(self):
    self.doc['unresolved']=['floating item']
    with self.assertRaises(ValueError):self.verify()
 def test_same_input(self):
    self.doc['projects'][2]['scene']=self.doc['projects'][0]['scene']
    with self.assertRaises(ValueError):self.verify()
 def test_repeated_frame(self):
    r=self.doc['projects'][1]['rounds'][0]
    r['after']=r['before']
    with self.assertRaises(ValueError):self.verify()
 def test_intake(self):
    self.order['verification_procedures']=[]
    with self.assertRaises(ValueError):gate.validate_order(self.order)
