// Public catalogue metadata only. Never send account or playback credentials.
const fs=require('node:fs');
const API='https://api.aztv.videoready.tv/';
let key='';
async function get(path){
 const response=await fetch(API+path,{signal:AbortSignal.timeout(20000),headers:{
  accept:'application/json',tenant_identifier:'master',platform:'SAMSUNG_HTML_TV',
  local:'TZ',language:'eng',languageCode:'eng',...(key?{'x-api-key':key}:{})
 }});
 if(!response.ok)throw Error('Public catalogue HTTP '+response.status);
 return response.json();
}
function items(r){
 const d=r&&r.data,v=d&&d.results;
 return Array.isArray(v?.contentList)?v.contentList:Array.isArray(v)?v:Array.isArray(d?.contentList)?d.contentList:[];
}
function create(list){
 const seen=new Set(),tiles=[];
 for(const item of list){
  const id=item.id||item.contentId,type=String(item.contentType||'').toLowerCase();
  if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||!/^(movie|series|channel|episode|season|live_video)$/.test(type)||seen.has(type+':'+id))continue;
  const raw=item.webBannerImage||item.thumbnailImage||item.boxCoverImage||item.posterImage;
  if(typeof raw!=='string'||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)&&!/^https:\/\//i.test(raw))continue;
  const source=/^https:\/\//i.test(raw)?raw:'https://ds.aztv.videoready.tv/'+raw.replace(/^\/+/,'');
  const title=String(item.title||item.defaultTitle||'Content details').slice(0,100);
  seen.add(type+':'+id);
  tiles.push({title,image_ratio:'16by9',
   image_url:'https://aztv.mr.videoready.tv/videoready/azam/image/fetch/f_jpg,fl_lossy,q_75,h_360,w_640,c_fill/'+source,
   action_data:JSON.stringify({id,type,title}),is_playable:false});
  if(tiles.length===10)break;
 }
 if(!tiles.length)throw Error('No valid Trending tiles; retain the previous feed');
 // Six hours, not one: the hourly workflow can be delayed or fail, and an
 // expired feed makes Samsung drop the whole preview. One week is the limit.
 return {expires:Math.floor(Date.now()/1000)+21600,sections:[{title:'Trending on AzamTV MAX',tiles}]};
}
async function main(){
 const config=await get('config-service/pub/v1/platform-configs'),c=config.data?.[0]?.data;
 if(!c?.platformId)throw Error('Public TV platform unavailable');
 key=c.cdnAuthKey||'';
 const menu=await get('homescreen-service/pub/v2/menu/list/platformId?platformId='+encodeURIComponent(c.platformId));
 const home=menu.data?.menuDataList?.find(m=>m.tabName==='Home');
 if(!home)throw Error('Home catalogue unavailable');
 const page=await get('homescreen-service/pub/v1/rail-hierarchy/'+encodeURIComponent(home.linkToPage)+'?limit=50&offset=0');
 const trending=items(page).find(r=>/trend/i.test(r.title||''));
 if(!trending)throw Error('Home Trending section unavailable');
 const response=await get('homescreen-service/pub/v1/rail/'+encodeURIComponent(trending.id)+'?limit=10&offset=0');
 const feed=create(items(response));
 fs.writeFileSync('feed.json',JSON.stringify(feed,null,2)+'\n');
 fs.writeFileSync('status.json',JSON.stringify({updated:new Date().toISOString(),tiles:feed.sections[0].tiles.length,source:'https://web.azamtvmax.com/Home'},null,2)+'\n');
 console.log('Updated '+feed.sections[0].tiles.length+' public Trending tiles.');
}
module.exports={create,items};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
