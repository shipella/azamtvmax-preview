const {test}=require('node:test'),assert=require('node:assert/strict'),{create}=require('./generate.cjs');
test('public feed has ten distinct detail actions, landscape crops and no private fields',()=>{
 const items=Array.from({length:12},(_,i)=>({id:'id'+i,contentType:'channel',title:'Title '+i,thumbnailImage:'util/test.png',token:'private'}));
 const d=create([items[0],...items]);
 assert.equal(d.sections[0].tiles.length,10);
 assert.equal(new Set(d.sections[0].tiles.map(t=>t.action_data)).size,10);
 assert.equal(JSON.stringify(d).includes('private'),false);
 assert.ok(d.sections[0].tiles.every(t=>t.image_url.includes('h_360,w_640,c_fill/')&&!t.is_playable));
 assert.ok(d.expires>Date.now()/1000&&d.expires<Date.now()/1000+86400);
});
test('invalid identifiers, types and image schemes cannot enter the feed',()=>{
 const invalid=[{id:'../bad',contentType:'channel',thumbnailImage:'a.png'},
  {id:123,contentType:'channel',thumbnailImage:'a.png'},
  {id:'abc',contentType:'script',thumbnailImage:'a.png'},
  {id:'abc',contentType:'channel',thumbnailImage:'javascript:alert(1)'}];
 assert.throws(()=>create(invalid),/No valid Trending/);
});
