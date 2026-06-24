let currentVideos=[]

async function search(){
    const q=document.getElementById("query").value.trim()
    const count=document.getElementById("count").value
    if(!q){
        return 
    }
    
    const btn=document.getElementById("Searchbtn")
    btn.disabled=true
    btn.textContent="Searching..."
    setStatus("Searching...")
    document.getElementById("results").innerHTML=""
    document.getElementById("download").style.display="none"

    try{
        const res=await fetch(`/api/search?q=${encodeURIComponent(q)}&count=${count}`) 
        const data=await res.json()
        currentVideos=data.videos || []
        if (currentVideos.length===0){
            setStatus("No videos found.")
            return 
    }
    setStatus(`Found ${currentVideos.length} video(s).`)
    document.getElementById("download").style.display="block"
    renderVideos()
}catch(err){
    setStatus("error:"+err.message)
}finally{
    btn.disabled=false
    btn.textContent="Search"
}
}
function renderVideos(){
    const grid=document.getElementById("results")
    grid.innerHTML=currentVideos.map((v,i)=>`
                   <div class="card" id="card-${i}">
                   <img src="${v.thumbnail|| ''}"
                        alt="${v.title||'video'}" 
                        onerror="this.style.background='#333'"/>
                   <div class="card-body">
                        <h3>${v.title||'No title'}</h3>
                        <p class="source">${v.source||''}
                            .${v.duration||''}</p>
                        <button id="btn-${i}"
                        onclick="downloadone(${i})">Download</button>
                   </div>
                </div>
    `).join("" )
}
const Searchbtn=document.getElementById("Searchbtn")
Searchbtn.addEventListener("click",search)

async function downloadone(index){
    const video=currentVideos[index]
    const btn=document.getElementById(`btn-${index}`)
    btn.disabled=true
    btn.textContent="Downloading..."

    try{
        const res=await fetch('/api/downloads',{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({url:video.link,
            title:video.title})
    })
        const data=await res.json()
        if(data.success){
            btn.textContent="Downloaded"
            btn.classList.add("done")
        }else{
            btn.textContent="Error"
            btn.classList.add("error") 
        }
    }catch(err){
        btn.textContent="Error"
        btn.classList.add("error")
    }
}
async function downloadAll(){
    setStatus("Downloading all videos...")
    for(let i=0;i<currentVideos.length;i++){
        const btn=document.getElementById(`btn-${i}`)
        if(btn.classList.contains("done")){
            continue
        }
        await downloadone(i)
        setStatus(`Downloaded ${i+1} of ${currentVideos.length}`)
    }setStatus("All downloads completed!")
}
const downloadAllbtn=document.getElementById("DwnldBtn")
downloadAllbtn.addEventListener("click",downloadAll)

function setStatus(msg){
    document.getElementById("status").textContent=msg 
}