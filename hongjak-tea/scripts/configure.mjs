// Read Firebase Console's public web configuration as JSON via stdin.
import { readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { validateWebConfig } from '../frontend/js/web-config.js';

const config = JSON.parse(readFileSync(0, 'utf8'));
validateWebConfig(config);
const file = new URL('../frontend/js/config.js', import.meta.url);
const source = await readFile(file, 'utf8');
const block = /export const firebaseConfig = \{[\s\S]*?\n\};/;
if (!block.test(source)) throw Error('config.js 형식을 확인하세요.');
await writeFile(file, source.replace(block, () =>
  'export const firebaseConfig = ' + JSON.stringify(config, null, 2) + ';'));
console.log('hongjak 웹 설정 저장 완료. 실제 인증과 Firestore 연결은 별도 확인이 필요합니다.');
