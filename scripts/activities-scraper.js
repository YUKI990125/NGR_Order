/**
 * 活动模块 - 有奖活动和社区活动采集
 * 有奖活动关键词：链接、网页、活动入口、页面
 * 社区活动关键词：已开奖、抽取、即可参与、互动有奖
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'activities.json');

// 游戏社区页面URL
const URLS = {
    taptap: 'https://www.taptap.cn/app/236356/topic',
    bilibili: 'https://www.biligame.com/detail/?id=109309',
    haoyou: 'https://www.3839.com/a/hykb/236356.html',
    a4399: 'https://www.4399.com/flash/236356.htm'
};

// 活动关键词
const REWARD_KEYWORDS = ['链接', '网页', '活动入口', '页面'];
const COMMUNITY_KEYWORDS = ['已开奖', '抽取', '即可参与', '互动有奖'];

/**
 * 判断活动类型
 */
function detectActivityType(title, content) {
    const text = (title + ' ' + content).toLowerCase();
    
    const hasRewardKeyword = REWARD_KEYWORDS.some(kw => text.includes(kw));
    const hasCommunityKeyword = COMMUNITY_KEYWORDS.some(kw => text.includes(kw));
    
    if (hasRewardKeyword) return 'reward';
    if (hasCommunityKeyword) return 'community';
    return 'community'; // 默认为社区活动
}

/**
 * 判断活动状态
 */
function detectActivityStatus(title, content) {
    const text = (title + ' ' + content).toLowerCase();
    
    // 判断是否已结束
    const endedKeywords = ['已结束', '已开奖', '已公布', '恭喜', '获奖名单'];
    const isEnded = endedKeywords.some(kw => text.includes(kw));
    
    return isEnded ? 'ended' : 'active';
}

/**
 * 从页面提取活动信息
 */
function extractActivities(html, channel) {
    const activities = [];
    
    // 解析HTML，提取活动信息
    // 示例格式：
    // {
    //     title: '预约有奖活动',
    //     type: 'reward',
    //     status: 'active',
    //     channel: 'TapTap',
    //     date: '2026-04-09',
    //     link: 'https://...'
    // }
    
    return activities;
}

/**
 * 主更新函数
 */
async function update() {
    // 读取现有数据
    let activitiesData = { 
        activities: [], 
        activeCount: 0, 
        totalCount: 0,
        lastUpdate: '' 
    };
    if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        activitiesData = JSON.parse(content);
    }
    
    const allActivities = [];
    
    // 抓取各渠道活动
    console.log('  抓取 TapTap 活动...');
    // 使用web_fetch抓取
    // const taptapActivities = extractActivities(html, 'TapTap');
    
    console.log('  抓取 Bilibili 活动...');
    // 使用Puppeteer抓取
    
    console.log('  抓取 好游快爆 活动...');
    // 使用web_fetch抓取
    
    console.log('  抓取 4399 活动...');
    // 使用web_fetch抓取
    
    // 合并活动（去重）
    const existingTitles = new Set(activitiesData.activities.map(a => a.title));
    const newActivities = allActivities.filter(a => !existingTitles.has(a.title));
    
    activitiesData.activities = [...newActivities, ...activitiesData.activities];
    activitiesData.lastUpdate = new Date().toISOString();
    
    // 统计数据
    activitiesData.totalCount = activitiesData.activities.length;
    activitiesData.activeCount = activitiesData.activities.filter(a => a.status === 'active').length;
    
    // 保存数据
    fs.writeFileSync(DATA_FILE, JSON.stringify(activitiesData, null, 2), 'utf-8');
    
    console.log(`  ✅ 已保存 ${activitiesData.totalCount} 个活动（${activitiesData.activeCount} 个进行中）`);
    
    return activitiesData;
}

module.exports = { update };
