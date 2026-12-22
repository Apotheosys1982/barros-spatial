import json,jsonschema
from pathlib import Path
poses=json.loads(Path('Postures.json').read_text())['poses']
schema=json.loads(Path('docs/posture.schema.json').read_text())
validator=jsonschema.Draft202012Validator(schema)
for row in poses:validator.validate(row)
print('Verified',len(poses),'pose definitions')
