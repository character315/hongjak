import {firebaseConfig, logoPath} from '../frontend/js/config.js';
import {access} from 'node:fs/promises';

import {validateWebConfig} from "../frontend/js/web-config.js";
validateWebConfig(firebaseConfig);
if (logoPath) await access(new URL('../frontend/' + logoPath, import.meta.url));
