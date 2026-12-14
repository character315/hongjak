import {firebaseConfig, logoPath} from '../frontend/js/config.js';
import {access} from 'node:fs/promises';

const required = ['apiKey','projectId','authDomain','appId'];
const missing = required.filter(key => !firebaseConfig[key]?.trim());
if (missing.length) {
  throw Error('운영 배포 중단. frontend/js/config.js에서 Firebase 웹 설정을 확인하세요. 누락 항목 ' + missing.join(', '));
}
if (logoPath) await access(new URL('../frontend/' + logoPath, import.meta.url));
