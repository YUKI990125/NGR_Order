const puppeteer = require('puppeteer');

(async () => {
  console.log('启动浏览器...');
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
    
    // 等待页面加载
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('提取数据...');
    
    // 提取预约数
    const data = await page.evaluate(() => {
      // 查找所有包含数字的元素
      const allElements = document.querySelectorAll('*');
      let results = [];
      
      for (const elem of allElements) {
        const text = elem.textContent.trim();
        if (text && text.length < 100) {
          // 查找包含预约、关注、万的文本
          if (text.includes('万') || text.includes('预约') || text.includes('关注') || text.includes('人')) {
            const match = text.match(/(\d+\.?\d*万?)/);
            if (match) {
              results.push({
                text: text,
                number: match[1]
              });
            }
          }
        }
      }
      
      // 去重
      const unique = [];
      const seen = new Set();
      for (const item of results) {
        if (!seen.has(item.text)) {
          seen.add(item.text);
          unique.push(item);
        }
      }
      
      return unique.slice(0, 20);
    });
    
    console.log('\n找到的数据：');
    console.log(JSON.stringify(data, null, 2));
    
    // 尝试获取页面标题
    const title = await page.title();
    console.log('\n页面标题:', title);
    
    // 截图保存
    await page.screenshot({ path: 'bilibili-screenshot.png', fullPage: false });
    console.log('\n截图已保存: bilibili-screenshot.png');
    
  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
    console.log('\n浏览器已关闭');
  }
})();
