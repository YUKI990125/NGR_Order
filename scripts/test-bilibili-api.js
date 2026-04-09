const puppeteer = require('puppeteer');

(async () => {
  console.log('启动浏览器...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // 监听网络请求
    const apiData = [];

    page.on('response', async response => {
      const url = response.url();
      if (url.includes('api') || url.includes('detail') || url.includes('game')) {
        try {
          const text = await response.text();
          if (text.includes('预约') || text.includes('关注') || text.includes('follow') || text.includes('reserve')) {
            console.log('\n找到API响应:', url);
            console.log('内容片段:', text.substring(0, 200));
            apiData.push({ url, data: text.substring(0, 500) });
          }
        } catch (e) {}
      }
    });

    console.log('访问B站游戏页面...');
    await page.goto('https://www.biligame.com/detail?id=112135', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    // 等待足够时间让API请求完成
    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('\n捕获的API数据:');
    console.log(JSON.stringify(apiData, null, 2));

    // 尝试直接获取页面内容
    const pageContent = await page.content();
    console.log('\n页面HTML长度:', pageContent.length);

    // 查找script标签中的数据
    const scriptData = await page.evaluate(() => {
      const scripts = document.querySelectorAll('script');
      const results = [];

      scripts.forEach(script => {
        const content = script.textContent || script.innerHTML;
        if (content && (content.includes('预约') || content.includes('关注') || content.includes('followCount'))) {
          results.push(content.substring(0, 300));
        }
      });

      return results;
    });

    console.log('\n找到的脚本数据:');
    console.log(JSON.stringify(scriptData, null, 2));

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
    console.log('\n浏览器已关闭');
  }
})();
