// (9.28.1) pulls every English-looking string literal out of the game's js, by file and line
const fs=require('fs'),path=require('path');const dir='/home/user/earldiver/js';
const out={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){
  const src=fs.readFileSync(path.join(dir,f),'utf8');const lines=src.split('\n');
  lines.forEach((ln,i)=>{
    if(/^\s*(\/\/|\*)/.test(ln))return;
    const code=ln.replace(/\/\*.*?\*\//g,'').replace(/\s\/\/ .*$/,'');
    const re=/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;let m;
    while((m=re.exec(code))){const s=m[1]??m[2]??m[3];
      if(!/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(s))continue;
      if(/(px|rgba?\(|#[0-9a-f]{3}|font|\.png|\.webp|=>|var\(|\bclass=|<\/?(div|span|button|canvas)|serif|bold |italic |translate|solid )/i.test(s))continue;
      (out[f]=out[f]||[]).push([i+1,s]);}
  });
}
fs.writeFileSync(process.argv[2] || 'harvest.json',JSON.stringify(out,null,0));
for(const [f,a] of Object.entries(out).sort((a,b)=>b[1].length-a[1].length))console.log(a.length,f);
