const {chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:760}})
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text()))
try{
const img=require('pngjs').PNG.sync.read(require('fs').readFileSync('public/qr.png'))
const url=require('jsqr')(img.data,img.width,img.height).data
console.log(url)
await p.goto(url)
await p.waitForFunction(()=>document.querySelector('model-viewer').currentTime>0.1,null,{timeout:6000})
await p.screenshot({path:'/tmp/arnew.png'})
}finally{await b.close()}
})()
