const fs = require('fs');
const url = process.argv[2];
if (!url) {
  console.error('Usage: node scripts/test-export.js <shared-url>');
  process.exit(1);
}

const fetchWithRetry = async (input, init, attempts = 10, backoff = 2000) => {
  for (let i = 0; i < attempts; i++) {
    try {
      return await fetch(input, init);
    } catch (err) {
      if (i === attempts - 1) throw err;
      console.log(`Fetch failed, retrying in ${backoff}ms... (${i + 1}/${attempts})`);
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
};

(async () => {
  try {
    console.log('Posting to /api/fetch-chat ...');
    const res = await fetchWithRetry('http://localhost:3000/api/fetch-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    }, 15, 2000);

    let json = await res.json();
    let chatData = null;
    if (!json.success) {
      console.error('fetch-chat failed:', json.error || json);

      // Attempt a Puppeteer-rendered fetch if the page is dynamically rendered or blocked
      try {
        console.log('Attempting headless fetch with Puppeteer...');
        const puppeteer = require('puppeteer');
        const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
        const html = await page.content();
        await browser.close();

        console.log('Posting rendered HTML to /api/fetch-chat (rawHtml) ...');
        const resRaw = await fetchWithRetry('http://localhost:3000/api/fetch-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawHtml: html, provider: 'chatgpt' }),
        }, 5, 2000);

        json = await resRaw.json();
        if (!json.success) {
          console.error('Headless fetch parse failed:', json.error || json);
          process.exit(6);
        }
        chatData = json.data;
      } catch (err) {
        console.error('Puppeteer fallback failed:', err);
        process.exit(5);
      }
    } else {
      chatData = json.data;
    }
    console.log('Fetched chatData:', chatData.title, `(${chatData.messages.length} messages)`);

    const exportReq = {
      chatData,
      mode: 'full',
      theme: 'light',
      pageSize: 'A4',
      fontSize: 12,
      includeTimestamps: true,
      includeToc: false,
    };

    console.log('Posting to /api/export-pdf ...');
    const res2 = await fetchWithRetry('http://localhost:3000/api/export-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exportReq),
    }, 15, 2000);

    if (!res2.ok) {
      const txt = await res2.text().catch(() => 'no body');
      console.error('export-pdf failed:', res2.status, txt);
      process.exit(3);
    }

    const array = await res2.arrayBuffer();
    fs.writeFileSync('output.pdf', Buffer.from(array));
    console.log('Saved output.pdf');
  } catch (err) {
    console.error('Error during test:', err);
    process.exit(4);
  }
})();
