/**
 * 截图TapTap社区页面
 */

const puppeteer = require('puppeteer');
const fs = require('fs');

async function screenshot() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        
        console.log('访问页面...');
        await page.goto('https://www.taptap.cn/app/744415/topic', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        // 等待并滚动
        await page.waitForTimeout(3000);
        
        for (let i = 0; i < 5; i++) {
            await page.evaluate(() => window.scrollBy(0, 1000));
            await page.waitForTimeout(1000);
        }
        
        // 截图
        await page.screenshot({
            path: 'taptap-screenshot.png',
            fullPage: true
        });
        console.log('已保存截图: taptap-screenshot.png');
        
        // 获取页面HTML
        const html = await page.content();
        fs.writeFileSync('taptap-page.html', html, 'utf-8');
        console.log('已保存HTML: taptap-page.html');
        
        // 提取页面文本
        const text = await page.evaluate(() => document.body.innerText);
        fs.writeFileSync('taptap-text.txt', text, 'utf-8');
        console.log('已保存文本: taptap-text.txt');
        
    } finally {
        await browser.close();
    }
}

screenshot().catch(console.error);
