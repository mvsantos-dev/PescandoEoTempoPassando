// Monta o mar com muitas sementes e procura valores quebrados (NaN), que deixariam a tela preta.
// node testes/sementes.js [quantas] [primeira]
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../';
const ctx=vm.createContext({console,Math,Float32Array,Uint16Array,performance});
const rng=fs.readFileSync(D+'arte.js','utf8').match(/^const rng=(.*?);$/m)[1];
vm.runInContext('const rng='+rng+';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+fs.readFileSync(D+'oceano.js','utf8')+';globalThis.Ocean=Ocean',ctx);
const n=+process.argv[2]||300,de=+process.argv[3]||1;let ruins=0;const oc=new ctx.Ocean(128);
for(let s=0;s<n;s++){oc.build(Math.imul(de+s,2654435761)>>>0,14,60);for(const c of oc.c)if(c.G.some(x=>!isFinite(x))){ruins++;break}}
console.log(n+' sementes, '+ruins+' com valor quebrado');process.exitCode=ruins?1:0;
