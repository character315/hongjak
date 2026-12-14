import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Local emulator only. Never send mock credentials to a remote endpoint.
const host = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
assert.match(host, /^(127\.0\.0\.1|localhost):\d+$/);
const project = 'demo-hongjak';
const root = 'projects/'+project+'/databases/(default)/documents';
const base = 'http://'+host+'/v1/'+root;
function token(uid, provider='anonymous') {
  const now = Math.floor(Date.now()/1000);
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  return encode({alg:'none',typ:'JWT'})+'.'+encode({
    sub:uid, user_id:uid, aud:project, iss:'https://securetoken.google.com/'+project,
    iat:now, exp:now+3600, auth_time:now, firebase:{sign_in_provider:provider}
  })+'.';
}
async function check(auth,path,data,status=200) {
  const headers = {'Content-Type':'application/json'};
  if(auth) headers.Authorization = 'Bearer '+auth;
  let url = base+'/'+path, method='GET', body;
  if(data===null) method='DELETE';
  else if(data){
    method='POST';
    url=base+':commit';
    const fields={}, updateTransforms=[];
    for(const [key,val] of Object.entries(data)){
      if(val===timestamp) updateTransforms.push({fieldPath:key,setToServerValue:'REQUEST_TIME'});
      else fields[key] = {[{number:'integerValue',string:'stringValue',boolean:'booleanValue'}[typeof val]]:val};
    }
    body=JSON.stringify({writes:[{update:{name:root+'/'+path,fields},
      updateMask:{fieldPaths:Object.keys(fields)},updateTransforms}]});
  }
  const res=await fetch(url,{method,headers,body});
  const result=await res.json();
  assert.equal(res.status,status,method+' '+path+' '+JSON.stringify(result));
  return result.fields;
}
const timestamp=Symbol();
test('Firestore permissions and review preservation',async()=>{
  const id=randomUUID(), tea='teas/'+id, review=tea+'/reviews/alice';
  const admin=token(id,'password'), alice=token('alice'), bob=token('bob');
  const dates={createdAt:timestamp,updatedAt:timestamp};
  const item={name:'다즐링',brand:'홍작',category:'싱글오리진',stock:'low',
    description:'',imageUrl:'',archived:false,...dates};
  const note={author:'부원',body:'꽃향',rating:4,...dates};
  await check('owner','admins/'+id,{active:true});
  await check(alice,'admins/alice',{active:true},403);
  await check(alice,tea,item,403);
  await check(token(id),tea,item,403);
  await check(admin,tea,item);
  await check(alice,tea,{stock:'out',updatedAt:timestamp},403);
  await check(admin,tea,{stock:'invalid',updatedAt:timestamp},403);
  await check(admin,tea,null,403);
  await check(null,review,note,403);
  await check(bob,review,note,403);
  await check(alice,review,note);
  await check(bob,review,{body:'변경',updatedAt:timestamp},403);
  await check(bob,review,null,403);
  await check(alice,review,{rating:6,updatedAt:timestamp},403);
  await check(alice,review,{rating:5,updatedAt:timestamp});
  await check(admin,tea,{archived:true,updatedAt:timestamp});
  await check(alice,review,undefined,403);
  await check(alice,review,{rating:2,updatedAt:timestamp},403);
  await check(admin,tea,{archived:false,updatedAt:timestamp});
  assert.equal((await check(alice,review)).rating.integerValue,'5');
});
