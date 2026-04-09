const puppeteer = require('puppeteer');

(async () => {
  console.log('启动浏览器...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // 监听所有网络请求
    const gameApis = [];

    page.on('response', async response => {
      const url = response.url();
      // 重点关注游戏相关的API
      if (url.includes('biligame.com') && (url.includes('game') || url.includes('detail'))) {
        try {
          const json = await response.json().catch(() => null);
          if (json) {
            console.log('\n找到游戏API:', url);
            console.log('响应数据:', JSON.stringify(json, null, 2).substring(0, 500));
            gameApis.push({ url, data: json });
          }
        } catch (e) {}
      }
    });

    console.log('访问B站游戏详情页...');
    await page.goto('https://www.biligame.com/detail?id=112135', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    // 等待API请求完成
    await new Promise(resolve => setTimeout(resolve, 5000));

    // 尝试直接调用API
    console.log('\n尝试直接调用游戏详情API...');
    const apiResult = await page.evaluate(async () => {
      try {
        const response = await fetch('https://line1-h5-pc-api.biligame.com/game/detail/baseInfo?id=112135');
        const data = await response.json();
        return data;
      } catch (e) {
        return { error: e.message };
      }
    });

    console.log('API调用结果:', JSON.stringify(apiResult, null, 2));

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
    console.log('\n浏览器已关闭');
  }
})();
