import {mkdir,copyFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
const require=createRequire(import.meta.url);const root=dirname(require.resolve('swagger-ui-dist/package.json'));
await mkdir('public/swagger-assets',{recursive:true});
for(const file of ['swagger-ui.css','swagger-ui-bundle.js','swagger-ui-standalone-preset.js'])await copyFile(join(root,file),join('public/swagger-assets',file));
