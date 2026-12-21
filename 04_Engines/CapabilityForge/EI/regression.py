import acquire as a
from unittest.mock import patch
from pathlib import Path
import tempfile,os
a.gate()
with tempfile.TemporaryDirectory() as d:
    with patch('acquire.digest',return_value='changed'):
        try: a.gate()
        except ValueError: print('Changed pin rejected')
        else: raise AssertionError('Drift accepted')
    home=Path.cwd()
    try:
        os.chdir(d)
        a.save('registry.json',{'Known':{'source':'https://github.com/org/a','npm':'test','version':'1'}})
        with patch('acquire.fetch',return_value={'version':'2'}):
            Path('evidence').mkdir()
            a.watch()
            assert a.read('evidence/watch.json')['Known']['decision']=='review drift'
        with patch('acquire.fetch',return_value={'items':[{'html_url':'https://github.com/org/'+x,'updated_at':'2026'} for x in 'abb']}):
            a.discover('test')
            assert list(a.read('inbox.json'))==['https://github.com/org/b']
        print('Duplicate and known sources excluded, drift queued')
    finally: os.chdir(home)
