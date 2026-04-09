/**
 * 王者荣耀世界 - 主数据更新脚本
 * 每日10:00自动执行
 */

const fs = require('fs');
const path = require('path');

// 数据文件路径
const DATA_DIR = path.join(__dirname, '..', 'data');

async function updateAll() {
    console.log('========================================');
    console.log('开始更新王者荣耀世界数据...');
    console.log('时间:', new Date().toLocaleString('zh-CN'));
    console.log('========================================\n');
    
    try {
        // 1. 更新节点数据
        console.log('📍 更新节点模块...');
        const nodesScraper = require('./nodes-scraper');
        await nodesScraper.update();
        console.log('✅ 节点模块更新完成\n');
        
        // 2. 更新预约/下载数据
        console.log('📊 更新数据模块...');
        const dataScraper = require('./data-scraper');
        await dataScraper.update();
        console.log('✅ 数据模块更新完成\n');
        
        // 3. 更新活动数据
        console.log('🎉 更新活动模块...');
        const activitiesScraper = require('./activities-scraper');
        await activitiesScraper.update();
        console.log('✅ 活动模块更新完成\n');
        
        // 4. 更新舆论数据
        console.log('💬 更新舆论模块...');
        const publicScraper = require('./public-scraper');
        await publicScraper.update();
        console.log('✅ 舆论模块更新完成\n');
        
        console.log('========================================');
        console.log('✨ 所有数据更新完成！');
        console.log('时间:', new Date().toLocaleString('zh-CN'));
        console.log('========================================');
        
    } catch (error) {
        console.error('❌ 更新失败:', error);
        throw error;
    }
}

// 如果直接运行此脚本
if (require.main === module) {
    updateAll().catch(console.error);
}

module.exports = { updateAll };
