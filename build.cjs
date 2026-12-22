const fs=require('fs')
;(async()=>{
const b=await require('playwright-core').chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
p.on('console',m=>console.log(m.text()))
await p.route('http://localhost/**',route=>route.fulfill(route.request().url().endsWith('ttf')?{path:'public/font.ttf'}:{body:'<html></html>',contentType:'text/html'}))
await p.goto('http://localhost/')
await p.exposeFunction('save',(ext,data)=>fs.writeFileSync('public/newyear.'+ext,Buffer.from(data,'base64')))
await p.addScriptTag({content:require('esbuild').buildSync({entryPoints:['generate.js'],bundle:true,write:false}).outputFiles[0].text})
await p.evaluate(()=>window.build())
fs.copyFileSync('node_modules/@google/model-viewer/dist/model-viewer.min.js','public/viewer.js')
}finally{await b.close()}
})()
