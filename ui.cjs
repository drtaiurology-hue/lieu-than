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
  assert.ok(t.includes('Thận nhân tạo (HD)') && t.includes('500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc') && !t.includes('Lọc màng bụng (PD)'), t);
  await shot('12-loc-mau');
  await page.selectOption('#rrt', 'pd');
  t = await result();
  assert.ok(t.includes('Lọc màng bụng (PD)') && t.includes('500 mg mỗi 24 giờ') && !t.includes('Thận nhân tạo (HD)'), t);

  // Lọc máu liên tục: bảng riêng theo lưu lượng dịch lọc
  await page.selectOption('#rrt', 'crrt');
  assert.equal(await page.locator('#field-flow').isVisible(), true);
  t = await result();
  assert.ok(t.includes('Lọc máu liên tục (CRRT), dịch lọc 2 L/giờ') && t.includes('500 mg mỗi 6 giờ') && t.includes('Liều nạp 1 g')
    && t.includes('Viêm màng não, xơ nang, MIC bằng 4') && t.includes('2 g mỗi 8 giờ') && t.includes('Nebraska Medicine, CRRT/PIRRT'), t);
  assert.ok((await page.locator('#flow-note').innerText()).includes('mL/kg/giờ'));
  await shot('17-crrt');
  await page.selectOption('#flow', '0');
  t = await result();
  assert.ok(t.includes('dịch lọc 1 L/giờ') && t.includes('2 g mỗi 12 giờ'), t);
  await page.selectOption('#flow', '1');

  // Lọc máu kéo dài
  await page.selectOption('#rrt', 'pirrt');
  t = await result();
  assert.ok(t.includes('Lọc máu kéo dài (PIRRT, SLED)') && t.includes('1 g mỗi 12 giờ, truyền kéo dài') && t.includes('Thời điểm:'), t);
  await shot('18-pirrt');

  // Thuốc không cần chỉnh liều khi lọc liên tục
  await pick('rocephin', /Ceftriaxone/);
  await page.selectOption('#rrt', 'crrt');
  t = await result();
  assert.ok(t.includes('2 g mỗi 24 giờ') && t.includes('không cần chỉnh liều khi CRRT: dùng liều thường'), t);

  // Thuốc chưa có nghiên cứu: suy theo tỉ lệ thuốc tự do nhân lưu lượng dịch lọc
  await pick('neurontin', /Gabapentin/);
  await page.selectOption('#rrt', 'crrt');
  t = await result();
  assert.ok(t.includes('tỉ lệ thuốc tự do trong máu (97%)') && t.includes('32 mL/phút') && t.includes('Pistolesi') && t.includes('200 mg x 2 lần/ngày'), t);
  assert.doesNotMatch(t, /(^|\s)null(\s|$)|Nguồn: \./, t);
  assert.equal(await page.locator('#result a:not([href]), #result a:empty').count(), 0);
  await shot('19-crrt-suy-ra');
  await pick('meropenem', /^Meropenem \(/);
  await page.selectOption('#rrt', 'hd');
  await page.getByLabel('Nhãn FDA', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Nhãn FDA không nêu. Theo Nebraska Medicine') && t.includes('500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc') && t.includes('Nguồn: Nebraska Medicine'), t);
  await shot('15-loc-mau-nguon-kia');
  await pick('vancomycin', /^Vancomycin \(t/);
  t = await result();
  assert.ok(t.includes('≈ 900 đến 1500 mg liều đầu, sau đó 300 đến 600 mg mỗi buổi lọc') && t.includes('Cimino C'), t);
  await shot('16-vancomycin-loc-mau');
  await page.selectOption('#rrt', 'pd');
  assert.ok((await result()).includes('sau đó 114 mg mỗi ngày'), await result());
  await page.selectOption('#rrt', 'crrt');
  t = await result();
  assert.ok(t.includes('Liều nạp 20 đến 25 mg/kg') && t.includes('≈ 1200 đến 1500 mg liều đầu') && t.includes('đích AUC 400 đến 600'), t);
  await page.selectOption('#rrt', 'hd');
  await pick('integrilin', /Eptifibatide/);
  assert.ok((await result()).includes('Chống chỉ định'));
  await pick('lovenox', /Enoxaparin/);
  assert.ok(!(await result()).includes('Nebraska'));
  await pick('avelox', /Moxifloxacin/);                                      // nhãn FDA có nêu lọc máu
  t = await result();
  assert.ok(t.includes('Thận nhân tạo (HD)') && t.includes('400 mg mỗi 24 giờ (không cần chỉnh)') && t.includes('chọn lại ở ô “Kiểu lọc máu”'), t);
  await page.selectOption('#rrt', 'pd');
  assert.ok((await result()).includes('400 mg mỗi 24 giờ (không cần chỉnh, nhãn nêu CAPD)'), await result());
  await page.selectOption('#rrt', 'crrt');
  assert.ok((await result()).includes('không cần chỉnh liều khi CRRT'), await result());
  await page.selectOption('#rrt', 'hd');
  await shot('14-moxifloxacin-loc-mau');
  await page.getByLabel('Lọc máu', { exact: true }).click();
  t = await result();
  assert.ok(t.includes('Không cần chỉnh liều') && t.includes('400 mg mỗi 24 giờ') && t.includes('không có chỉ định NKTN'), t);

  // Creatinin chưa ổn định: nhập thêm lần trước thì liều tính theo thanh thải động học
  await pick('meropenem', /^Meropenem \(/);
  const chip = async (name, on) => { if (await page.isChecked(`#${name}`) !== on) await page.locator(`label:has(#${name})`).click(); };
  await chip('dialysis', false);
  await page.fill('#scr', '2'); await page.getByLabel('mg/dL', { exact: true }).click();
  await chip('aki', true);
  assert.equal(await page.locator('#panel-aki').isVisible(), true);
  t = await result();
  assert.ok(t.includes('Nhập creatinin lần trước') && !t.includes('Creatinin đang tăng'), t);
  await page.fill('#scrPrev', '1,5'); await page.fill('#hours', '12');
  t = await result();
  assert.ok(t.includes('Creatinin đang tăng: 1,50 lên 2,00 mg/dL trong 12 giờ') && t.includes('creatinin trung bình 1,75')
    && t.includes('hệ số động học 0,33') && t.includes('Nếu chỉ tính theo creatinin hiện tại') && t.includes('250 mg mỗi 12 giờ'), t);
  // Creatinin tăng nhanh hơn mức thận ngừng lọc hoàn toàn: hệ số chặn ở 0
  await page.fill('#scrPrev', '1');
  t = await result();
  assert.ok(t.includes('đã chặn ở 0') && t.includes('250 mg mỗi 24 giờ'), t);
  await page.fill('#scrPrev', '1,5');
  await shot('20-aki-dong-hoc');
  await page.fill('#hours', '0');
  assert.match(await page.locator('#hours-error').innerText(), /1 đến 168/);
  assert.ok((await result()).includes('500 mg mỗi 12 giờ'));                 // ô sai thì bỏ qua, vẫn có liều
  await page.fill('#hours', '12');
  await chip('aki', false);
  assert.equal(await page.locator('#panel-aki').isVisible(), false);
  assert.ok(!(await result()).includes('Creatinin đang tăng'));              // tắt chip thì không dùng số đã nhập

  // Khối cơ bất thường: cystatin C, rồi thanh thải đo được
  await chip('muscle', true);
  await page.fill('#cys', '2');
  t = await result();
  assert.ok(t.includes('Cystatin C 2,00 mg/L cho eGFR') && t.includes('CKD-EPI 2012'), t);
  await shot('21-cystatin');
  await page.fill('#measured', '12');
  t = await result();
  assert.ok(t.includes('đo từ nước tiểu 24 giờ: 12,0 mL/phút') && t.includes('250 mg mỗi 12 giờ') && t.includes('Nếu chỉ tính theo creatinin hiện tại'), t);
  // Nhập nhiều ước tính một lúc: nói rõ ô nào không dùng
  await chip('aki', true); await page.fill('#scrPrev', '1,5'); await page.fill('#hours', '12');
  t = await result();
  assert.ok(t.includes('đo từ nước tiểu 24 giờ: 12,0') && t.includes('Đã nhập thêm cystatin C và creatinin lần trước, ứng dụng không dùng'), t);
  await page.fill('#measured', '');
  t = await result();
  assert.ok(t.includes('Cystatin C 2,00') && t.includes('Đã nhập thêm creatinin lần trước, ứng dụng không dùng'), t);
  // Khi lọc máu thì các số này không đổi liều, và ứng dụng nói vậy
  await chip('dialysis', true);
  t = await result();
  assert.ok(t.includes('không làm đổi liều này') && !t.includes('Cystatin C 2,00'), t);
  await chip('dialysis', false);
  await page.fill('#cys', ''); await page.fill('#scrPrev', ''); await page.fill('#hours', '');
  await chip('aki', false);
  await chip('muscle', false);

  // Thai kỳ: mỗi thuốc có câu trả lời riêng kèm nguồn
  await page.getByLabel('Nữ', { exact: true }).click();
  await chip('pregnancy', true);
  t = await result();
  assert.ok(t.includes('Thai kỳ: dùng được khi có chỉ định') && t.includes('chuột cống và khỉ') && t.includes('Mức lọc cầu thận tăng khoảng 40 đến 50%'), t);
  await shot('22-thai-ky');
  await pick('doxycycline', /Doxycycline/);
  t = await result();
  assert.ok(t.includes('Thai kỳ: tránh dùng') && t.includes('đổi màu răng vĩnh viễn'), t);
  await pick('rocephin', /Ceftriaxone/);
  assert.ok((await result()).includes('Thai kỳ: dùng được khi có chỉ định'));
  await chip('pregnancy', false);
  assert.ok(!(await result()).includes('Thai kỳ:'));
  await page.getByLabel('Nam', { exact: true }).click();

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
  // Bảng duyệt có đủ phần lọc liên tục, lọc kéo dài và thai kỳ
  const sheetOf = async name => { const d = page.locator('.sheet', { has: page.locator('summary', { hasText: name }) }).first(); await d.locator('summary').click(); return d.innerText(); };
  let sh = await sheetOf('Meropenem (tĩnh mạch)');
  assert.ok(sh.includes('Lọc máu liên tục (CRRT), theo lưu lượng dịch lọc') && sh.includes('Liều chuẩn, 2 L/giờ')
    && sh.includes('Lọc máu kéo dài (PIRRT, SLED)') && sh.includes('Thai kỳ: dùng được khi có chỉ định'), sh);
  sh = await sheetOf('Linezolid');
  assert.ok(sh.includes('không cần chỉnh liều: dùng liều thường'), sh);
  sh = await sheetOf('Gabapentin');
  assert.ok(sh.includes('suy liều từ tỉ lệ thuốc tự do 97%'), sh);
  await shot('6-bang-lieu');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `tràn ngang ${wide}px`);

  // Mất mạng: mở lại vẫn chạy
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await (await caches.open('lieu-than-v8')).keys()).length >= 20);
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
