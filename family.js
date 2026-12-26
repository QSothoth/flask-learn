// XPTV-compatible, for the Duboku public programme catalogue.
// Change only the image host for TMDB. No account or cloud drive required.
const originTV = 'https://www.dbku.tv'
const parserTV = createCheerio()
const channelsTV = ['电影','连续剧','综艺','动漫']
async function getConfig() {
    return jsonify({ title:'独播库', site:originTV, ver:20261226,
        tabs:[2,3,1,4].map(id=>({name:channelsTV[id-1],ext:{id}})) })
}
function posterTV(path) {
    let p = (path||'').trim()
    if (/^\/\//.test(p)) p = 'https:'+p
    if (/^\//.test(p)) return originTV+p
    return p.replace(/^https?:\/\/image\.tmdb\.org\//i, 'https://images.tmdb.org/')
}
async function pageTV(url) {
    if(!url.startsWith(originTV+'/')) throw Error('地址不属于当前站点')
    const res = await $fetch.get(url,{headers:{Referer:originTV+'/',Origin:originTV,'User-Agent':'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'}})
    return res.data
}
async function catalogueTV(path) {
    const $ = parserTV.load(await pageTV(originTV+path))
    const entries = new Map()
    $('a.myui-vodlist__thumb, .myui-vodlist__box > a').each((i,el)=>{
        const a=$(el), href=a.attr('href')||''
        if(!href.startsWith('/voddetail/') || entries.has(href)) return
        entries.set(href,{vod_id:href,vod_name:a.attr('title')||'',
            vod_pic:posterTV(a.attr('data-original')||a.attr('data-src')||a.find('img').attr('src')),
            vod_remarks:a.find('.text-right').text().trim(),ext:{url:originTV+href}})
    })
    return jsonify({list:Array.from(entries.values())})
}
async function getCards(ext) {
    const a=argsify(ext), id=Number(a.id)||2, page=Number(a.page)||1
    if(page===1) return catalogueTV('/vodtype/'+id+'.html')
    return catalogueTV('/vodshow/'+id+'--------'+page+'---.html')
}
async function searchDuboku(ext) {
    const a=argsify(ext)
    if(Number(a.page)>1) return jsonify({list:[]})
    return catalogueTV('/vodsearch/-------------.html?wd='+encodeURIComponent(a.text)+'&submit=')
}
async function tracksDuboku(ext) {
    const $=parserTV.load(await pageTV(argsify(ext).url))
    const tracks=[]
    $('#playlist1 a').each((i,el)=>{
        const link=$(el).attr('href')||''
        if(link.startsWith('/vodplay/')) tracks.push({name:$(el).text().trim(),pan:'',ext:{url:originTV+link}})
    })
    return jsonify({list:tracks.length?[{title:'选集',tracks}]:[]})
}
function readBaseTV(t) {
    const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
    let count=0,buffer=0,result=''
    for(const c of t) {
        if(c==='=') break
        const v=chars.indexOf(c)
        if(v<0) continue
        buffer=(buffer<<6)|v
        count+=6
        if(count>=8){count-=8; result+=String.fromCharCode((buffer>>>count)&255)}
    }
    return result
}
async function playDuboku(ext) {
    const html=await pageTV(argsify(ext).url)
    const info=html.match(/var\s+player_\w+\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/i)
    if(!info) throw Error('未找到节目播放地址')
    const data=JSON.parse(info[1])
    let url=data.url||''
    switch(Number(data.encrypt)){
        case 1: url=decodeURIComponent(url); break
        case 2: url=decodeURIComponent(readBaseTV(url)); break
        case 3: url=readBaseTV(url.slice(8)).slice(8,-8); break
    }
    if(!/^https?:\/\//i.test(url)) throw Error('此节目暂不支持直接播放')
    return jsonify({urls:[url]})
}

// Search the independent web catalogue and several CMS backends in parallel.
// A title is grouped only if both the programme name and year match.
const sourcesTV = [["无尽","https://api.wujinapi.net/api.php/provide/vod"],["魔都","https://caiji.moduapi.cc/api.php/provide/vod"],["红牛","https://www.hongniuzy2.com/api.php/provide/vod"],["如意","https://cj.rycjapi.com/api.php/provide/vod"]]
function eligibleTV(s) {
  return !/伦理|成人|情色|写真|福利姬|三级|解说|伦理片|预告|直播|体育赛事|里番|情色|18\+|女优/.test(s)
}
async function cmsTV(index,query) {
  const api=sourcesTV[index][1]
  const r=await $fetch.get(api+'?ac=videolist&'+query,{headers:{Accept:'application/json'}})
  const data=typeof r.data==='string'?JSON.parse(r.data):r.data
  return Array.isArray(data.list)?data.list:[]
}
async function search(ext) {
  const q=argsify(ext)
  const word=String(q.text||'').trim()
  if(!word || Number(q.page)>1) return jsonify({list:[]})
  const jobs=sourcesTV.map(async (_,i)=>{
    try{
      const list=await cmsTV(i,'wd='+encodeURIComponent(word)+'&pg=1')
      return list.filter(v=>v.vod_name&&/^\d+$/.test(String(v.vod_id))&&eligibleTV([v.type_name,v.vod_name,v.vod_class].join(' '))).slice(0,12).map(v=>({
        vod_id:'cms-'+i+'-'+v.vod_id,vod_name:v.vod_name,
        vod_pic:posterTV(v.vod_pic),vod_remarks:[v.vod_year,v.vod_remarks].filter(Boolean).join(' '),
        ext:{year:String(v.vod_year||''),sites:[[i,String(v.vod_id)]]}
      }))
    }catch(e){return []}
  })
  let primary=[]
  try{primary=JSON.parse(await searchDuboku(ext)).list||[]}catch(e){}
  const others=new Map()
  for(const group of await Promise.all(jobs)){
    for(const card of group){
      const k=card.vod_name.trim()+'#'+(card.ext.year||card.vod_id)
      if(others.has(k)) others.get(k).ext.sites.push(card.ext.sites[0])
      else others.set(k,card)
    }
  }
  return jsonify({list:primary.concat(Array.from(others.values()))})
}
async function getTracks(ext) {
  const a=argsify(ext)
  if(!a.sites) return tracksDuboku(ext)
  const groups=await Promise.all(a.sites.map(async pair=>{
    const i=pair[0],id=String(pair[1])
    if(!sourcesTV[i] || !/^\d+$/.test(id)) return []
    try{
      const row=(await cmsTV(i,'ids='+id)).find(v=>String(v.vod_id)===id)
      if(!row||!row.vod_play_url)return []
      const lines=String(row.vod_play_url).split('$$$')
      return lines.map((line,n)=>{
        const tracks=[]
        for(const ep of line.split('#')){
          const sep=ep.indexOf('$'),direct=ep.slice(sep+1).trim()
          if(!/^https?:\/\/[^\s]+\.(m3u8|mp4)(?:[?#]|$)/i.test(direct))continue
          tracks.push({name:sep>0?ep.slice(0,sep):'播放',pan:'',ext:{direct}})
        }
        return {title:sourcesTV[i][0]+(lines.length>1?' '+(n+1):''),tracks}
      }).filter(g=>g.tracks.length)
    }catch(e){return []}
  }))
  return jsonify({list:[].concat(...groups)})
}
async function getPlayinfo(ext) {
  const a=argsify(ext)
  if(a.direct && /^https?:\/\//i.test(a.direct)) return jsonify({urls:[a.direct]})
  return playDuboku(ext)
}
