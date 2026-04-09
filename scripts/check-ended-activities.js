/**
 * 检查TapTap社区已结束活动
 */

const puppeteer = require('puppeteer');

async function checkEndedActivities() {
    console.log('正在启动浏览器...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        
        console.log('正在访问TapTap社区页面...');
        await page.goto('https://www.taptap.cn/app/744415/topic', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        // 等待页面加载
        await page.waitForTimeout(3000);
        
        // 滚动加载更多内容
        console.log('滚动加载更多活动...');
        for (let i = 0; i < 8; i++) {
            await page.evaluate(() => {
                window.scrollBy(0, 1000);
            });
            await page.waitForTimeout(1500);
        }
        
        // 提取活动信息
        console.log('提取活动信息...');
        const activities = await page.evaluate(() => {
            const results = [];
            
            // 查找所有可能的帖子元素
            const selectors = [
                '.topic-item', '.forum-post-item', '.post-item',
                '.topic-list-item', '.post-card', 'article',
                '[class*="topic"]', '[class*="post"]'
            ];
            
            let posts = [];
            for (const selector of selectors) {
                const elements = document.querySelectorAll(selector);
                if (elements.length > posts.length) {
                    posts = elements;
                }
            }
            
            // 如果没找到特定元素，尝试查找所有链接
            if (posts.length === 0) {
                posts = document.querySelectorAll('a[href*="topic"], a[href*="post"]');
            }
            
            posts.forEach(post => {
                // 提取标题
                const titleElem = post.querySelector('.title, .post-title, h3, h4, [class*="title"]') || post;
                const title = titleElem.textContent.trim().substring(0, 100);
                
                // 提取标签
                const tagElem = post.querySelector('.tag, .label, .badge, [class*="tag"]');
                const tag = tagElem ? tagElem.textContent.trim() : '';
                
                // 提取时间
                const timeElem = post.querySelector('.time, .date, [class*="time"], time');
                const time = timeElem ? timeElem.textContent.trim() : '';
                
                // 提取链接
                const link = post.href || (post.querySelector('a') ? post.querySelector('a').href : '');
                
                if (title && title.length > 5) {
                    results.push({
                        title,
                        tag,
                        time,
                        link
                    });
                }
            });
            
            return results;
        });
        
        console.log(`\n找到 ${activities.length} 个帖子：\n`);
        
        // 分类活动
        const endedActivities = [];
        const activeActivities = [];
        
        activities.forEach(activity => {
            const text = (activity.title + ' ' + activity.content + ' ' + activity.tag).toLowerCase();
            
            // 检查是否已结束
            const endedKeywords = ['已结束', '已开奖', '已公布', '恭喜', '获奖名单', '中奖', '结束'];
            const isEnded = endedKeywords.some(kw => text.includes(kw));
            
            // 检查是否是活动（而非普通讨论帖）
            const activityKeywords = ['活动', '福利', '抽奖', '奖励', '礼包', '福利', '赠', '赢', '送', '领取'];
            const isActivity = activityKeywords.some(kw => text.includes(kw));
            
            if (isActivity) {
                if (isEnded) {
                    endedActivities.push(activity);
                    console.log(`[已结束] ${activity.title}`);
                    if (activity.tag) console.log(`  标签: ${activity.tag}`);
                    if (activity.time) console.log(`  时间: ${activity.time}`);
                    console.log('');
                } else {
                    activeActivities.push(activity);
                }
            }
        });
        
        console.log(`\n统计：`);
        console.log(`- 已结束活动: ${endedActivities.length} 个`);
        console.log(`- 进行中活动: ${activeActivities.length} 个`);
        
        return { endedActivities, activeActivities };
        
    } catch (error) {
        console.error('抓取失败:', error.message);
        throw error;
    } finally {
        await browser.close();
    }
}

// 执行
checkEndedActivities()
    .then(({ endedActivities }) => {
        if (endedActivities.length > 0) {
            console.log('\n已结束活动详情：');
            console.log(JSON.stringify(endedActivities, null, 2));
        }
    })
    .catch(error => {
        console.error('执行失败:', error);
        process.exit(1);
    });
