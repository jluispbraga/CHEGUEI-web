// Antes do build: se API_URL estiver definida (ex.: no Vercel), grava o endereço da API em src/enviroment.ts.
import {writeFileSync} from 'node:fs';

const url = (process.env.API_URL || '').trim().replace(/\/+$/, '');
if (url) {
  writeFileSync(new URL('../src/enviroment.ts', import.meta.url), `export const BASE_URL = '${url}';\n`);
  console.log(`API_URL aplicada: ${url}`);
} else {
  console.log('API_URL não definida: usando o endereço padrão de src/enviroment.ts');
}
