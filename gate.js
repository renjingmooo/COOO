const gateForm=document.querySelector('#gate-form');
const gateMessage=document.querySelector('#gate-message');
const gateAnswer=document.querySelector('#gate-answer');
const albumConfig=window.PRIVATE_ALBUM_CONFIG;
const workerUrl=albumConfig?.workerUrl||'';
const albumReady=workerUrl.startsWith('https://')&&!workerUrl.includes('YOUR_');
gateForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!albumReady){gateMessage.textContent='小窝还没连接好，请先按 README.txt 完成 Cloudflare 设置。';return;}
  const submit=gateForm.querySelector('button[type="submit"]');
  submit.disabled=true;gateMessage.textContent='正在确认暗号…';
  try{
    const response=await fetch(`${workerUrl.replace(/\/$/,'')}/api/unlock`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answer:gateAnswer.value})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      gateMessage.textContent=response.status===401?'暗号不对，再试一次吧。':'暂时无法打开小窝，请检查 Cloudflare Worker 设置。';
      gateAnswer.focus();gateAnswer.select();return;
    }
    sessionStorage.setItem('privateAlbumAccess',JSON.stringify(data));
    window.location.href='nest.html';
  }catch{
    gateMessage.textContent='暂时无法连接小窝，请稍后再试。';
    gateAnswer.focus();gateAnswer.select();return;
  }finally{
    submit.disabled=false;
  }
});
