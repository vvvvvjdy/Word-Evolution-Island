"""Build the local teaching corpus. No network or model downloads."""
import json, re
from collections import Counter
from pathlib import Path
import pandas as pd
DATA = Path(__file__).resolve().parents[1] / 'data'

def clean(df):
    df = df.dropna(subset=['sentence']).copy()
    df['sentence'] = df.sentence.str.split().str.join(' ')
    return (df[df.sentence != ''].assign(normalized=df.sentence.str.casefold())
            .drop_duplicates(['word','source_type','normalized']).drop(columns='normalized'))

def count(sentence, forms):
    tokens = re.findall(r"[a-z]+(?:['’][a-z]+)?",sentence.lower())
    near, hits = Counter(),0
    for i,t in enumerate(tokens):
        if t in forms:
            hits += 1
            near.update(tokens[max(0,i-3):i] + tokens[i+1:i+4])
    return hits, dict(near.most_common())

def build():
    cases = json.loads((DATA/'cases.json').read_text('utf8'))
    df = clean(pd.read_csv(DATA/'corpus.csv'))
    assert df.example_id.is_unique and not df.isnull().values.any()
    assert set(df.word)=={c['word'] for c in cases}
    result=[]
    for c in cases:
        word=c['word']
        rows=df[df.word==word].to_dict('records')
        assert all(sum(r['sense_id']==n for r in rows)>=2 for n in range(len(c['senses'])))
        for r in rows:
            assert 0<=r['sense_id']<len(c['senses']) and r['source_type']=='authentic'
            assert r['source_url'].startswith('https://en.wikipedia.org/w/index.php?oldid=') and r['license']=='CC BY-SA 4.0'
            assert r['clue'].lower() in r['sentence'].lower() and r['review_status']=='source_checked'
        assert len(c['tasks'])==len(c['baseline'])==len(c['keys'])==2
        assert len(c['reads'])==len(c['reads2'])==3 and len(c['demo'])==4
        for t in c['tasks']:
            assert len(t['scene'])==len(t['actions'])+1
            assert 0<=t['key']<len(t['actions'])==len(t['effects']) and t['sense']<len(c['senses'])
        for i,s in enumerate(c['baseline']+[t['say'] for t in c['tasks']]):
            rows.append(dict(example_id=word[0]+'T'+str(i),word=word,sentence=s,source_type='authored',source_title='4.0 教学脚本'))
        far=c['far']
        assert all(far[k].strip() for k in ['word','prompt','sentence','answer','example'])
        assert far['word'].lower() not in c['forms'] and count(far['sentence'], [far['word']])[0]
        assert far['sentence']!=c['transfer']
        for r in rows:
            assert far['sentence'].lower()!=r['sentence'].lower()
            assert c['transfer'].lower()!=r['sentence'].lower()
            r['hits'],r['neighbors']=count(r['sentence'],c['forms'])
            assert r['hits']>0
        result+=rows
    (DATA/'analysis.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf8')
    print(f'{len(df)} authentic + {len(result)-len(df)} teaching examples, {sum(r["hits"] for r in result)} hits')
if __name__=='__main__':
    build()
