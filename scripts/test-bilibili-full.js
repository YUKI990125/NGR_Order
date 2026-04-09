const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('启动浏览器...\n');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    console.log('访问B站游戏页面...');
    await page.goto('https://www.biligame.com/detail?id=112135', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    await new Promise(resolve => setTimeout(resolve, 3000));

    // 获取游戏详情内容
    console.log('\n获取游戏详情内容...');
    const contentData = await page.evaluate(async () => {
      const response = await fetch('https://line1-h5-pc-api.biligame.com/game/detail/content?game_base_id=112135&ts=' + Date.now() + '&request_id=test&appkey=h9Ejat5tFh81cq8V&sign=test');
      return await response.json();
    });

    console.log('游戏详情:', JSON.stringify(contentData, null, 2));

    // 获取评论摘要
    console.log('\n获取评论摘要...');
    const commentData = await page.evaluate(async () => {
      const response = await fetch('https://line1-h5-pc-api.biligame.com/game/comment/summary?game_base_id=112135&ts=' + Date.now() + '&request_id=test&appkey=h9Ejat5tFh81cq8V&sign=test');
      return await response.json();
    });

    console.log('评论摘要:', JSON.stringify(commentData, null, 2));

    // 保存数据
    const dataPath = path.join(__dirname, '..', 'data', 'bilibili-raw.json');
    fs.writeFileSync(dataPath, JSON.stringify({
      content: contentData,
      comment: commentData
    }, null, 2), 'utf-8');

    console.log('\n数据已保存到:', dataPath);

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
    console.log('\n浏览器已关闭');
  }
})();
