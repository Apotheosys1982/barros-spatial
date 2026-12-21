from session import *
import hashlib,urllib.parse,time,struct
os.umask(0o077)
store=Path('local/trial')
proof=Path('Trial01/proof')
def save(file,val):file.write_text(json.dumps(val,indent=2)+'\n')
def read(file):return json.loads(file.read_text())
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
def views():
    subprocess.run(['shasum','-a','256','-c','Trial01/proof/lock'],check=True)
    digests=Path('Trial01/proof/inputs.sha256').read_text()
    out={}
    for direction,label in [('front','Front'),('back','Rear'),('left','Left profile')]:
        path=Path('references/Supernova - Crops')/('Rider - '+label+'.png')
        assert hashlib.sha256(path.read_bytes()).hexdigest()+'  '+str(path.relative_to('references')) in digests
        cache=store/(direction+'.json')
        if not cache.exists():
            grant=call('create_image_upload_grant',content_type='image/png',size_bytes=path.stat().st_size)['upload_grant']
            h=grant.get('required_headers',{}) or {}
            if not any(x.lower()=='content-type' for x in h):h['Content-Type']='image/png'
            transfer(grant['upload_url'],h,path)
            save(cache,grant['object_key'])
        print(direction,'uploaded',path.stat().st_size)
        out[direction]=read(cache)
    return out
def result(stage):return read(store/(stage+'.json'))['task']
stage,action=sys.argv[1:3]
assert stage in ('master','p2','master-glb','p2-glb','p2-fbx')
export='-' in stage
fmt=stage.split('-')[-1]
src=stage.split('-')[0]
tool='export_model' if export else 'multiview_to_model' if stage=='master' else 'smart_low_poly_model'
key='mf04-supernova-32ef745c8bde2569-trial01-'+stage
track=store/(stage+'.json')
flag=store/(stage+'.intent')
def record(response):
    save(track,response)
    t=response['task']
    public={k:t[k] for k in ['task_id','task_type','status','model_version','model_ids','export_id','create_time','finish_time','error_code'] if k in t}
    print(public,list(t))
    save(proof/(stage+'.json'),public)
    return t
if action=='submit':
    if flag.exists() or track.exists():raise SystemExit('Intent already recorded. Use recover or poll.')
    if export:
        t=result(src)
        assert t['status']=='success' and len(t['model_ids'])==1
        params=dict(source_model_id=t['model_ids'][0],format=fmt)
        if fmt=='fbx':params.update(fbx_preset='blender',texture_packaging='embedded')
    elif stage=='master':
        params=dict(family='hd',model_version='v3.5-20261108',texture=True,pbr=True,geometry_quality='detailed',texture_quality='detailed',delight=True)
    else:
        assert Path('Trial01/inspection/master-review.md').is_file() and result('master')['status']=='success'
        params=dict(source_model_id=result('master')['model_ids'][0],model_version='P-v4.0-20261209',do_bake=True,quad=True,face_limit=20000,smart_uv=False)
    save(proof/(stage+'-request.json'),params)
    if stage=='master':params.update(views())
    flag.touch(exist_ok=False)
    record(call(tool,idempotency_key=key,**params))
elif action=='recover':
    assert flag.exists()
    record(call('get_model_task_by_idempotency_key',creation_tool='tripo_'+tool,idempotency_key=key))
elif action=='poll':
    t=result(stage)
    for i in range(9):
        if t['status'] in ['success','expire','fail','cancel']:break
        if i:time.sleep(10)
        t=record(call('get_model_task',task_id=t['task_id']))
    if t['status']=='success' and not export:
        r=call('get_model_asset',model_id=t['model_ids'][0])
        save(store/(stage+'-asset.json'),r)
        print({k:list(v) if isinstance(v,dict) else type(v).__name__ for k,v in r.items()})
elif action=='download' and export:
    t=result(stage)
    assert t['status']=='success'
    r=call('get_model_export',export_id=t['export_id'])
    obj=next(v for v in r.values() if isinstance(v,dict) and v.get('download_url'))
    glb=transfer(obj['download_url'])
    if fmt=='fbx':assert glb.startswith(b'Kaydara FBX Binary')
    else:assert struct.unpack('<4sII',glb[:12])==(b'glTF',2,len(glb))
    path=Path('Trial01/archive')/(src+'.'+fmt)
    with path.open('xb') as f:f.write(glb)
    print(path,len(glb),hashlib.sha256(glb).hexdigest())
