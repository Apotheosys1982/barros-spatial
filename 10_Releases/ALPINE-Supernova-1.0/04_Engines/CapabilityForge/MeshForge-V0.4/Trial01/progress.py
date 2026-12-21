from session import *
path=Path('Trial01/proof/'+sys.argv[1]+'.json')
r=call('get_model_task_progress',task_id=json.loads(path.read_text())['task_id'])['task']
print({k:r.get(k) for k in ('status','progress','estimated_remaining_seconds','algo_runtime_state','model_version')})
