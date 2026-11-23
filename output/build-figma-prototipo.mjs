import fs from 'node:fs';
const path='output/figma-prototipo/code.js';
let code=fs.readFileSync(path,'utf8').split('// EMBEDDED_ASSETS')[0];
code=code.replace("createVariable(k,coll.id,'COLOR')","createVariable(k,coll,'COLOR')");
code=code.replace('makeLibrary(root);let yy=1200;',`const showcase=makeLibrary(root);for(const [key,svg] of Object.entries(EMBEDDED_ICONS)){if(iconSources[key])continue;const source=figma.createNodeFromSvg(svg);const master=figma.createComponent();showcase.appendChild(master);master.name='Ícone / '+key;master.resize(32,32);master.x=32+Object.keys(iconSources).length*56;master.y=900;master.fills=[];master.appendChild(source);source.resize(32,32);source.x=0;source.y=0;iconSources[key]=master;}let yy=1200;`);
const sprite=fs.readFileSync('frontend/game-icons.svg','utf8');
const assets={};
for(const [key,id] of Object.entries({wizard:'wizard',species:'species',divination:'school-sheikah-eye'})){
  const match=[...sprite.matchAll(/<symbol id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)].find(m=>m[1]===id);
  if(match)assets[key]='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'+match[2].replaceAll('currentColor','#f0ae91')+'</svg>';
}
assets.logo=fs.readFileSync('frontend/grimorio-dado.svg','utf8');
fs.writeFileSync(path,code+'// EMBEDDED_ASSETS\nconst EMBEDDED_ICONS = '+JSON.stringify(assets)+';\n');
fs.copyFileSync('frontend/game-icons-credits.txt','output/figma-prototipo/game-icons-credits.txt');
console.log('Ícones incorporados:',Object.keys(assets).join(', '));
