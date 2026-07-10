import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, 'dist');
const outPath = path.join(__dirname, 'index.html');

// Read build outputs
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf-8');

// Find the JS and CSS files
const jsFile = fs.readdirSync(path.join(dist, 'assets')).find(f => f.endsWith('.js'));
const cssFile = fs.readdirSync(path.join(dist, 'assets')).find(f => f.endsWith('.css'));

if (!jsFile) { console.error('No JS file found'); process.exit(1); }

const jsContent = fs.readFileSync(path.join(dist, 'assets', jsFile), 'utf-8');
const cssContent = cssFile ? fs.readFileSync(path.join(dist, 'assets', cssFile), 'utf-8') : '';

// Strip Vite module PRELOAD polyfill (the IIFE that uses fetch())
// Keep function h$ (module helper) needed by the rest of the code
const preloadStart = jsContent.indexOf('(function(){const t=document.createElement("link").relList');
// Find end of polyfill: '})();' after the preload IIFE
const preloadEnd = preloadStart > 0 ? jsContent.indexOf('})();', preloadStart) : -1;
let cleanJS;
if (preloadStart > 0 && preloadEnd > preloadStart) {
  // Strip from preload IIFE start to end of its invocation ()})();
  cleanJS = jsContent.substring(0, preloadStart) + jsContent.substring(preloadEnd + 5);
} else {
  cleanJS = jsContent;
}

// Build the standalone HTML
const standalone = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>档案管理系统 v3</title>
<style>${cssContent}</style>
</head>
<body>
<div id="root"></div>
<script>${cleanJS}</script>
</body>
</html>`;

fs.writeFileSync(outPath, standalone, 'utf-8');

// Verify
const verify = fs.readFileSync(outPath, 'utf-8');
const bodyCount = (verify.match(/<\/body>/g) || []).length;
const scriptCount = (verify.match(/<script>/g) || []).length;
console.log(`✅ Built: ${outPath}`);
console.log(`   Size: ${(fs.statSync(outPath).size / 1024).toFixed(0)} KB`);
console.log(`   </body> count: ${bodyCount} (should be 1)`);
console.log(`   <script> count: ${scriptCount} (should be 1)`);

if (bodyCount !== 1 || scriptCount !== 1) {
  console.error('⚠️  WARNING: Unexpected tag counts!');
}
