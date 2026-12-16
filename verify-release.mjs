// Standalone public verifier. No application code. Never execute downloaded bytes.
import fs from 'node:fs';
import {createPublicKey,createHash,verify} from 'node:crypto';
import {inflateRawSync,crc32} from 'node:zlib';
import assert from 'node:assert/strict';
export const key=createPublicKey({type:'spki',format:'der',key:Buffer.from('MCowBQYDK2VwAyEA+NUJHNiO+MyA2E0K2XBOBD1hWynnWBXhUD9G2rpdI+o=','base64')});
export const digest=b=>createHash('sha256').update(b).digest('hex');
export const read=p=>JSON.parse(fs.readFileSync(p));
export const repo='tvgbanbantt/xe-downloader';
export const prefix='https://github.com/'+repo+'/releases/download/';
export const name=v=>'XE-Downloader-'+v+'-win-x64.zip';
export const manifest=ch=>ch==='stable'?'latest.json':'latest-test.json';
export const bytes=m=>Buffer.from(JSON.stringify({schemaVersion:m.schemaVersion,channel:m.channel,latestVersion:m.latestVersion,minimumVersion:m.minimumVersion,mandatory:m.mandatory,releaseNotes:m.releaseNotes,assetUrl:m.assetUrl,sha256:m.sha256,publishedAt:m.publishedAt}));
export const approval=r=>Buffer.from('XE Windows package SHA-256 v1\n'+JSON.stringify({channel:r.channel,version:r.version,sha256:r.sha256,releaseNotes:r.releaseNotes}));
export function valid(r){
  assert.deepEqual(Object.keys(r).sort(),['channel','releaseNotes','sha256','version']);
  assert.equal(typeof r.version,'string');
  assert.match(r.version,/^(?:0|[1-9]\d{0,5})\.(?:0|[1-9]\d{0,5})\.(?:0|[1-9]\d{0,5})(?:-test\.[1-9]\d{0,5})?$/);
  assert.equal(r.channel,r.version.includes('-test.')?'test':'stable');
  assert.match(r.sha256,/^[a-f0-9]{64}$/);assert(!/^0+$/.test(r.sha256));
  assert.equal(typeof r.releaseNotes,'string');assert(r.releaseNotes.trim()&&r.releaseNotes.length<=4096);
  assert(!/PRIVATE KEY|github_pat_|ghp_|cookie\s*[:=]|secret\s*[:=]/i.test(r.releaseNotes));
}
export function sig(b,s){
  assert.equal(typeof s,'string');
  const raw=Buffer.from(s,'base64');assert.equal(raw.length,64);assert.equal(raw.toString('base64'),s);
  assert(verify(null,b,key,raw),'Ed25519 verification failed');
}
export function checkArchive(z,r){
  valid(r);assert(z.length>100&&z.length<=8388608);assert.equal(digest(z),r.sha256);
  const end=z.length-22,e=z.subarray(end);assert.equal(e.readUInt32LE(),0x06054b50);
  assert(!e.readUInt32LE(4)&&e.readUInt16LE(8)===2&&e.readUInt16LE(10)===2&&!e.readUInt16LE(20));
  const table=e.readUInt32LE(16);assert.equal(table+e.readUInt32LE(12),end);
  let p=0,c=table;const data=[];
  for(const file of ['release.json','engine.bin']){
    const n=Buffer.from(file),l=n.length,h=z.subarray(p,p+30),cd=z.subarray(c,c+46);
    assert(p+30+l<=table&&c+46+l<=end);
    assert(h.readUInt32LE()===0x04034b50&&cd.readUInt32LE()===0x02014b50&&cd.readUInt16LE(4)===20&&cd.readUInt32LE(42)===p);
    assert(h.subarray(4).equals(cd.subarray(6,32))&&cd.subarray(32,42).every(x=>x===0));
    assert(h.readUInt16LE(4)===20&&!h.readUInt16LE(6)&&h.readUInt16LE(8)===8&&!h.readUInt16LE(28)&&h.readUInt16LE(26)===l);
    assert(z.subarray(p+30,p+30+l).equals(n)&&z.subarray(c+46,c+46+l).equals(n));
    const count=h.readUInt32LE(18),size=h.readUInt32LE(22),start=p+30+l;
    assert(count&&size&&start+count<=table&&size<=(data.length?8388608:2048));
    const d=inflateRawSync(z.subarray(start,start+count),{maxOutputLength:size,info:true});
    assert(d.engine.bytesWritten===count&&d.buffer.length===size&&crc32(d.buffer)===h.readUInt32LE(14));
    data.push(d.buffer);p=start+count;c+=46+l;
  }
  assert.equal(p,table);assert.equal(c,end);
  const [meta,bin]=data,a=JSON.parse(meta);
  assert.equal(meta.toString(),JSON.stringify({format:1,version:r.version,platform:'win32-x64',node:a.node,v8:a.v8,length:a.length,resources:a.resources,sha256:digest(bin)}));
  assert(a.node==='v26.13.1'&&Number.isInteger(a.v8)&&Number.isInteger(a.length)&&a.length>1000&&a.length<2000000);
  assert.match(a.resources,/^[a-f0-9]{64}$/);assert(bin.length>16384);
  for(const s of ['PRIVATE KEY','github_pat_','ghp_','<html','<!DOCTYPE html','function downloadSegments(','import http from','xe.course.business_go','New-Object System.Windows','sourceMappingURL','D:\\Documents\\','C:\\Users\\']){
    for(const enc of ['utf8','utf16le'])assert(!bin.includes(Buffer.from(s,enc)),'Forbidden binary content');
  }
}
export function verifyRelease(m,z,s){
  const r={version:m.latestVersion,channel:m.channel,releaseNotes:m.releaseNotes,sha256:m.sha256};
  checkArchive(z,r);
  assert.equal(Object.keys(m).length,10);assert.equal(m.schemaVersion,1);assert.equal(m.minimumVersion,'1.4.2');assert.equal(m.mandatory,false);
  assert.equal(m.assetUrl,prefix+'v'+r.version+'/'+name(r.version));
  assert.equal(new Date(m.publishedAt).toISOString(),m.publishedAt);
  sig(bytes(m),m.signature);sig(z,s.trim());
}
if(process.argv[1]?.endsWith('verify-release.mjs')&&process.argv[2]){
  const m=read(process.argv[2]),z=fs.readFileSync(process.argv[3]),s=fs.readFileSync(process.argv[4],'utf8');
  verifyRelease(m,z,s);console.log('OK',m.latestVersion,digest(z));
}
