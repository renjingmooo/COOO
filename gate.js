const gateForm=document.querySelector('#gate-form');
const gateMessage=document.querySelector('#gate-message');
const gateAnswer=document.querySelector('#gate-answer');
const albumConfig=window.PRIVATE_ALBUM_CONFIG;
const workerUrl=albumConfig?.workerUrl||'';
const albumReady=workerUrl.startsWith('https://')&&!workerUrl.includes('YOUR_');
gateForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!albumReady){gateMessage.textContent='The nest is not connected yet. Complete the Cloudflare setup in README.txt first.';return;}
  const submit=gateForm.querySelector('button[type="submit"]');
  submit.disabled=true;gateMessage.textContent='Checking the passphrase…';
  try{
    const response=await fetch(`${workerUrl.replace(/\/$/,'')}/api/unlock`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answer:gateAnswer.value})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      gateMessage.textContent=response.status===401?'That is not the right passphrase. Try again.':'The nest could not be opened. Check the Cloudflare Worker settings.';
      gateAnswer.focus();gateAnswer.select();return;
    }
    sessionStorage.setItem('privateAlbumAccess',JSON.stringify(data));
    window.location.href='nest.html';
  }catch{
    gateMessage.textContent='Could not connect to the nest. Please try again later.';
    gateAnswer.focus();gateAnswer.select();return;
  }finally{
    submit.disabled=false;
  }
});
