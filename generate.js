import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import opentype from 'opentype.js'
async function build(){
 const font=opentype.parse(await (await fetch('font.ttf')).arrayBuffer())
 const root=new T.Scene(),spin=new T.Group()
 root.add(spin)
 spin.name='Greeting'
 spin.scale.setScalar(.22)
 const gold=new T.MeshStandardMaterial({color:0xffcf62,metalness:.38,roughness:.32})
 const bronze=new T.MeshStandardMaterial({color:0xb7540d,metalness:.42,roughness:.36})
 function plaque(size,z,depth,material){
   const r=.072,h=size/2,a=h-r
   const shape=new T.Shape()
   shape.moveTo(-a,-h)
   shape.lineTo(a,-h);shape.quadraticCurveTo(h,-h,h,-a)
   shape.lineTo(h,a);shape.quadraticCurveTo(h,h,a,h)
   shape.lineTo(-a,h);shape.quadraticCurveTo(-h,h,-h,a)
   shape.lineTo(-h,-a);shape.quadraticCurveTo(-h,-h,-a,-h)
   const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelSize:.006,bevelThickness:.006,bevelSegments:3}),material)
   mesh.position.set(0,.506,z)
   spin.add(mesh)
 }
 const lacquer=new T.MeshStandardMaterial({color:0xb60913,roughness:.34})
 plaque(1,-.058,.082,lacquer)
 plaque(.953,.024,.008,gold)
 plaque(.927,.032,.008,lacquer)
 for(const [index,char] of [...'新年快樂'].entries()){
 // SVG font outlines use a downward Y axis. Keep each glyph’s counters local.
 if(!font.charToGlyphIndex(char)) throw new Error("Missing glyph: "+char)
 const d=font.getPath(char,0,0,.38).toPathData(6)
 const path=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+d+'"/></svg>').paths[0]
 const geo=new T.ExtrudeGeometry(path.toShapes(true),{depth:.028,bevelEnabled:false,curveSegments:5})
 geo.center()
 geo.rotateX(Math.PI)
 for(const i of [0,1]){
 const g=new T.BufferGeometry()
 for(const key of ['position','normal','uv']){
 const a=geo.attributes[key]
 const data=geo.groups.filter(group=>group.materialIndex===i).map(({start,count})=>Array.from(a.array.slice(start*a.itemSize,(start+count)*a.itemSize))).flat()
 if(!data.length) throw new Error("Missing glyph geometry: "+char)
 g.setAttribute(key,new T.Float32BufferAttribute(data,a.itemSize))
 }
 const mesh=new T.Mesh(g,i?bronze:gold)
 mesh.position.set(index%2 ? .205 : -.205,index<2 ? .712 : .300,.061)
 spin.add(mesh)
 }
 }
 const times=Array.from({length:41},(_,i)=>i/4)
 const track=new T.QuaternionKeyframeTrack('Greeting.quaternion',times,times.flatMap(t=>[0,Math.sin(.10*Math.sin(t*Math.PI/5)),0,Math.cos(.10*Math.sin(t*Math.PI/5))]))
 const options={animations:[new T.AnimationClip('Turn',10,[track])],binary:true}
 root.updateMatrixWorld()
 for(const [name,exporter] of [['glb',new GLTFExporter()],['usdz',new USDZExporter()]]){
 const data=new Uint8Array(await exporter.parseAsync(root,options))
 await save(name,await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([data]))}))
 }
}
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {USDZExporter} from 'three/addons/exporters/USDZExporter.js'
window.build=build
