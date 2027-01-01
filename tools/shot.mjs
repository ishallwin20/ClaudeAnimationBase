// shot.mjs: a web page as a PNG (textures with real lettering for Blender): node tools/shot.mjs tools/cern_plaque.html assets/nataraja/plaque.png 1860 645
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
const [src, out, w, h] = process.argv.slice(2), b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h }); await p.goto('file://' + resolve(src), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out }); await b.close(); console.log(out);
