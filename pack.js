import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// 1. Ensure 'public' directory exists
const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
  console.log('✅ Diretório "public" criado com sucesso!');
}

const zipSource = new AdmZip();
const zipDistStr = new AdmZip();

// 2. Package FULL SOURCE CODE (projeto_ouvidoria_completo.zip and copy to public)
console.log('Agrupando arquivos-fonte do projeto...');
const sourceFilesAndDirs = [
  'src',
  'public',
  'index.html',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'vite.config.ts',
  '.env.example',
  '.gitignore',
  'metadata.json'
];

sourceFilesAndDirs.forEach(item => {
  const fullPath = path.resolve(item);
  if (fs.existsSync(fullPath)) {
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      zipSource.addLocalFolder(item, item);
    } else {
      zipSource.addLocalFile(fullPath, '');
    }
  }
});

const zipSourcePathPublic = path.join(publicDir, 'projeto_ouvidoria_completo.zip');
zipSource.writeZip(zipSourcePathPublic);
// Write copy to root as well
zipSource.writeZip('projeto_ouvidoria_completo.zip');
console.log('✅ Arquivo "projeto_ouvidoria_completo.zip" gerado em /public com sucesso!');

// 3. First run local build to ensure fresh, clean compiled dist files
console.log('Iniciando construção de produção para gerar os arquivos estáticos de alta performance...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build concluído com sucesso!');
} catch (error) {
  console.error('❌ Erro durante o comando npm run build:', error);
}

// 4. Package PRODUCTION DIST FILES (dist_pronto_cloudflare.zip and copy to public)
const distPath = path.resolve('dist');
if (fs.existsSync(distPath)) {
  console.log('Agrupando arquivos estáticos compilados (pasta dist)...');
  zipDistStr.addLocalFolder(distPath);
  
  const zipDistPathPublic = path.join(publicDir, 'dist_pronto_cloudflare.zip');
  zipDistStr.writeZip(zipDistPathPublic);
  // Write copy to root as well
  zipDistStr.writeZip('dist_pronto_cloudflare.zip');
  console.log('✅ Arquivo "dist_pronto_cloudflare.zip" gerado em /public com sucesso!');
  
  // Re-run build so the generated dist_pronto_cloudflare.zip matches with itself inside the built bundle!
  console.log('Re-compilando assets para incluir ambos os arquivos .zip no pacote estático de distribuição...');
  execSync('npm run build', { stdio: 'ignore' });
  console.log('✅ Re-build final finalizado!');
} else {
  console.warn('⚠️ Alerta: Pasta dist não encontrada. Não foi possível agrupar os arquivos de produção.');
}

console.log('\n=========================================');
console.log('Sucesso! Ambos arquivos ZIP estão disponíveis para download imediato na aplicação!');
console.log('1. projeto_ouvidoria_completo.zip  --> Código fonte para conectar com o GitHub');
console.log('2. dist_pronto_cloudflare.zip      --> Pasta compilada. Arraste e solte no painel do Cloudflare Pages!');
console.log('=========================================\n');

