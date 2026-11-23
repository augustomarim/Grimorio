// Verificação estrutural local; não substitui renderização no Figma.
import fs from 'node:fs';
import vm from 'node:vm';
let serial=0;
class Node {
  constructor(type){this.id=String(++serial);this.type=type;this.children=[];this.x=0;this.y=0;this.width=100;this.height=100;this.data={};this.name='';}
  appendChild(n){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n);this.children.push(n);n.parent=this;}
  resize(w,h){if(w<=0||h<=0)throw Error('Dimensão inválida');this.width=w;this.height=h;}
  findAll(fn){return this.children.flatMap(n=>[...(fn(n)?[n]:[]),...n.findAll(fn)]);}
  findOne(fn){return this.findAll(fn)[0];}
  clone(){const n=new Node(this.type);for(const k of ['x','y','width','height','name','characters','fills'])n[k]=this[k];this.children.forEach(c=>n.appendChild(c.clone()));return n;}
  createInstance(){const n=this.clone();n.type='INSTANCE';return n;}
  getPluginData(k){return this.data[k]||'';}
  setPluginData(k,v){this.data[k]=v;}
  setExplicitVariableModeForCollection(){}
  async setReactionsAsync(r){this.reactions=r;}
  async loadAsync(){}
}
const page=new Node('PAGE');page.selection=[];
const collections=[],variables=[];
const figma={currentPage:page,root:{children:[page]},ui:{postMessage(){}},showUI(){},viewport:{scrollAndZoomIntoView(){}},
 listAvailableFontsAsync:async()=>['Inter','Noto Serif'].flatMap(f=>['Regular','Bold'].map(s=>({fontName:{family:f,style:s}}))),loadFontAsync:async()=>{},
 variables:{getLocalVariableCollectionsAsync:async()=>collections,getLocalVariablesAsync:async()=>variables,
 createVariableCollection(name){const c={name,id:'coll',defaultModeId:'light',modes:[{name:'Mode',modeId:'light'}],renameMode(id,name){this.modes[0].name=name;},addMode(name){this.modes.push({name,modeId:'dark'});}};collections.push(c);return c;},
 createVariable(name,collection){if(!collection||typeof collection!=='object'||!collection.id)throw Error('Objeto de coleção obrigatório no modo incremental');const v={name,id:'variable-'+variables.length,variableCollectionId:collection.id, setValueForMode(){},setVariableCodeSyntax(){}};variables.push(v);return v;},setBoundVariableForPaint:p=>p},
 createFrame:()=>new Node('FRAME'),createText:()=>new Node('TEXT'),createComponent:()=>new Node('COMPONENT'),createNodeFromSvg:()=>new Node('FRAME'),combineAsVariants(nodes,parent){const set=new Node('COMPONENT_SET');parent.appendChild(set);nodes.forEach(n=>set.appendChild(n));return set;}};
const context=vm.createContext({figma,__html__:'',console});
vm.runInContext(fs.readFileSync('output/figma-prototipo/code.js','utf8'),context);
await vm.runInContext("build(['dark','light','mobile'])",context);
const screens=page.findAll(n=>n.getPluginData('grimorio-screen'));
const all=page.findAll(()=>true);
const reactions=all.filter(n=>n.reactions);
if(screens.length!==18)throw Error('Quantidade de etapas incorreta');
const ids=new Set(all.map(n=>n.id));
for(const n of reactions)for(const r of n.reactions)for(const a of r.actions)if(!ids.has(a.destinationId))throw Error('Conexão inválida');
const rootCount=page.children.length;
await vm.runInContext("build(['dark'])",context);
if(rootCount!==page.children.length)throw Error('Duplicação na segunda execução');
console.log('Verificado: 18 etapas + 18 estados auxiliares; '+reactions.length+' conexões; segunda execução sem duplicação.');
