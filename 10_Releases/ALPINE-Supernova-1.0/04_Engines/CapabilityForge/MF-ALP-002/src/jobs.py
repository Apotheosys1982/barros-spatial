from session import *
import hashlib,urllib.parse,time,struct
os.umask(0o077)
store=Path('local/trial')
proof=Path('proof')
def save(file,val):file.write_text(json.dumps(val,indent=2)+'\n')
def read(file):return json.loads(Path(file).read_text())
def transfer(url,headers={},data=None):
    assert url.startswith('https://') and not any(c in url for c in '"\r\n\\')
    args=['curl','--disable','--silent','--fail','--show-error','--max-time','110','--config','-']
    config='url = "'+url+'"\n'
    for k,v in headers.items():
        assert not any(c in k+v for c in '"\r\n\\')
        config+='header = "'+k+': '+v+'"\n'
    if data:args+=['--upload-file',str(data)]
    r=subprocess.run(args+['-w','%{http_code}'],input=config.encode(),capture_output=True)
    if r.returncode or r.stdout[-3:-2]!=b'2':raise SystemExit('Transfer stopped HTTP '+str(r.stdout[-3:])+' curl '+str(r.returncode))
    return r.stdout[:-3]
catalog=read('local/catalog.json')
models=['body','jacket','pants','helmet','goggles','boot','binding','glove']
version='v3.5-20261108'
def upload(item):
    spec=read('manifest.json')['assets'][item]
    path=Path(spec['file'])
    assert spec['sha256']==hashlib.sha256(path.read_bytes()).hexdigest()
    file=store/(item+'-upload.json')
    if not file.exists():
        g=call('create_image_upload_grant',content_type='image/png',size_bytes=path.stat().st_size)['upload_grant']
        h=g.get('required_headers') or {}
        if not any(k.lower()=='content-type' for k in h):h['Content-Type']='image/png'
        transfer(g['upload_url'],h,path)
        save(file,g['object_key'])
    return read(file)
def execute(name,cmd):
    ex=name.endswith('-glb')
    src=name.split('-')[0]
    assert src in models
    tool='export_model' if ex else 'multiview_to_model' if name=='body' else 'image_to_model'
    key='MF-ALP-002-20261220-r01-'+name
    intent=proof/(name+'.intent')
    dest=proof/(name+'.json')
    def record(r):
        t=r['task']
        out={k:t[k] for k in ['task_id','task_type','status','model_version','model_ids','export_id','create_time','finish_time','error_code','update_time'] if k in t}
        save(dest,out)
        print(name,out.get('status'),out.get('model_version'),flush=True)
        if not ex:assert out['model_version']==version
        return out
    if cmd=='recover':
        assert intent.exists()
        return record(call('get_model_task_by_idempotency_key',creation_tool='tripo_'+tool,idempotency_key=key))
    if cmd=='start':
        assert not intent.exists() and not dest.exists()
        subprocess.run(['shasum','-a','256','-c','proof/lock'],check=True,stdout=subprocess.DEVNULL)
        if ex:
            t=read(proof/(src+'.json'))
            assert t['status']=='success' and t['model_version']==version
            kw=dict(source_model_id=t['model_ids'][0],format='glb')
        else:
            assert version in str(catalog['tripo_'+tool]['inputSchema']['properties']['model_version'])
            kw=dict(family='hd',model_version=version,texture=True,pbr=True,geometry_quality='detailed',texture_quality='detailed',delight=True)
        save(proof/(name+'-request.json'),kw)
        if not ex:
            if name=='body':kw.update({k:upload(k) for k in ('front','back','left','right')})
            else:kw['image_key']=upload(name)
        intent.touch(exist_ok=False)
        return record(call(tool,idempotency_key=key,**kw))
    t=read(dest)
    if cmd=='poll':
        if t['status'] not in ['success','fail','expire','cancel']:t=record(call('get_model_task',task_id=t['task_id']))
        return t
    if cmd=='progress':
        r=call('get_model_task_progress',task_id=t['task_id'])['task']
        print(name,r.get('progress'),r.get('status'))
    if cmd=='download':
        assert ex and t['status']=='success'
        r=call('get_model_export',export_id=t['export_id'])
        obj=next(v for v in r.values() if isinstance(v,dict) and v.get('download_url'))
        glb=transfer(obj['download_url'])
        assert struct.unpack('<4sII',glb[:12])==(b'glTF',2,len(glb))
        path=Path('archive')/(src+'.glb')
        with path.open('xb') as f:f.write(glb)
        print(path,len(glb))
if __name__=='__main__':
 for name in sys.argv[2:]:execute(name,sys.argv[1])
