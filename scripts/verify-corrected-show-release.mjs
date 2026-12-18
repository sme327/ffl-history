// General manifest-bound checks; never overwrites the retired V007 live record.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const base=process.argv[2],output=process.argv[3];
assert(base&&output,'Supply base URL and a new explicitly named QA output path');
// Local workerd may close an idle keep-alive socket while streaming/cancelling
// another asset. Use independent local connections; retain every byte/hash,
// status and range assertion. Production requests keep their normal behavior.
const localClient=['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname);
const request=(url,options={})=>{const headers=new Headers(options.headers);if(localClient)headers.set('Connection','close');return fetch(url,{...options,headers});};
assert(!(await fs.stat(output).catch(()=>null)),'Preserve previous QA evidence; choose a new output path');
const manifest=JSON.parse(await fs.readFile('docs/releases/show-media-current.json','utf8'));
const pages=JSON.parse(await fs.readFile('docs/releases/show-static-pages-current.json','utf8'));
assert.equal(pages.releaseId,manifest.releaseId);
const sha=b=>createHash('sha256').update(b).digest('hex'),checks=[];
for(let round=0;round<3;round++)for(const page of pages.pages){
 const response=await request(new URL(page.route,base));assert.equal(response.status,200,page.route);
 const bytes=Buffer.from(await response.arrayBuffer());assert.equal(sha(bytes),page.sha256,page.route);
 checks.push({kind:'page',round,route:page.route,status:response.status,sha256:sha(bytes)});
}
for(const item of manifest.media){
 const url=new URL(item.video+'?v='+item.version,base);
 const response=await request(url);assert.equal(response.status,200);assert.match(response.headers.get('content-type')??'',/^video\/mp4/);
 const bytes=Buffer.from(await response.arrayBuffer());assert.equal(bytes.length,item.bytes);assert.equal(sha(bytes),item.sha256);
 const ranges=[['bytes=0-31',0,31],['bytes=-32',bytes.length-32,bytes.length-1],[`bytes=${bytes.length-32}-`,bytes.length-32,bytes.length-1]];
 for(const [range,start,end]of ranges){
  const part=await request(url,{headers:{Range:range}});assert.equal(part.status,206,`${item.id}: ${range}`);
  assert.equal(part.headers.get('content-range'),`bytes ${start}-${end}/${bytes.length}`);assert.equal(part.headers.get('content-length'),'32');
  assert(Buffer.from(await part.arrayBuffer()).equals(bytes.subarray(start,end+1)));
 }
 const invalid=await request(url,{headers:{Range:`bytes=${bytes.length}-`}});assert.equal(invalid.status,416);await invalid.arrayBuffer();
 checks.push({kind:'movie',id:item.id,video:item.video,bytes:bytes.length,sha256:sha(bytes),contentType:response.headers.get('content-type'),prefixSuffixOpenRanges:true,unsatisfiableRange416:true});
}
const hub=await (await request(new URL('/show',base))).text();
// The hub has one feature card (this week's preview if one is waiting, else the latest episode)
// and two always-visible shelves: every episode, and every published weekly preview.
assert(hub.includes(manifest.expectedHub.latestEpisode));
for(const route of manifest.expectedHub.pastPreviews)assert(hub.includes(route),`Missing preview on the shelf ${route}`);
if(manifest.expectedHub.currentPreview!==null)assert(hub.includes(manifest.expectedHub.currentPreview),'Missing current preview');
assert(!hub.includes('Next preview coming soon'),'The hub no longer carries an empty "this week" slot');
await fs.writeFile(output,JSON.stringify({checkedAt:new Date().toISOString(),base,releaseId:manifest.releaseId,checks,localClientConnectionPolicy:localClient?'independent-connections':'default',hubArchiveAndLatestEpisode:true,rawHeadersOrCredentialsIncluded:false,ownerEarCheckPending:!manifest.releaseApproved,releaseApproved:manifest.releaseApproved,deploymentApproved:manifest.deploymentApproved},null,2)+'\n');
console.log('Manifest-bound movie, range, repeated-page and archive checks passed; browser playback remains a separate check.');
