console.log("Program started");
const express= require('express');
const path= require('path');
const fs= require('fs');
const { execFile }=require('child_process');
const { getJson } = require('serpapi');
const e = require('express');
require('dotenv').config()

const app=express()
const PORT=3000
const API_KEY=process.env.API_KEY
const DOWNLOADS_DIR=path.join(__dirname,"downloads")

if(!fs.existsSync(DOWNLOADS_DIR)){
    fs.mkdirSync(DOWNLOADS_DIR)
}

app.use(express.json())
app.use(express.static(path.join(__dirname,'public')))
app.use('/downloads',express.static(DOWNLOADS_DIR))
app.get("/api/search",(req,res)=>{
    const {q,count=5}=req.query
    if(!q){
        return res.status(400).json({error:"Missing parameter 'q' is required"})
    }
    getJson({
        engine:'google_short_videos',
        q,
        api_key: API_KEY,
    },(json)=>{
        //const videos=(json.short_videos||[]).slice(0,parseInt(count))
        //res.json({videos})
        console.log(JSON.stringify(json, null, 2));

        const videos = (json.short_video_results ||
                        json.short_videos ||[]) 
                        .slice(0, parseInt(count));

        res.json({ videos });
    })
})

app.post("/api/downloads",(req,res)=>{
    const{url,title}=req.body 
    if(!url){
        return res.status(400).json({error:"Url is required"})
    }
    const safeName=(title||"video").replace(/[^a-zA-Z0-9_-]/gi,'_').substring(0,60)
    const outputTemplate=path.join(DOWNLOADS_DIR,`${safeName}.%(ext)s`) 
    execFile("yt-dlp",[
        "-o",outputTemplate,
        "--no-playlist",
        "--merge-output-format","mp4",
        url
    ],{timeout:60000},(error,stdout,stderr)=>{
        if(error){
            console.error("yt-dlp error:",stderr)
            return res.status(500).json({error:"failed to download video",details:stderr})    
        }
        const files=fs.readdirSync(DOWNLOADS_DIR)
        const downloaded=files.find(f=>f.startsWith(safeName))
        if(downloaded){
            res.json({success:true,filename:downloaded,path:`downloads/${downloaded}`})
        }else{
            res.json({success:true,message:"Downloaded file not found"})
        }
    })
})
app.listen(PORT,()=>{
        console.log(`Server is running at https://localhost:${PORT}`)
});
