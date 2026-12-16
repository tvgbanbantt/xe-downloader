// Standalone verifier. No installer code is loaded or executed.
// node verify-setup.mjs <path-to-exe> [folder-containing-the-checksum-and-signature]
import {createReadStream,readFileSync} from 'node:fs';
import {createHash,createPublicKey,verify} from 'node:crypto';
import {basename,dirname,join} from 'node:path';
import assert from 'node:assert/strict';
const file=process.argv[2];
const name='XE-Downloader-Setup-1.4.3-win-x64.exe';
assert(file&&basename(file)===name,'Expected '+name);
const checksum=join(process.argv[3]||dirname(file),name+'.sha256');
const key=createPublicKey({type:'spki',format:'der',key:Buffer.from('MCowBQYDK2VwAyEA+NUJHNiO+MyA2E0K2XBOBD1hWynnWBXhUD9G2rpdI+o=','base64')});
const digest=readFileSync(checksum);
const sig=Buffer.from(readFileSync(checksum+'.sig','utf8').trim(),'base64');
assert(sig.length===64&&verify(null,digest,key,sig),'Invalid Ed25519 checksum signature');
const h=createHash('sha256');
for await(const chunk of createReadStream(file))h.update(chunk);
const sha=h.digest('hex');
assert(digest.equals(Buffer.from(sha+'  '+name+'\n')),'Installer SHA-256 mismatch');
console.log('OK Ed25519 + SHA-256',name,sha);
