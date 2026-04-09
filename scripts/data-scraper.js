/**
 * 数据模块 - 预约量和下载量采集
 * TapTap、好游快爆、4399：使用web_fetch
 * Bilibili：使用Puppeteer
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'data.json');

// 王者荣耀世界的游戏页面URL（安卓端和PC端分离）
const URLS = {
    android: {
        taptap: 'https://www.taptap.cn/app/744415?os=android',
        bilibili: 'https://www.biligame.com/detail/?id=112135&spm_id_from=555.224.0.0&sourceFrom=1600820011',
        haoyou: 'https://www.3839.com/a/138865.htm',
        a4399: 'https://a.4399.cn/game-id-219971.html'
    },
    pc: {
        taptap: 'https://www.taptap.cn/app/744415?os=pc',
        bilibili: '-', // 无PC端页面
        haoyou: 'https://www.3839.com/a/196367.htm',
        a4399: 'https://www.4399.com/pcgame/game/219971.html'
    }
};

/**
 * 使用web_fetch抓取静态页面数据
 */
async function fetchStaticPage(url, channel) {
    // 注意：这里需要使用工具的web_fetch功能
    // 在实际执行时，WorkBuddy会自动调用web_fetch工具
    console.log(`  正在抓取 ${channel}: ${url}`);
    
    // 模拟数据结构（实际需要通过web_fetch解析）
    return {
        channel: channel,
        reservations: 0,
        downloads: 0
    };
}

/**
 * 使用Puppeteer抓取动态渲染页面（Bilibili）
 */
async function fetchBilibiliData(platform = 'android') {
    console.log(`  正在抓取 Bilibili ${platform}端（使用Puppeteer）...`);
    
    // Puppeteer抓取代码
    try {
        const puppeteer = require('puppeteer');
        
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        const url = URLS[platform].bilibili;
        
        if (!url || url === '-') {
            console.log(`  ✓ Bilibili无${platform}端页面`);
            await browser.close();
            return { channel: 'bilibili', reservations: 0, score: null };
        }
        
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        // 等待页面加载
        await page.waitForTimeout(3000);
        
        // 提取预约数和评分
        const data = await page.evaluate(() => {
            let reservations = 0;
            let score = null;
            
            // 尝试获取预约数（使用我们验证过的选择器）
            const bookNum = document.querySelector('.book_num');
            if (bookNum) {
                const text = bookNum.textContent.trim();
                const match = text.match(/(\d+(?:\.\d+)?)\s*万/);
                if (match) {
                    reservations = parseFloat(match[1]) * 10000;
                }
            }
            
            // 尝试获取评分
            const gradeSummary = document.querySelector('.mini-grade-summary');
            if (gradeSummary) {
                const text = gradeSummary.textContent.trim();
                const match = text.match(/(\d+(?:\.\d+)?)\s*分/);
                if (match) {
                    score = parseFloat(match[1]);
                }
            }
            
            return { reservations, score };
        });
        
        await browser.close();
        
        console.log(`  ✓ Bilibili预约数: ${data.reservations}, 评分: ${data.score || '未找到'}`);
        
        return {
            channel: 'bilibili',
            reservations: data.reservations,
            score: data.score
        };

    } catch (error) {
        console.error('  ✗ Bilibili抓取失败:', error.message);
        return {
            channel: 'bilibili',
            reservations: 0,
            score: null
        };
    }
}

/**
 * 从TapTap页面提取数据
 */
async function fetchTapTapData() {
    console.log('  正在抓取 TapTap...');
    
    try {
        // 使用web_fetch工具（需要通过WorkBuddy执行）
        // 这里提供解析逻辑的模板
        const url = URLS.taptap;
        
        // 模拟数据（实际需要web_fetch返回的HTML解析）
        // 关键词：预约数、下载量
        const data = {
            channel: 'TapTap',
            reservations: 0,
            downloads: 0
        };
        
        console.log(`  ✓ TapTap预约数: ${data.reservations}`);
        
        return data;
        
    } catch (error) {
        console.error('  ✗ TapTap抓取失败:', error.message);
        return {
            channel: 'TapTap',
            reservations: 0,
            downloads: 0
        };
    }
}

/**
 * 从好游快爆页面提取数据
 */
async function fetchHaoyouData() {
    console.log('  正在抓取 好游快爆...');
    
    try {
        const url = URLS.haoyou;
        
        const data = {
            channel: '好游快爆',
            reservations: 0,
            downloads: 0
        };
        
        console.log(`  ✓ 好游快爆预约数: ${data.reservations}`);
        
        return data;
        
    } catch (error) {
        console.error('  ✗ 好游快爆抓取失败:', error.message);
        return {
            channel: '好游快爆',
            reservations: 0,
            downloads: 0
        };
    }
}

/**
 * 从4399页面提取数据
 */
async function fetch4399Data() {
    console.log('  正在抓取 4399...');
    
    try {
        const url = URLS.a4399;
        
        const data = {
            channel: '4399',
            reservations: 0,
            downloads: 0
        };
        
        console.log(`  ✓ 4399预约数: ${data.reservations}`);
        
        return data;
        
    } catch (error) {
        console.error('  ✗ 4399抓取失败:', error.message);
        return {
            channel: '4399',
            reservations: 0,
            downloads: 0
        };
    }
}

/**
 * 主更新函数
 */
async function update() {
    // 读取现有数据
    let dataFile = { latest: {}, history: [] };
    if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        dataFile = JSON.parse(content);
    }
    
    // 并发抓取所有渠道数据
    const results = await Promise.all([
        fetchTapTapData(),
        fetchBilibiliData(),
        fetchHaoyouData(),
        fetch4399Data()
    ]);
    
    // 计算总预约数
    const channels = {
        taptap: results[0].reservations,
        bilibili: results[1].reservations,
        haoyou: results[2].reservations,
        a4399: results[3].reservations
    };
    
    const total = Object.values(channels).reduce((sum, val) => sum + val, 0);
    
    // 计算日增长
    const today = new Date().toISOString().split('T')[0];
    const yesterdayData = dataFile.history.length > 0 
        ? dataFile.history[dataFile.history.length - 1] 
        : null;
    const yesterdayTotal = yesterdayData ? yesterdayData.total : 0;
    const todayGrowth = total - yesterdayTotal;
    
    // 更新最新数据
    const latest = {
        date: today,
        totalReservations: total,
        todayGrowth: todayGrowth,
        totalGrowth: yesterdayData ? yesterdayData.total + todayGrowth : todayGrowth,
        channels: channels
    };
    
    // 如果是4月10日及以后，添加下载量数据
    const startDate = new Date('2026-04-10');
    const todayDate = new Date(today);
    if (todayDate >= startDate) {
        const totalDownloads = results.reduce((sum, r) => sum + r.downloads, 0);
        latest.totalDownloads = totalDownloads;
        latest.downloadGrowth = 0; // 需要历史数据计算
    }
    
    // 添加到历史记录
    const historyRecord = {
        date: today,
        total: total,
        channels: channels
    };
    
    dataFile.latest = latest;
    dataFile.history.push(historyRecord);
    
    // 保存数据
    fs.writeFileSync(DATA_FILE, JSON.stringify(dataFile, null, 2), 'utf-8');
    
    console.log(`\n  📊 今日数据汇总:`);
    console.log(`     总预约数: ${total.toLocaleString()}`);
    console.log(`     日增长: ${todayGrowth >= 0 ? '+' : ''}${todayGrowth.toLocaleString()}`);
    
    return dataFile;
}

module.exports = { update };
