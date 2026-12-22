import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import opentype from 'opentype.js'
async function build(){
 const font=opentype.parse(await (await fetch('font.ttf')).arrayBuffer())
 const d=font.getPath('新年快樂！',0,0,.37).toPathData(5)
 const paths=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+d+'"/></svg>').paths
 const geo=new T.ExtrudeGeometry(paths.flatMap(p=>p.toShapes()),{depth:.08,bevelSize:.004,bevelThickness:.005,bevelSegments:3,curveSegments:5})
 geo.center()
 geo.rotateX(Math.PI)
 geo.computeBoundingBox()
 const root=new T.Scene(),spin=new T.Group()
 root.add(spin)
 spin.name='Greeting'
 spin.scale.setScalar(.16)
 for(const i of [0,1]){
 const g=new T.BufferGeometry()
 for(const key of ['position','normal','uv']){
 const a=geo.attributes[key]
 const data=geo.groups.filter(group=>group.materialIndex===i).map(({start,count})=>Array.from(a.array.slice(start*a.itemSize,(start+count)*a.itemSize))).flat()
 g.setAttribute(key,new T.Float32BufferAttribute(data,a.itemSize))
 }
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:i?0xb8200b:0xffbc27,metalness:.25}))
 mesh.position.y=-geo.boundingBox.min.y
 spin.add(mesh)
 }
 const times=Array.from({length:41},(_,i)=>i/4)
 const track=new T.QuaternionKeyframeTrack('Greeting.quaternion',times,times.flatMap(t=>[0,Math.sin(t*Math.PI/10),0,Math.cos(t*Math.PI/10)]))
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
