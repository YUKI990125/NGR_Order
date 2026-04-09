/**
 * 节点模块 - 游戏重大节点采集
 * 采集预约、测试、参展等重大事件
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'nodes.json');

// 各渠道的游戏页面
const URLS = {
    taptap: 'https://www.taptap.cn/app/236356',
    bilibili: 'https://www.biligame.com/detail/?id=109309',
    haoyou: 'https://www.3839.com/a/hykb/236356.html',
    a4399: 'https://www.4399.com/flash/236356.htm'
};

/**
 * 从页面中提取节点信息
 */
function extractNodes(html, channel) {
    const nodes = [];
    
    // 解析HTML，提取节点事件
    // 关键词：预约、测试、参展、上线、公测、内测
    
    const keywords = ['预约', '测试', '参展', '上线', '公测', '内测', '发布会', '首曝'];
    
    // 这里需要根据实际HTML结构解析
    // 示例节点格式：
    // {
    //     date: '2026-04-09',
    //     title: '全平台预约开启',
    //     type: '预约',
    //     channel: 'TapTap',
    //     description: '王者荣耀世界正式开启全平台预约'
    // }
    
    return nodes;
}

/**
 * 主更新函数
 */
async function update() {
    // 读取现有数据
    let nodesData = { nodes: [], lastUpdate: '' };
    if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        nodesData = JSON.parse(content);
    }
    
    const allNodes = [];
    
    // 抓取各渠道节点信息
    console.log('  抓取 TapTap 节点...');
    // 使用web_fetch抓取
    // const taptapNodes = extractNodes(html, 'TapTap');
    
    console.log('  抓取 Bilibili 节点...');
    // 使用Puppeteer抓取
    
    console.log('  抓取 好游快爆 节点...');
    // 使用web_fetch抓取
    
    console.log('  抓取 4399 节点...');
    // 使用web_fetch抓取
    
    // 合并所有节点（去重）
    const existingTitles = new Set(nodesData.nodes.map(n => n.title));
    const newNodes = allNodes.filter(n => !existingTitles.has(n.title));
    
    nodesData.nodes = [...newNodes, ...nodesData.nodes];
    nodesData.lastUpdate = new Date().toISOString();
    
    // 按日期排序
    nodesData.nodes.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 保存数据
    fs.writeFileSync(DATA_FILE, JSON.stringify(nodesData, null, 2), 'utf-8');
    
    console.log(`  ✅ 已保存 ${nodesData.nodes.length} 个节点`);
    
    return nodesData;
}

module.exports = { update };
