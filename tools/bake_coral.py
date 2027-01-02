# (10.20.0) Bakes the reef's corals, sponges and fans with the coral builder (tools/coral): three or four of each kind, no
# two alike, into assets/coral/<kind>_<n>.webp, with assets/coral/index.json (each picture's size). tools/bake_reef.cjs
# lays them on the reef's mounds in place of the old paintings of the same animals. Usage: python3 tools/bake_coral.py
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'coral'))
import kinds as K
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'coral'); os.makedirs(OUT, exist_ok=True)
KINDS = {
    'fan': [lambda: K.fan(3), lambda: K.fan(8, base=(0.56, 0.26, 0.30), tip=(0.94, 0.58, 0.54), polyp=(0.96, 0.80, 0.74), lobes=4), lambda: K.fan(14, base=(0.46, 0.12, 0.12), tip=(0.84, 0.20, 0.16), polyp=(0.96, 0.55, 0.45), lobes=2, dense=1.2),
            lambda: K.fan(21, base=(0.36, 0.26, 0.52), tip=(0.66, 0.54, 0.86), polyp=(0.85, 0.80, 0.92), lobes=3)],
    'staghorn': [lambda: K.staghorn(5), lambda: K.staghorn(12, base=(0.44, 0.40, 0.30), tip=(0.78, 0.80, 0.66), tipcol=(0.55, 0.62, 0.86)), lambda: K.staghorn(17, r0=11), lambda: K.staghorn(23, base=(0.46, 0.34, 0.36), tip=(0.80, 0.70, 0.74))],
    'pale': [lambda: K.staghorn(31, base=(0.62, 0.60, 0.56), tip=(0.93, 0.92, 0.88), r0=10), lambda: K.staghorn(37, base=(0.60, 0.58, 0.55), tip=(0.92, 0.90, 0.86), r0=9)],
    'table': [lambda: K.staghorn(9, table=True), lambda: K.staghorn(15, table=True, base=(0.42, 0.40, 0.34), tip=(0.74, 0.78, 0.70), tipcol=(0.56, 0.64, 0.84), w=400), lambda: K.staghorn(27, table=True, w=520)],
    'brain': [lambda: K.brain(2), lambda: K.brain(7, ridge=(0.68, 0.64, 0.40), valley=(0.24, 0.30, 0.22), w=340, h=230, cell=8), lambda: K.brain(11, ridge=(0.82, 0.58, 0.40), valley=(0.36, 0.24, 0.20), w=300, h=190, cell=7.5)],
    'boulder': [lambda: K.boulder(4), lambda: K.boulder(9, col=(0.78, 0.66, 0.34)), lambda: K.boulder(13, col=(0.56, 0.58, 0.46), w=420, h=230)],
    'softred': [lambda: K.softtree(6), lambda: K.softtree(19, head=(0.84, 0.20, 0.52), flesh=(0.92, 0.76, 0.80)), lambda: K.softtree(25, head=(0.92, 0.42, 0.14), flesh=(0.92, 0.78, 0.64), h=380)],
    'softtree': [lambda: K.softtree(7, flesh=(0.94, 0.70, 0.80), head=(0.80, 0.48, 0.84), open_=True), lambda: K.softtree(16, flesh=(0.84, 0.78, 0.70), head=(0.86, 0.80, 0.78), open_=True)],
    'barrel': [lambda: K.barrel(3), lambda: K.barrel(8, col=(0.52, 0.34, 0.40), w=260, h=280)],
    'tubes': [lambda: K.tubes(5), lambda: K.tubes(11, col=(0.54, 0.42, 0.78)), lambda: K.tubes(18, col=(0.84, 0.56, 0.24), h=280)],
    'wires': [lambda: K.wires(2), lambda: K.wires(9, n=30, h=460, w=320)],
    'anemone': [lambda: K.anemone(4), lambda: K.anemone(10, column=(0.42, 0.24, 0.40), arm=(0.74, 0.60, 0.70), tipc=(0.98, 0.84, 0.94))],
    'blades': [lambda: K.blades(6), lambda: K.blades(13, base=(0.56, 0.46, 0.14), tip=(0.96, 0.82, 0.30)), lambda: K.blades(20)],
    # (10.23.0) the kelp water's own life
    'oarweed': [lambda: K.oarweed(3), lambda: K.oarweed(11), lambda: K.oarweed(19, cur=-1)],
    'sugarkelp': [lambda: K.sugarkelp(4), lambda: K.sugarkelp(12), lambda: K.sugarkelp(23, cur=-1)],
    'eelgrass': [lambda: K.eelgrass(5), lambda: K.eelgrass(9), lambda: K.eelgrass(14), lambda: K.eelgrass(22)],
    'lettuce': [lambda: K.lettuce(2), lambda: K.lettuce(8)],
    'plumose': [lambda: K.plumose(6), lambda: K.plumose(13, col=(0.64, 0.50, 0.42)), lambda: K.plumose(21)],
    'greenanem': [lambda: K.anemone(7, column=(0.20, 0.34, 0.24), arm=(0.30, 0.66, 0.48), tipc=(0.74, 0.90, 0.76)), lambda: K.anemone(15, column=(0.24, 0.32, 0.22), arm=(0.36, 0.62, 0.40), tipc=(0.80, 0.90, 0.70))],
    'tubeanem': [lambda: K.tubeanem(3), lambda: K.tubeanem(10, arm=(0.86, 0.80, 0.70), inner=(0.50, 0.30, 0.22))],
    'featherboa': [lambda: K.featherboa(5), lambda: K.featherboa(12), lambda: K.featherboa(20, cur=-1)],
}
if __name__ == '__main__':
    idx = {}; only = sys.argv[1:]
    for k, fs in KINDS.items():
        idx[k] = []
        for i, f in enumerate(fs):
            p = os.path.join(OUT, f'{k}_{i}.webp')
            if not only or k in only: im = f(); im.save(p, quality=92, method=6)
            from PIL import Image
            im = Image.open(p); idx[k].append([im.width, im.height])
    json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w')); print('corals baked:', sum(len(v) for v in idx.values()))
