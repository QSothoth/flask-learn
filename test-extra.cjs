const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c={argsify:JSON.parse,jsonify:JSON.stringify,createCheerio:()=>({}),$fetch:{get:async url=>{
 if(url.includes('dbku')||url.includes('hongniu'))throw Error('unavailable')
 return {data:{list:[{vod_id:12,vod_name:'样例',vod_year:2026,vod_pic:'https://image.tmdb.org/t/p/test.jpg',vod_play_url:'第1集$https://example.org/a.m3u8?key=1#第2集$https://example.org/b.mp4$$$无效$badlink'},{vod_name:'排除',vod_id:13,type_name:'预告'}]}}
}}}
vm.createContext(c);vm.runInContext(fs.readFileSync('family.js','utf8'),c)
const run=async(f,a)=>JSON.parse(await c[f](JSON.stringify(a)))
;(async()=>{
 const {list}=await run('search',{text:'样例'})
 assert.equal(list.length,1)
 assert.equal(list[0].ext.sites.length,3)
 const tracks=await run('getTracks',list[0].ext)
 assert.equal(tracks.list.length,3)
 assert.equal(tracks.list[0].tracks.length,2)
 assert.equal((await run('getPlayinfo',tracks.list[0].tracks[0].ext)).urls[0],'https://example.org/a.m3u8?key=1')
 console.log('Fallback search, duplicate grouping, exclusions, episode selection and URL tests passed')
})()
