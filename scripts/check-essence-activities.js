/**
 * 检查TapTap社区精华区活动
 */

const puppeteer = require('puppeteer');
const fs = require('fs');

async function checkEssenceActivities() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        
        console.log('访问精华区...');
        await page.goto('https://www.taptap.cn/app/744415/topic?tab=essence', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        await page.waitForTimeout(3000);
        
        // 滚动加载更多
        for (let i = 0; i < 10; i++) {
            await page.evaluate(() => window.scrollBy(0, 1000));
            await page.waitForTimeout(1000);
        }
        
        // 提取帖子信息
        const posts = await page.evaluate(() => {
            const results = [];
            const elements = document.querySelectorAll('a[href*="topic"], [class*="topic"], [class*="post"]');
            
            elements.forEach(elem => {
                const text = elem.textContent.trim();
                const link = elem.href || '';
                
                if (text && text.length > 10 && text.length < 200) {
                    // 检查是否包含活动关键词
                    const activityKeywords = ['活动', '福利', '抽奖', '奖励', '礼包', '赠', '赢', '送', '领取', '签到', '预约'];
                    const endedKeywords = ['已结束', '已开奖', '已公布', '恭喜', '获奖', '中奖'];
                    
                    const isActivity = activityKeywords.some(kw => text.includes(kw));
                    const isEnded = endedKeywords.some(kw => text.includes(kw));
                    
                    if (isActivity) {
                        results.push({
                            title: text,
                            link,
                            isEnded
                        });
                    }
                }
            });
            
            return results;
        });
        
        console.log(`\n找到 ${posts.length} 个活动相关帖子：\n`);
        
        const endedActivities = posts.filter(p => p.isEnded);
        const activeActivities = posts.filter(p => !p.isEnded);
        
        console.log(`已结束活动: ${endedActivities.length} 个`);
        endedActivities.forEach(p => console.log(`  - ${p.title}`));
        
        console.log(`\n进行中活动: ${activeActivities.length} 个`);
        activeActivities.slice(0, 10).forEach(p => console.log(`  - ${p.title}`));
        
        // 保存结果
        fs.writeFileSync('taptap-essence-activities.json', JSON.stringify({
            ended: endedActivities,
            active: activeActivities
        }, null, 2));
        
        console.log('\n已保存结果到 taptap-essence-activities.json');
        
        return { endedActivities, activeActivities };
        
    } finally {
        await browser.close();
    }
}

checkEssenceActivities().catch(console.error);
