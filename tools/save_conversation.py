# (9.7.0, owner: "keep in mind our entire conversation in a doc so it stays after compression") Writes the conversation
# out of this session's transcript into the repository, so nothing is lost when the context is compressed:
#   docs/OWNER_MESSAGES.md            every owner message since the start, word for word, in order
#   docs/v9_record/CONVERSATION_V9.md the version 9 conversation: every owner message and every answer Claude gave him
# Harness notes are removed, e-mail addresses masked. Re-run after each stretch of conversation.
# Usage: python3 tools/save_conversation.py <transcript.jsonl>
import json, re, sys, os

P = sys.argv[1]
ev = []
for line in open(P):
    try: o = json.loads(line)
    except Exception: continue
    ts = o.get('timestamp', '')
    if o.get('type') == 'user' and not o.get('isMeta') and not o.get('isCompactSummary'):
        c = o.get('message', {}).get('content'); texts = []; imgs = 0; skip = False
        if isinstance(c, str): texts = [c]
        elif isinstance(c, list):
            for b in c:
                if isinstance(b, dict) and b.get('type') == 'text': texts.append(b['text'])
                if isinstance(b, dict) and b.get('type') == 'image': imgs += 1
                if isinstance(b, dict) and b.get('type') == 'tool_result': skip = True
        if skip: continue
        t = '\n'.join(texts)
        t = re.sub(r'<system-reminder>.*?</system-reminder>', '', t, flags=re.S)
        t = re.sub(r'<(local-command|command)-[a-z]+>.*?</\1-[a-z]+>', '', t, flags=re.S)
        t = re.sub(r'\[Image: source: [^\]]*\]', '', t)
        t = re.sub(r'The (\d+ )?attached image.*?(already visible to you, so do not read the files? just to view (it|them)\.)', '', t, flags=re.S)
        t = re.sub(r'[\w.+-]+@[\w-]+\.[\w.]+', '[email]', t).strip()
        if (not t and not imgs) or t.startswith('This session is being continued') or re.match(r'^(Stop hook|Caveat:)', t): continue
        ev.append(('owner', ts, t, imgs))
    elif o.get('type') == 'assistant':
        for b in o.get('message', {}).get('content', []) or []:
            if isinstance(b, dict) and b.get('type') == 'text' and len(b['text'].strip()) > 300:
                ev.append(('claude', ts, b['text'].strip(), 0))

owner = [e for e in ev if e[0] == 'owner']
L = ["# The owner's messages, word for word (the whole conversation, in order)", '',
     'Every message the owner wrote, kept so nothing he said is lost when the conversation is compressed (tools/save_conversation.py).',
     'Harness notes are removed; "[n pictures]" marks pictures he attached (many are in docs/v9_record). The decisions drawn',
     'from them are in docs/PLAN_V9_MASTER.md, docs/V9_RECORD.md, docs/STYLE_GUIDE.md and docs/HISTORY.md; where a later',
     'message contradicts an earlier one, the later one is his intention.', '']
day = None
for _, ts, t, i in owner:
    if ts[:10] != day: L += ['', '## ' + ts[:10], '']; day = ts[:10]
    L.append('**' + ts[11:16] + '**' + (f' [{i} picture{"s" if i > 1 else ""}]' if i else '') + '  ')
    L.append(t.replace('\n', '  \n') if t else '(pictures only)'); L.append('')
open('docs/OWNER_MESSAGES.md', 'w').write('\n'.join(L) + '\n')

start = next(i for i, e in enumerate(ev) if e[0] == 'owner' and re.search(r'soulless|vibe', e[2], re.I) and e[1] > '2026-11-25')
L = ['# The version 9 conversation (the owner and Claude, in order)', '',
     'From the "soul" conversation that began version 9 to now: every owner message and every answer Claude gave him (the',
     'working steps between are left out). The plan is docs/PLAN_V9_MASTER.md; the summary docs/V9_RECORD.md.', '']
for who, ts, t, i in ev[start:]:
    L.append(f"### {'Owner' if who == 'owner' else 'Claude'} · {ts[:16].replace('T', ' ')}" + (f' [{i} pictures]' if i else ''))
    L.append(''); L.append(t); L.append('')
open('docs/v9_record/CONVERSATION_V9.md', 'w').write('\n'.join(L) + '\n')
print(len(owner), 'owner messages;', len(ev) - start, 'version 9 entries')
