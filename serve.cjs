const fs=require('fs')
const handle = (req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 const type={'viewer.js':'text/javascript','newyear.glb':'model/gltf-binary','newyear.usdz':'model/vnd.usdz+zip','index.html':'text/html','app.js':'text/javascript','qr.png':'image/png','font.ttf':'font/ttf'}[name]
 if(typeof type!=='string')return res.writeHead(404).end()
 res.setHeader('Content-Type',type)
 fs.createReadStream('public/'+name).pipe(res)
}
if (require.main === module) {
 if (process.env.PORT) require('http').createServer(handle).listen(Number(process.env.PORT),'0.0.0.0')
 else require('https').createServer({key:fs.readFileSync('key.pem'),cert:fs.readFileSync('cert.pem')},handle).listen(8443)
}
module.exports=handle
