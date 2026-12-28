// Puts the whole app into one file. No dependencies: node build.js
const fs = require('fs'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const build = process.env.GITHUB_RUN_NUMBER || 'dev';
// The 3D truck and Truck school: one function, so none of its names can meet the app's, and none of it runs until the X-Ray is opened.
const xray = 'const XRAY_FACTORY = () => {\n' + ['parts', 'learn1', 'learn2', 'learn3', 'more1', 'more2', 'more3', 'detail', 'school', 'real', 'engine', 'truck', 'viewer', 'map'].map((f) => read('xray/' + f + '.js')).join('\n') + '\nreturn { P, by, AREAS, ASM, GROUPS, LEVELS, LESSONS, XR, REP, CAM, TRUCKS, ENGINES, MANUAL, VARIES, SIZED, SIDES };\n};\n';
const js = xray + (['core.js', 'model.js', 'knowhow2.js', 'knowhow3.js', 'knowhow4.js', 'knowhow5.js', 'knowhow6.js', 'knowhow7.js', 'knowhow8.js', 'knowhow9.js', 'knowhow10.js', 'knowhow11.js', 'knowhow12.js', 'knowhow.js', 'import.js', 'demo.js', 'host.js', 'ui.js', 'links.js', 'screens.js', 'insights.js', 'insights2.js', 'pdfin.js', 'photos.js', 'more.js', 'prices.js', 'research.js', 'flow.js', 'smart.js', 'symptoms.js', 'look.js', 'quick.js', 'clear.js', 'pc.js', 'polish.js', 'desk.js', 'ecat.js', 'notion.js', 'comfort.js', 'blaze.js', 'paccar.js', 'sites.js', 'mail.js', 'finish.js', 'motion.js', 'guide.js', 'xray.js', 'xrview.js', 'picks.js', 'school.js', 'shell.js'].map(read).join('\n') + '\nboot();\n').split('__BUILD__').join(build);
if (js.includes('</script')) throw new Error('script would break out of its tag');
new (require('vm').Script)('(function () {"use strict";' + js + '\n})', { filename: 'app.js' });   // fails the build if two files declare the same name, or on any syntax error
const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Barlow:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap">';
// The installed apps carry their own copy of the typefaces so they look right with no signal.
const faces = [['Archivo', '100 900', 'Archivo'], ['Barlow', '400', 'Barlow-Regular'], ['Barlow', '500', 'Barlow-Medium'], ['Barlow', '600', 'Barlow-SemiBold'], ['Barlow', '700', 'Barlow-Bold'], ['Barlow', '800', 'Barlow-ExtraBold'], ['Plus Jakarta Sans', '200 800', 'PlusJakartaSans'], ['Inter', '100 900', 'Inter'], ['JetBrains Mono', '100 800', 'JetBrainsMono']];   // one file holds every weight
const localFonts = '<style>\n' + faces.map(([fam, w, file]) => "@font-face { font-family: '" + fam + "'; font-weight: " + w + ";" + (fam === 'Archivo' ? ' font-stretch: 62% 125%;' : '') + " font-display: swap; src: url('fonts/" + file + ".ttf') format('truetype'); }").join('\n') + '\n</style>';
// The PDF reader (pdf.js) is a separate pair of files: the installed apps carry their own copy in lib/, the browser page fetches it.
const PDF_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const body = (fontTag, pdfBase) => '<title>CRM Offline</title>\n' + fontTag + '\n<style>\n' + read('styles.css') + read('xray.css') + read('look3.css') + '</style>\n<div id="app"></div>\n<script>\n(function () {\n"use strict";\n' + js.replace('__PDFLIB__', pdfBase).replace('__3DLIB__', pdfBase === 'lib/' ? 'lib/three.min.js' : 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').replace('__SCANLIB__', pdfBase === 'lib/' ? 'lib/zxing.min.js' : 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js') + '\n})();\n</script>\n';
const inner = body(fonts, PDF_CDN);
const page = (b) => '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n' + b + '</body>\n</html>\n';
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), page(inner));       // opens in any browser
fs.writeFileSync(path.join(__dirname, 'dist', 'app.html'), page(body(localFonts, 'lib/')));   // goes inside the phone and PC apps
fs.writeFileSync(path.join(__dirname, 'dist', 'preview.html'), inner);
console.log('built dist/index.html', Math.round(inner.length / 1024) + ' KB');
