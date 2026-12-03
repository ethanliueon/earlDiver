const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('console', (m) => console.log('pg', m.text().slice(0, 200)));
  await p.route('http://m.local/**', (r) => { const f = path.join(__dirname, 'node_modules/@upscalerjs/esrgan-medium/models/x3', new URL(r.request().url()).pathname.slice(1)); r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('json') ? 'application/json' : 'application/octet-stream' }); });
  await p.route('http://m.local/', (r) => r.fulfill({ body: '<html></html>', contentType: 'text/html' })); await p.goto('http://m.local/');
  await p.addScriptTag({ path: path.join(__dirname, 'node_modules/@tensorflow/tfjs/dist/tf.min.js') });
  for (const f of fs.readdirSync('in')) { const t0 = Date.now(); const url = 'data:image/png;base64,' + fs.readFileSync('in/' + f).toString('base64');
    const out = await p.evaluate(async (url) => { const tf = window.tf; if (!window.M) { try { await tf.setBackend('webgl'); await tf.ready(); } catch (e) { await tf.setBackend('cpu'); } console.log('backend', tf.getBackend()); window.M = await tf.loadLayersModel('http://m.local/model.json'); }
      const im = new Image(); im.src = url; await im.decode(); const x = tf.browser.fromPixels(im).toFloat().expandDims(0); const y = window.M.predict(x); const o = y.squeeze().clipByValue(0, 255).toInt(); const c = document.createElement('canvas'); await tf.browser.toPixels(o, c); return c.toDataURL('image/png'); }, url);
    fs.writeFileSync('out/' + f, Buffer.from(out.split(',')[1], 'base64')); console.log(f, Date.now() - t0, 'ms'); }
  await b.close(); })();
