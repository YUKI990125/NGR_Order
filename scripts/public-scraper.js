/**
 * 舆论模块 - TapTap评论分析
 * 分析好评率、中立率、差评率
 * 提取热门话题和评论总结
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'public.json');

// TapTap评论页面URL
const TAPTAP_URL = 'https://www.taptap.cn/app/236356/review';

/**
 * 分析评论情感
 */
function analyzeSentiment(reviews) {
    let positive = 0;
    let neutral = 0;
    let negative = 0;
    const ratingDistribution = [0, 0, 0, 0, 0]; // 1星到5星
    
    reviews.forEach(review => {
        const rating = review.rating;
        ratingDistribution[rating - 1]++;
        
        if (rating >= 4) {
            positive++;
        } else if (rating === 3) {
            neutral++;
        } else {
            negative++;
        }
    });
    
    const total = reviews.length;
    
    return {
        totalReviews: total,
        positiveRate: total > 0 ? Math.round((positive / total) * 100) : 0,
        neutralRate: total > 0 ? Math.round((neutral / total) * 100) : 0,
        negativeRate: total > 0 ? Math.round((negative / total) * 100) : 0,
        ratingDistribution: ratingDistribution
    };
}

/**
 * 提取热门话题
 */
function extractHotTopics(reviews) {
    const topicCount = {};
    
    // 关键词提取逻辑
    const keywords = ['画质', '玩法', '剧情', '角色', '战斗', '优化', '氪金', '平民', '画质', '建模'];
    
    reviews.forEach(review => {
        const content = review.content.toLowerCase();
        keywords.forEach(keyword => {
            if (content.includes(keyword)) {
                topicCount[keyword] = (topicCount[keyword] || 0) + 1;
            }
        });
    });
    
    // 排序并返回前5个热门话题
    const sortedTopics = Object.entries(topicCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([title, count]) => ({ title, count }));
    
    return sortedTopics;
}

/**
 * 生成评论总结
 */
function generateSummary(reviews, sentiment) {
    if (reviews.length === 0) {
        return '暂无评论数据';
    }
    
    const summary = [];
    
    // 基于情感分布的总结
    if (sentiment.positiveRate >= 60) {
        summary.push('整体评价较好，玩家对游戏持积极态度。');
    } else if (sentiment.negativeRate >= 40) {
        summary.push('存在较多负面评价，需要关注玩家反馈的问题。');
    } else {
        summary.push('玩家评价较为分散，需要进一步分析具体问题。');
    }
    
    // 基于热门话题的总结
    const topics = extractHotTopics(reviews);
    if (topics.length > 0) {
        const topTopics = topics.slice(0, 3).map(t => t.title).join('、');
        summary.push(`玩家最关注的话题包括：${topTopics}。`);
    }
    
    return summary.join(' ');
}

/**
 * 从TapTap抓取评论数据
 */
async function fetchTapTapReviews() {
    console.log('  正在抓取 TapTap 评论...');
    
    // 使用Puppeteer抓取动态加载的评论
    try {
        const puppeteer = require('puppeteer');
        
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        await page.goto(TAPTAP_URL, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        // 等待评论加载
        await page.waitForSelector('.review-item', { timeout: 10000 });
        
        // 提取评论
        const reviews = await page.evaluate(() => {
            const reviewElements = document.querySelectorAll('.review-item');
            const data = [];
            
            reviewElements.forEach(elem => {
                const rating = elem.querySelector('.rating')?.textContent || '0';
                const content = elem.querySelector('.review-text')?.textContent || '';
                
                data.push({
                    rating: parseInt(rating),
                    content: content
                });
            });
            
            return data;
        });
        
        await browser.close();
        
        console.log(`  ✓ 已抓取 ${reviews.length} 条评论`);
        
        return reviews;
        
    } catch (error) {
        console.error('  ✗ TapTap评论抓取失败:', error.message);
        return [];
    }
}

/**
 * 主更新函数
 */
async function update() {
    // 读取现有数据
    let publicData = {
        totalReviews: 0,
        positiveRate: 0,
        neutralRate: 0,
        negativeRate: 0,
        ratingDistribution: [0, 0, 0, 0, 0],
        hotTopics: [],
        summary: '',
        lastUpdate: ''
    };
    
    if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        publicData = JSON.parse(content);
    }
    
    // 抓取评论数据
    const reviews = await fetchTapTapReviews();
    
    if (reviews.length > 0) {
        // 分析情感
        const sentiment = analyzeSentiment(reviews);
        
        // 提取热门话题
        const hotTopics = extractHotTopics(reviews);
        
        // 生成总结
        const summary = generateSummary(reviews, sentiment);
        
        // 更新数据
        publicData = {
            ...sentiment,
            hotTopics: hotTopics,
            summary: summary,
            lastUpdate: new Date().toISOString()
        };
    }
    
    // 保存数据
    fs.writeFileSync(DATA_FILE, JSON.stringify(publicData, null, 2), 'utf-8');
    
    console.log(`  ✅ 已更新评论分析数据`);
    console.log(`     总评论数: ${publicData.totalReviews}`);
    console.log(`     好评率: ${publicData.positiveRate}%`);
    
    return publicData;
}

module.exports = { update };
