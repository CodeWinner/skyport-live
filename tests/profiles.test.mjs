import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Airport} from '../dist/engine.mjs';
import {profileImages,demoAvatar} from '../dist/profiles.mjs';
import {userFrom} from '../gifts.mjs';
test('connector profile preserves ID and high resolution avatar candidates',()=>{
 const p=userFrom({user:{id:'90071992547409931',nickname:'Mây',avatarLarge:{url_list:['https://example.com/large.jpg']},avatarThumb:{urlList:['https://example.com/thumb.jpg']}}});
 assert.equal(p.id,'90071992547409931');assert.equal(p.avatar,'https://example.com/large.jpg');assert.equal(p.avatarUrls.length,2);
});
test('each passenger retains their own avatar in queue, service and cabin',()=>{
 const g=new Airport();g.auto=false;g.event('member',{id:'a',name:'A',avatar:'https://example.com/a.jpg'});g.event('member',{id:'b',name:'B',avatar:'https://example.com/b.jpg'});g.event('like',{id:'a'},{count:1});g.event('like',{id:'b'},{count:1});
 assert.equal(g.queue()[1].avatar,'https://example.com/b.jpg');g.beginService();assert.equal(g.service.avatar,'https://example.com/a.jpg');
 g.event('chat',{id:'a',avatar:'https://example.com/new-a.jpg'},{text:'BAY'});assert.equal(g.service.avatar,'https://example.com/new-a.jpg');g.finishService();assert.equal(g.snapshot().users.find(p=>p.id==='a').avatar,'https://example.com/new-a.jpg');
 g.event('chat',{id:'b'},{text:'BAY'});assert.equal(g.users.get('b').avatar,'https://example.com/b.jpg');
});
test('demo avatar identity is stable; unsafe avatar URLs are rejected',()=>{
 assert.equal(demoAvatar('same-id'),demoAvatar('same-id'));assert.deepEqual(profileImages({avatar:'javascript:alert(1)'}),[]);assert.deepEqual(profileImages({avatar:'http://external/image.png'}),[]);
 const g=new Airport();g.command('demo');assert.equal(g.users.size,8);assert.ok([...g.users.values()].every(p=>/^\/avatars\/crew-[0-7]\.svg$/.test(p.avatar)));
});
