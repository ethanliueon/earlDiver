// (9.29.0, owner) builds docs/ORIGINS_DIALOGUE_V2.docx from js/story_script.js: the revised Origins, every line, every
// reply with its own answer, the visits and the new interception scenes, for the owner to read and annotate in red.
// node tools/story/script_v2_docx.cjs <out.docx>
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ShadingType, BorderStyle, LevelFormat, Footer, PageNumber, AlignmentType } = require('docx');
const outP = process.argv[2] || 'docs/ORIGINS_DIALOGUE_V2.docx';

(async () => {
  const V = await import('../../js/story_script.js'), S1 = await import('../../js/story.js');
  const FONT = 'Georgia', INK = '222222', MUTE = '6B6B6B', RED = 'A3242B', NEWF = 'F1E8D6', RULE = 'BFB6A3', REPLY = '4A5A6A';
  const out = [];
  const tr = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 21, color: o.color || INK, bold: o.bold, italics: o.italics });
  const para = (children, o = {}) => out.push(new Paragraph({ indent: o.indent ? { left: o.indent } : undefined, spacing: { before: o.before || 0, after: o.after ?? 60 }, keepNext: o.keepNext, shading: o.shade ? { type: ShadingType.CLEAR, color: 'auto', fill: o.shade } : undefined, children }));
  const P = (t, o = {}) => para([tr(t, o)], o);
  const H1 = (t, brk) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !!brk, children: [new TextRun({ text: t })] }));
  const H2 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] }));
  const BUL = (children) => out.push(new Paragraph({ numbering: { reference: 'dots', level: 0 }, spacing: { after: 40 }, children }));
  const NAME = Object.fromEntries(Object.values(S1.PEOPLE).map((p) => [p.k, p.name || 'You']));
  Object.assign(NAME, { h: 'Sid (Hunter)', t: 'Ansel (Academy)', x: 'The Old One', y: 'You', w: 'Nell (Listener)', z: 'The Drowned Order', u: 'Station diver', v: 'Station diver (2)' });
  const PERSON = { margaret: 'Margaret', ossie: 'Ossie', kade: 'Victor Kade', finn: 'Finn', june: 'June', pryce: 'Pryce', dave: 'Dave', crab: 'the crab', listener: 'the old Listener' };

  // one beat, at an indent; a reply point lists each reply with its own answer under it
  function beat(b, ind, shade) {
    const o = { indent: ind, shade };
    if (typeof b === 'string') return para([tr('Written: ', { italics: true, color: MUTE }), tr(b, { italics: true })], o);
    const k = b[0];
    if (k === 'y' || k === 'y!') {
      para([tr(k === 'y!' ? 'You choose (remembered):' : 'You choose:', { bold: true, color: REPLY, size: 19 })], { ...o, keepNext: true, after: 30 });
      for (const r of b.slice(1)) {
        const text = Array.isArray(r) ? r[0] : r, red = k === 'y!' && r[3] === 'red', ans = k === 'y!' ? r[4] || [] : Array.isArray(r) ? r.slice(1) : [];
        para([tr('“' + text + '”', { color: red ? RED : REPLY, bold: true, size: 20 }), ...(ans.length ? [] : [tr('   (the talk goes on)', { italics: true, color: MUTE, size: 17 })])], { indent: ind + 300, shade, after: 20, keepNext: !!ans.length });
        for (const a of ans) beat(a, ind + 600, shade);
      }
      return;
    }
    if (k === 'y?') return para([tr('You choose: ', { bold: true, color: REPLY, size: 19 }), tr(`“${b[1]}”  or  “${b[2]}”`, { color: REPLY }), tr('   (the second leaves; the talk plays again next visit)', { italics: true, color: MUTE, size: 17 })], o);
    if (k === 'A') {
      if (b[1] === 'shop') return para([tr('(her shop opens)', { italics: true, color: MUTE })], o);
      if (b[1] === 'pay') { para([tr('(if he has the money, it is paid and the step is handed in; if not:)', { italics: true, color: MUTE })], o); for (const a of b[2] || []) beat(a, ind + 300, shade); return; }
    }
    if (k === 'N') return para([tr(b[1], { italics: true, color: MUTE })], o);
    if (k === 'T') return para([tr('You, thinking: ', { bold: true, color: MUTE }), tr(b[1], { italics: true, color: MUTE })], o);
    if (k === 'G') return para([tr('The Old One (in hieroglyphs; you understand): ', { bold: true }), tr(b[1])], o);
    if (k === 'E') return para([tr('(the view pulls back: a small sub slips away from behind her hut)', { italics: true, color: MUTE })], o);
    const f = b[2] || '', threat = f.includes('r'), tags = [threat && 'threat', f.includes('b') && 'second face'].filter(Boolean);
    para([tr(`${NAME[k] || k}${tags.length ? ' (' + tags.join(', ') + ')' : ''}: `, { bold: true, color: threat ? RED : INK }), tr(b[1], { color: threat ? RED : INK })], o);
  }
  const label = (t, shade) => P(t, { italics: true, color: MUTE, size: 19, before: 90, after: 40, keepNext: true, shade });
  const VARS = [['', {}], ['if he followed Ossie down', { followed: 1 }], ['if the feed went to Dave', { feedTo: 'dave' }], ['if he took the Listeners’ detour (I1)', { i1: 'tent' }],
    ['if he rang the Order’s bell (I3)', { i3: 'wreck' }], ['if he helped Ansel (I4)', { i4: 'night' }], ['if he followed the Order to the door (I5)', { i5: 'door' }], ['if he died fetching it twice', { stepDeaths: 2 }],
    ['if he bought the old way', { wayHow: 'pay' }], ['if he lost the fight at the mouth', { fightLost: 'mouth' }], ['if he sold the word', { sold: true }], ['if he told her “Kade sent me”', { sold: true, askHow: 'kade' }],
    ['if he lied to her', { sold: true, askHow: 'lie' }], ['if Margaret was taken', { margaretGone: true }]];
  const variants = (v) => { if (typeof v !== 'function') return v ? [['', v]] : []; const seen = new Set(), L = []; for (const [lab, st] of VARS) { let bs; try { bs = v({ taken: {}, deepest: 1234, ...st }); } catch (e) { continue; } const key = JSON.stringify(bs); if (!bs || !bs.length || seen.has(key)) continue; seen.add(key); L.push([lab, bs]); } return L; };

  const SCENE_AT = { o_ohno: ['ossieDrop', 'ossieDive'], o_feed: ['intercept', 'interceptNo'], o_gun: ['fightPush', 'ridgeWon', 'ridgeLost'], o_together: ['i3Offer', 'i3Wreck', 'finnDown', 'finnMarker'],
    o_favour: ['i1Offer', 'i1Tent'], o_ruins: ['note'], o_crate2: ['i4Offer', 'i4Night'], o_defend: ['haulWon', 'haulLost'], o_blocked: ['blockadeRing', 'blockadeSeen', 'blockadeSlip', 'chaseCaught', 'chaseClear'], o_meet: ['beach', 'beachAfter'], o_push: ['templeEnter'], o_marker: [], o_bigone: ['fightPush', 'mouthWon', 'mouthLost'],
    o_ambush: ['ambush', 'ambushNo'], o_oldone: ['caveOne'], o_buoy: ['stoneSay', 'surface', 'surfacePaid'], o_cage: ['cage', 'cageAlone', 'betrayed'], o_after: ['crabEnd'] };
  const SCENE_WHEN = { beach: 'before anything: waking on the beach (new in 10.0.0)', beachAfter: 'once the net is on', blockadeRing: 'the view on Kade’s ring, before he is seen (new)', blockadeSeen: 'Kade has turned', blockadeSlip: 'the slip, and “Get him.”', chaseCaught: 'if they catch him', chaseClear: 'if he gets clear', templeEnter: 'the first time in the temple’s hall', ossieDrop: 'when the log goes over', ossieDive: 'Ossie’s dive', intercept: 'Dave stops him with the crate (I2, built)', interceptNo: 'if he says no to Dave', fightPush: 'in a squid fight, the push',
    ridgeWon: 'the ridge, if he lasts', ridgeLost: 'the ridge, if he goes down', finnDown: 'the dive with Finn', finnMarker: 'at the marker', note: 'Dave’s note on the Academy’s door', haulWon: 'the Haul, if he lasts', haulLost: 'the Haul, if he goes down',
    mouthWon: 'the mouth, if he lasts', mouthLost: 'the mouth, if he goes down', ambush: 'the ambush', ambushNo: 'if he refuses Ellis', caveOne: 'in the Old One’s cave', stoneSay: 'taking the stone', surface: 'the fleet', surfacePaid: 'the fleet, if he sold the word',
    cage: 'the cage, with Margaret', cageAlone: 'alone in the cage', betrayed: 'if he sold the word and lied', crabEnd: 'the crab, after the story',
    i1Offer: 'NEW, I1: Nell of the Listeners stops him on the beach, on the way back from June’s door', i1Tent: 'NEW, I1: the tent at dark (the detour)',
    i3Offer: 'NEW, I3: the Drowned Order, on the way down to meet Finn', i3Wreck: 'NEW, I3: the old wreck and its bell (the detour)',
    i4Offer: 'NEW, I4: Ansel, on the way out of the Academy with the crate', i4Night: 'NEW, I4: the night at the Academy (the detour)',
    i5Offer: 'NEW, I5: the Drowned Order again, on the way back up to Margaret', i5Door: 'NEW, I5: the door (the detour)' };
  const ACTS = { o_meet: 'Act 1. The reef: Margaret', o_log: 'Act 2. Ossie', o_finn: 'Act 3. The Station', o_feed: 'Act 4. Two sides', o_crate2: 'Act 5. The Academy falls',
    o_blocked: 'Act 6. The way down', o_bigone: 'Act 7. The trench and the word', o_cage: 'The ending' };

  // ------------------------------------------------------------ the front
  out.push(new Paragraph({ spacing: { before: 1500, after: 120 }, children: [tr('Origins', { size: 64, bold: true })] }));
  out.push(new Paragraph({ spacing: { after: 300 }, children: [tr('The dialogue, revised', { size: 34, color: MUTE })] }));
  P('Hatchetfish: Deep Sea Survival. Every line of the story written again to your notes on the first two steps, for you to read and mark in red the same way. 15 December 2026.', { color: MUTE, after: 140 });
  P('What changed', { bold: true, size: 24, after: 60 });
  for (const t of ['People talk: thoughts joined as speech joins them, with few full stops, each line hooked onto the one before.',
    'Every reply point has two replies or more, each an attitude, and each reply gets its own answer before the talk goes on (in the game now too, so this is how it plays).',
    'Reasons are said out loud; filler is cut (“you’re in my light” is gone).',
    'Margaret is a charming con: warm and encouraging, so the $100,000,000 lands as a betrayal. Your lines for her first two steps are in, word for word.',
    'The warmth and jokes drain away as the story goes bad: chatty in Act 1, polite menace at the Station, short lines after Finn, almost nothing at the cage.',
    'Coming back before a step is done is a talk of its own: Margaret offers her shop or the payment (“Nice try. Come back when you ACTUALLY have $1,000.”), the others give a hint.',
    'The four new interceptions (I1, I3, I4, I5) are written in, shaded, where they happen. They still need the second mark on the chart built before they play.',
    'Nothing else about the story changed: every step, place, payment and ending is as built.']) BUL([tr(t)]);
  P('How to read it', { bold: true, size: 24, before: 120, after: 60 });
  BUL([tr('A name in bold is who speaks. Grey italics is narration. ', {}), tr('“Blue”', { color: REPLY, bold: true }), tr(' is a reply you can tap, with its answer under it.')]);
  BUL([tr('Red', { color: RED, bold: true }), tr(' is a threat, or a reply that cannot be taken back. Shaded is new and not built yet. [name] is the diver’s own name.')]);
  BUL([tr('Play it: put '), tr('?story2', { bold: true }), tr(' at the end of the game’s link, so it ends …/index.html?story2. Without it the game plays the old lines. Start a new diver: the story begins at the first talk with Margaret.')]);

  // ------------------------------------------------------------ the story
  H1('The story', true);
  let n = 0;
  for (const s of V.STORY) {
    if (ACTS[s.id]) H2(ACTS[s.id]);
    n++;
    const title = typeof s.text === 'function' ? s.text({}) : s.text, help = typeof s.help === 'function' ? s.help({}) : s.help, back = typeof s.back === 'function' ? s.back({}) : s.back;
    out.push(new Paragraph({ spacing: { before: 220, after: 30 }, keepNext: true, children: [tr(`${n}. ${title}`, { bold: true, size: 23 })] }));
    const meta = [help && `Log: ${help}`, s.giver && `From ${PERSON[s.giver] || s.giver}.`, back && `Back to ${PERSON[back] || back}.`].filter(Boolean).join('  ');
    if (meta) P(meta, { italics: true, color: MUTE, size: 18, keepNext: true });
    for (const [lab, bs] of variants(s.intro)) { label('When it is taken' + (lab ? ', ' + lab : '') + ':'); bs.forEach((b) => beat(b, 300)); }
    for (const [lab, bs] of variants(s.visit)) { label('If he comes back before it is done' + (lab ? ', ' + lab : '') + ':'); bs.forEach((b) => beat(b, 300)); }
    for (const sc of SCENE_AT[s.id] || []) { if (!V.SCENES[sc]) continue; const isNew = /^i\d|^beach|^blockade|^chase|^templeEnter/.test(sc); label('Scene: ' + SCENE_WHEN[sc], isNew ? NEWF : undefined); V.SCENES[sc].forEach((b) => beat(b, 300, isNew ? NEWF : undefined)); }
    for (const [lab, bs] of variants(s.outro)) { label('When it is brought back' + (lab ? ', ' + lab : '') + ':'); bs.forEach((b) => beat(b, 300)); }
  }
  H2('A visit with nothing new');
  P('One line, the next each time.', { color: MUTE });
  for (const [who, L] of Object.entries(V.IDLE)) for (const x of L) beat([(S1.PEOPLE[who] || {}).k || who, x], 300);

  const doc = new Document({
    styles: { default: { document: { run: { font: FONT, size: 21 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 36, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true, color: '3A3A3A' }, paragraph: { spacing: { before: 360, after: 120 }, keepNext: true, outlineLevel: 1 } }] },
    numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [tr('Origins, the dialogue revised   ', { size: 16, color: MUTE }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTE })] })] }) },
      children: out }],
  });
  fs.writeFileSync(outP, await Packer.toBuffer(doc)); console.log('written', outP, out.length, 'paragraphs');
})();
