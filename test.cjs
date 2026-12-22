const {chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:760}})
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text()))
try{
const server=require('http').createServer(require('./serve.cjs'))
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try {
await p.goto('http://127.0.0.1:'+server.address().port)
await p.waitForFunction(()=>document.querySelector('model-viewer').currentTime>0.1,null,{timeout:30000})
await p.screenshot({path:'/tmp/arnew.png'})
} finally { server.close() }
}finally{await b.close()}
})()
