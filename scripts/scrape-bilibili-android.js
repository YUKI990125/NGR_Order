const puppeteer = require('puppeteer');

async function scrapeBilibiliAndroid() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    try {
        console.log('正在访问B站游戏中心安卓端页面...');
        await page.goto('https://www.biligame.com/detail/?id=112135', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        // 等待页面加载
        await page.waitForTimeout(3000);
        
        // 先打印页面HTML进行分析
        const pageHTML = await page.evaluate(() => {
            return document.body.innerHTML;
        });
        
        // 打印关键部分
        console.log('\n=== 页面HTML片段 ===');
        // 查找可能包含预约数的部分
        const lines = pageHTML.split('\n');
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].toLowerCase();
            if (line.includes('预约') || line.includes('booking') || line.includes('reserve') || 
                line.includes('评分') || line.includes('score')) {
                console.log(`行${i}: ${lines[i].substring(0, 200)}`);
            }
        }
        
        // 尝试获取预约数
        const data = await page.evaluate(() => {
            const result = {
                reservations: 0,
                score: null,
                status: '未找到',
                debug: []
            };
            
            // 打印所有可能相关的元素
            const allElements = document.querySelectorAll('*');
            for (const element of allElements) {
                const text = element.textContent.trim();
                if (text.includes('预约') && text.length < 50) {
                    result.debug.push(`元素: ${element.tagName}.${element.className} = "${text}"`);
                }
            }
            
            // 尝试多种选择器查找预约数
            const selectors = [
                '.game-booking-num',
                '.booking-count',
                '.reserve-num',
                '[class*="booking"]',
                '[class*="reserve"]',
                '.game-info .num',
                '.detail-banner',
                '.game-detail'
            ];
            
            for (const selector of selectors) {
                const elements = document.querySelectorAll(selector);
                if (elements.length > 0) {
                    for (const element of elements) {
                        const text = element.textContent.trim();
                        result.debug.push(`选择器 ${selector}: "${text}"`);
                        
                        // 提取数字
                        const match = text.match(/(\d+(?:\.\d+)?[万万千百]?)/);
                        if (match) {
                            let num = match[1];
                            if (num.includes('万')) {
                                num = parseFloat(num) * 10000;
                            } else if (num.includes('千')) {
                                num = parseFloat(num) * 1000;
                            } else {
                                num = parseFloat(num);
                            }
                            if (num > 1000) { // 确保是合理的预约数
                                result.reservations = num;
                                result.status = '已找到';
                            }
                        }
                    }
                }
            }
            
            // 尝试获取评分
            const scoreSelectors = [
                '.game-score',
                '.score-num',
                '[class*="score"]'
            ];
            
            for (const selector of scoreSelectors) {
                const element = document.querySelector(selector);
                if (element) {
                    const text = element.textContent.trim();
                    const match = text.match(/(\d+(?:\.\d+)?)/);
                    if (match) {
                        result.score = parseFloat(match[1]);
                        break;
                    }
                }
            }
            
            return result;
        });
        
        console.log('\n=== B站安卓端数据 ===');
        console.log('预约数:', data.reservations);
        console.log('评分:', data.score || '未找到');
        console.log('状态:', data.status);
        
        if (data.debug && data.debug.length > 0) {
            console.log('\n=== 调试信息 ===');
            data.debug.forEach(item => console.log(item));
        }
        
        // 截图保存
        await page.screenshot({
            path: 'bilibili-android-screenshot.png',
            fullPage: true
        });
        console.log('\n截图已保存: bilibili-android-screenshot.png');
        
        return data;
        
    } catch (error) {
        console.error('抓取失败:', error.message);
        await page.screenshot({
            path: 'bilibili-android-error.png',
            fullPage: true
        });
        return null;
    } finally {
        await browser.close();
    }
}

// 执行抓取
scrapeBilibiliAndroid().then(data => {
    if (data) {
        console.log('\n抓取成功！');
    } else {
        console.log('\n抓取失败，请查看截图分析');
    }
});
