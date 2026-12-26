const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
const poster='https://image.tmdb.org/t/p/w300/dhSsanINXfStQ00kJzHm2jCmGSb.jpg'
const item={attr:k=>({'data-original':poster,title:'音乐缘计划2026',href:'/voddetail/150731.html'})[k],find:()=>({text:()=> '更新'})}
const track={attr:()=>'/vodplay/150731-1-1.html',text:()=> '第1集'}
const $=x=>typeof x==='string'?{each:f=>f(0,x.includes('playlist')?track:item)}:x
const c={argsify:JSON.parse,jsonify:JSON.stringify,createCheerio:()=>({load:()=>$}),$fetch:{get:async url=>({data:'<script>var player_data='+JSON.stringify({url:'https://example.org/test.m3u8'})+'</script>'})}}
vm.createContext(c);vm.runInContext(fs.readFileSync('family.js','utf8'),c)
;(async()=>{
const exec=async(f,v)=>JSON.parse(await c[f](JSON.stringify(v)))
assert.equal((await exec('getConfig',{})).tabs[0].name,'连续剧')
for(const f of ['getCards','search']){
 const p=(await exec(f,{id:3,text:'音乐'})).list[0]
 assert.equal(p.vod_pic,poster.replace('image.','images.'))
 const t=(await exec('getTracks',p.ext)).list[0].tracks[0]
 assert.equal((await exec('getPlayinfo',t.ext)).urls[0],'https://example.org/test.m3u8')
}
assert.equal(c.posterTV('https://static.dbokutv.com/one.jpg'),'https://static.dbokutv.com/one.jpg')
assert.equal(c.readBaseTV('dGVzdA=='),'test')
console.log('mock tests passed')})()
