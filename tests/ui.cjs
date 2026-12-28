// Kiểm tra giao diện: node tests/ui.cjs [thư mục lưu ảnh]. Cần Playwright và Chromium.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.join(__dirname, '..'), shots = process.argv[2];
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, s) => {
  const f = path.join(root, q.url.split('?')[0].replace(/^\/app\//, '/').replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); s.end(b); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/app/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 15'], defaultBrowserType: undefined });
  const page = await ctx.newPage(); page.setDefaultTimeout(4000);
  const problems = [], outside = [];
  page.on('console', m => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', e => problems.push(e.message));
  page.on('request', r => r.url().startsWith(url) || outside.push(r.url()));
  await page.goto(url);
  const result = () => page.locator('#result').innerText();
  const shot = n => shots && page.screenshot({ path: `${shots}/${n}.png`, fullPage: true });
  const pick = async (q, name) => { await page.fill('#drug', q); await page.getByRole('option', { name }).click(); };
  await shot('1-trong');

  // Ví dụ trong thiết kế: nam 68 tuổi, 60 kg, 165 cm, creatinin 150 µmol/L, levofloxacin, NKTN phức tạp
  await pick('levo', /Levofloxacin/);
  await page.getByLabel('Nam', { exact: true }).click();
  await page.fill('#age', '68'); await page.fill('#weight', '60'); await page.fill('#height', '165'); await page.fill('#scr', '150');
  let t = await result();
  for (const s of ['750 mg mỗi 48 giờ', 'Liều thường: 750 mg mỗi 24 giờ', '35,4', '43,5', '41,7', 'Nhãn FDA', '750 mg, 5 ngày: NKTN phức tạp']) assert.ok(t.includes(s), `${s} thiếu trong: ${t}`);
  await shot('2-levofloxacin');

  // Đổi đơn vị mà không đổi số phải báo lỗi và bỏ liều cũ
  await page.getByLabel('mg/dL', { exact: true }).click();
  assert.ok(!(await result()).includes('750 mg'));
  assert.match(await page.locator('#scr-error').innerText(), /µmol\/L/);
  await shot('3-sai-don-vi');
  await page.fill('#scr', '1,7');
  assert.ok((await result()).includes('750 mg mỗi 48 giờ'));

  // Gõ đúng biệt dược rồi rời ô nhập thì thuốc được chọn
  await page.fill('#drug', 'tavanic'); await page.locator('#age').focus();
  assert.ok((await result()).includes('750 mg mỗi 48 giờ'));

  // Thuốc không có trong danh mục: không giữ liều của thuốc trước
  await page.fill('#drug', 'paracetamol');
  t = await page.locator('main:visible').innerText();
  assert.ok(t.includes('Không có dữ liệu cho “paracetamol”') && !t.includes('750 mg'));
  await shot('4-khong-co-du-lieu');

  await pick('macrobid', /Nitrofurantoin/);
  assert.ok((await result()).includes('Chống chỉ định'));
  await shot('5-chong-chi-dinh');

  await pick('lovenox', /Enoxaparin/);
  await page.selectOption('#regimen', 'dvt');
  t = await result();
  assert.ok(t.includes('1 mg/kg mỗi 12 giờ') && t.includes('≈ 60 mg mỗi lần') && t.includes('Theo cân nặng thực 60,0 kg'), t);

  await pick('fondaparinux', /Fondaparinux/);
  await page.selectOption('#regimen', 't10');
  assert.ok((await result()).includes('không thuộc mức liều đang chọn'));
  await page.selectOption('#regimen', 't75');
  assert.ok(!(await result()).includes('không thuộc mức liều đang chọn'));
  await pick('amikin', /Amikacin/);
  t = await result();
  assert.ok(t.includes('≈ 450 mg liều đầu, sau đó 159 mg mỗi lần'), t);
  await shot('7-amikacin');
  await pick('gentamicin', /Gentamicin/);
  await shot('8-gentamicin');
  await pick('tenofovir diso', /^Tenofovir/);
  assert.ok((await result()).includes('ClCr theo cân nặng lý tưởng'));
  await pick('lovenox', /Enoxaparin/);

  await page.getByLabel('Lọc máu', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Thận nhân tạo (HD)') && t.includes('30 mg mỗi 24 giờ') && t.includes('AUC ở người thận nhân tạo cao gấp hai lần') && !/hội chẩn|tra nhãn/i.test(t), t);
  await page.getByLabel('Lọc máu', { exact: true }).click();
  assert.equal(await page.locator('#pregnancy-chip').isVisible(), false);
  await page.getByLabel('Nữ', { exact: true }).click();
  await page.getByLabel('Thai kỳ', { exact: true }).click();
  assert.ok((await result()).includes('Thai kỳ:'));
  assert.ok(!(await result()).includes('152,4 cm'));
  await page.fill('#height', '150');
  assert.ok((await result()).includes('152,4 cm'));
  await page.fill('#age', '17'); await page.locator('#weight').focus();
  assert.ok((await page.locator('#age-error').innerText()).includes('18 tuổi') && !(await result()).includes('mg/kg'));

  // Hai nguồn liều: nam 68 tuổi, 60 kg, 165 cm, creatinin 1,7 mg/dL, ClCr 35,3
  await page.fill('#age', '68'); await page.fill('#height', '165');
  await page.getByLabel('Nam', { exact: true }).click();
  await pick('tavanic', /Levofloxacin/);
  assert.ok(await page.locator('#source-field').isVisible());
  await page.getByLabel('Nebraska Medicine', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('750 mg mỗi 48 giờ') && t.includes('ClCr theo Nebraska Medicine') && t.includes('trang 38, duyệt 4/2026') && !t.includes('bản mới') && !t.includes('Nhãn FDA'), t);
  await shot('9-nebraska');
  await pick('macrobid', /Nitrofurantoin/);
  t = await result();
  assert.ok(t.includes('100 mg mỗi 12 giờ') && t.includes('Nhãn FDA ghi không dùng thuốc này'), t);
  await shot('10-hai-nguon-trai-nhau');
  await pick('trizivir', /Trizivir/);
  t = await result();
  assert.ok(t.includes('1 viên mỗi 12 giờ') && t.includes('Nhãn FDA không khuyến cáo khi ClCr dưới 50') && t.includes('bản 31/10/2023'), t);
  await shot('13-nhan-fda-han-che');
  await pick('triumeq', /Triumeq/);
  assert.ok(!(await result()).includes('Nhãn FDA'));                          // ClCr 35 chưa dưới mốc 30
  await pick('foscavir', /Foscarnet/);
  assert.equal(await page.locator('#source-field').isVisible(), false);      // chỉ có một nguồn
  t = await result();
  assert.ok(t.includes('0,59') && t.includes('40 mg/kg mỗi 24 giờ') && t.includes('≈ 2400 mg mỗi lần'), t);
  await shot('11-foscarnet');
  await pick('meropenem', /^Meropenem \(/);
  await page.getByLabel('Lọc máu', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Thận nhân tạo (HD)') && t.includes('500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc') && t.includes('Lọc màng bụng (PD)'), t);
  await shot('12-loc-mau');
  await page.getByLabel('Nhãn FDA', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Nhãn FDA không nêu. Theo Nebraska Medicine') && t.includes('500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc') && t.includes('Nguồn: Nebraska Medicine'), t);
  await shot('15-loc-mau-nguon-kia');
  await pick('vancomycin', /^Vancomycin \(t/);
  t = await result();
  assert.ok(t.includes('≈ 900 đến 1500 mg liều đầu, sau đó 300 đến 600 mg mỗi buổi lọc') && t.includes('Cimino C') && t.includes('sau đó 114 mg mỗi ngày'), t);
  await shot('16-vancomycin-loc-mau');
  await pick('integrilin', /Eptifibatide/);
  assert.ok((await result()).includes('Chống chỉ định'));
  await pick('lovenox', /Enoxaparin/);
  assert.ok(!(await result()).includes('Nebraska'));
  await pick('avelox', /Moxifloxacin/);                                      // nhãn FDA có nêu lọc máu
  t = await result();
  assert.ok(t.includes('Thận nhân tạo (HD)') && t.includes('400 mg mỗi 24 giờ (không cần chỉnh, nhãn nêu CAPD)') && t.includes('Lọc máu liên tục (CRRT) cần liều khác'), t);
  await shot('14-moxifloxacin-loc-mau');
  await page.getByLabel('Lọc máu', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Không cần chỉnh liều') && t.includes('400 mg mỗi 24 giờ') && t.includes('không có chỉ định NKTN'), t);

  await page.getByText('Xóa để nhập người bệnh mới').click();
  await page.waitForTimeout(50);
  assert.equal(await page.locator('#age').inputValue() + await page.locator('#drug').inputValue(), '');
  assert.ok((await result()).startsWith('Cần nhập'));

  const contact = page.locator('footer.contact');
  const shown = async () => (await contact.innerText()).split('\n').map(x => x.trim()).filter(Boolean);
  const CONTACT = ['BS Nguyễn Tấn Tài - Khoa Ngoại tiết niệu, Bệnh viện đa khoa Xuyên Á Vĩnh Long', 'Di động: 0837114949', 'Email: drtaiurology@gmail.com', 'Đây là công cụ cá nhân, không đại diện cho bệnh viện'];
  assert.deepEqual(await shown(), CONTACT);
  assert.deepEqual(await contact.locator('a').evaluateAll(as => as.map(a => a.href)), ['tel:+84837114949', 'mailto:drtaiurology@gmail.com']);
  for (const a of await contact.locator('a').all()) assert.ok((await a.boundingBox()).height >= 40);
  await page.getByRole('button', { name: 'Bảng liều' }).click();
  assert.ok(await contact.isVisible());
  assert.equal(await page.locator('.sheet').count(), 188);
  await page.locator('.sheet summary').nth(2).click();
  await shot('6-bang-lieu');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `tràn ngang ${wide}px`);

  // Mất mạng: mở lại vẫn chạy
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await (await caches.open('lieu-than-v7')).keys()).length >= 18);
  await page.reload();
  await ctx.setOffline(true);
  await new Promise(r => { server.close(r); server.closeAllConnections(); });
  const seen = problems.length;
  await page.reload();
  await pick('bactrim', /Trimethoprim/);
  await page.getByLabel('Nam', { exact: true }).click();
  for (const [k, v] of Object.entries({ age: 68, weight: 60, height: 165, scr: 200 })) await page.fill(`#${k}`, String(v));
  assert.ok((await result()).includes('80/400 mg mỗi 12 giờ'));
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0);
  assert.deepEqual(problems.slice(0, seen), []);
  assert.deepEqual(outside, []);
  await browser.close();
  console.log('Giao diện: đạt tất cả kiểm tra');
})().catch(e => { console.error(e); process.exit(1); });
