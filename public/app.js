const viewer=document.querySelector('model-viewer')
const statusBox=document.querySelector('#status')
function show(text){
 statusBox.hidden=!text
 statusBox.querySelector('p').textContent=text
}
viewer.addEventListener('load',async()=>{
 await viewer.updateComplete
 show(viewer.canActivateAR?'':'目前僅供預覽，請用支援 AR 的手機瀏覽器開啟')
})
viewer.addEventListener('error',()=>show('模型載入失敗，請重新整理'))
viewer.addEventListener('ar-status',e=>{
 if(e.detail.status==='failed')show('無法啟動 AR，請檢查相機權限與裝置支援')
})
