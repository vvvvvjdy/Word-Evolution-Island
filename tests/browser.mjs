// Isolated Chrome profile, synthetic learning records only.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const cases = JSON.parse(fs.readFileSync('data/cases.json', 'utf8'))
const dir = process.env.SHOTS
if (dir) fs.mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', headless: true })
const errors = [],
  outside = []
try {
  for (const local of [true, false]) {
    const ctx = await b.newContext({
      viewport: local
        ? { width: 1366, height: 768 }
        : { width: 390, height: 844 },
      offline: !local,
      acceptDownloads: true,
      reducedMotion: 'reduce',
    })
    const p = await ctx.newPage()
    p.setDefaultTimeout(8500)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (q) => {
      if (
        /^https?:/.test(q.url()) &&
        !q.url().startsWith('http://127.0.0.1:8765/')
      )
        outside.push(q.url())
    })
    p.on('dialog', (d) => d.accept())
    const el = (s) => p.locator(s),
      click = (s) => el(s).first().click(),
      btn = (t) => p.getByRole('button', { name: t }).first().click()
    const shot = async (name) => {
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'horizontal overflow ' + name,
      )
      assert(
        !/作品与来源|生成式 AI|AI 辅助编写|Pandas|Python 如何统计|教学脚本|离线版 4.1|本地词表|在线模型|预写/.test(
          await el('body').innerText(),
        ),
        name,
      )
      if (dir) {
        await p.waitForTimeout(180)
        await p.screenshot({
          path: path.join(dir, name + (local ? '' : '-mobile') + '.jpg'),
          fullPage: name !== 'tree',
          quality: 86,
        })
      }
    }
    await p.goto(
      local
        ? 'http://127.0.0.1:8765/'
        : pathToFileURL(path.resolve(process.env.ISLAND_HTML || 'index.html'))
            .href,
    )
    await el('.launch').waitFor()
    await p.evaluate(async () => {
      await document.fonts.ready
    })
    const cdp = await ctx.newCDPSession(p)
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')
    async function verifyFont(selector, expected) {
      const { root } = await cdp.send('DOM.getDocument')
      const { nodeId } = await cdp.send('DOM.querySelector', {
        nodeId: root.nodeId,
        selector,
      })
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', {
        nodeId,
      })
      const names = fonts.map((f) => f.familyName)
      console.log(selector, names)
      assert(
        fonts.some((f) => f.isCustomFont && f.familyName.includes(expected)),
        'font mismatch ' + selector,
      )
    }
    await verifyFont('.p0 .marker', 'Pagella')
    await verifyFont('.caption h1', 'Island Song')
    await verifyFont('.meta', 'Island Hei')
    await shot('map')
    if (local) {
      for (const [width, height] of [
        [320, 667],
        [768, 1024],
        [1440, 900],
        [1920, 1080],
      ]) {
        await p.setViewportSize({ width, height })
        for (const n of [1, 2, 0]) {
          await click('.p' + n)
          assert(
            await el('.launch').evaluate((b) => {
              const r = b.getBoundingClientRect()
              return (
                r.right <= innerWidth && r.left >= 0 && r.bottom <= innerHeight
              )
            }),
          )
        }
      }
      await p.setViewportSize({ width: 1366, height: 768 })
      await p.reload()
    }
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await btn('玩法说明')
    const guide = await el('dialog').innerText()
    assert(guide.includes('登岛指南') && !guide.includes('作品与来源'))
    assert.equal(await el('dialog details').count(), 0)
    await shot('guide')
    await p.keyboard.press('Escape')
    await btn('开启音效')
    await btn('关闭音效')
    let backup
    for (const [i, c] of cases.entries()) {
      const intro = async () => {
        await click('.p' + i)
        await click('.launch')
        assert.equal(await el('.hero h1').textContent(), c.word)
      }
      await intro()
      assert(await el(local ? '.botany .grove' : '.pocket').isVisible())
      if (!i) await shot('start')
      await btn('词语生命树')
      assert((await el('dialog').innerText()).includes('先做初判'))
      assert(!(await el('dialog').innerText()).includes(c.link))
      await click('dialog .icon')
      assert(await el('.primary').isDisabled())
      for (const [n, x] of c.keys.entries())
        await el('.answers').nth(n).locator('button').nth(x).click()
      await btn('暂不确定')
      await click('.primary')
      if (!i) {
        await btn('返回海岛')
        await click('.p1')
        await click('.launch')
        assert.equal(await el('textarea').inputValue(), '')
        await btn('返回海岛')
        await intro()
      }
      if (local) await click('.botany .twig0')
      else {
        await click('.pocket')
        await click('dialog .twig0')
      }
      assert((await el('dialog').innerText()).includes('已理解'))
      await btn('标记已阅读')
      await click('dialog .icon')
      await btn('教学示例')
      assert.equal(await el('.sample').count(), 4)
      await btn('真实语料')
      await click('.bar')
      await btn('清除筛选')
      for (const n of [0, 1]) {
        await el('.tabs').first().locator('button').nth(n).click()
        await click('.sample button')
      }
      await el('textarea').fill('测试 · 从具体事物到抽象意义。')
      if (!i) {
        await verifyFont('.sample .en', 'Pagella')
        await shot('museum')
      }
      await click('.primary')
      await btn('查看生命树')
      await click('dialog .trunk')
      assert((await el('dialog').innerText()).includes('我的观察'))
      await click('dialog .branches button')
      assert(await el('dialog .source').count())
      await click('dialog .icon')
      for (const [j, t] of c.tasks.entries()) {
        const a = el('.answers').nth(j).locator('button')
        await a.nth((t.key + 1) % 3).click()
        assert(await el('.retry').count())
        const art = el('.vignette').nth(j)
        const first = (t.key + 1) % 3,
          second = (t.key + 2) % 3
        assert((await art.textContent()).includes(t.scene[first + 1]))
        if (j === 0) {
          if (!i) await shot('retry')
          await btn('返回海岛')
          assert(await el('.territory .wrong.loc' + 2 * i).count())
          await intro()
        }
        await a.nth(second).click()
        assert((await art.textContent()).includes(t.scene[second + 1]))
        await a.nth(t.key).click()
        assert((await art.textContent()).includes(t.scene[t.key + 1]))
        assert(await art.locator('.prop').count())
        assert.equal(await el('.success').count(), j + 1)
      }
      await el('textarea').fill('   ')
      assert(await el('.primary').isDisabled())
      await el('textarea').fill('Please read our new notice.')
      if (!i) await shot('residents')
      await btn('返回海岛')
      await p.reload()
      assert.equal(await el('.territory .good').count(), (i + 1) * 2)
      assert.equal(await el('.territory .wrong').count(), 0)
      await shot('map-' + c.word)
      await intro()
      await btn('查看生命树')
      await click('dialog .leafrow button:nth-child(2)')
      assert(
        (await el('dialog .treeRecord').innerText()).includes('已完成情境应用'),
      )
      await click('dialog .icon')
      assert.equal(await el('.success').count(), 2)
      await click('.primary')
      if (local) {
        await btn('试读示例')
        await btn('保存初稿')
        assert(
          await el('.note')
            .textContent()
            .then((t) => t.includes('示例公告的三种读法')),
        )
        await btn('查看示例修订稿')
      } else {
        await el('article input').nth(0).fill('SkyBox')
        await el('article input').nth(1).fill('一个新的容器')
        await el('textarea').fill('Try my SkyBox today.')
        await btn('保存初稿')
        assert(
          !(await el('.note').textContent()).includes('示例公告的三种读法'),
        )
        await el('textarea')
          .nth(1)
          .fill('Try my SkyBox to keep your photos online.')
      }
      await el('article input').last().fill('添加更具体的用途')
      if (!i) await shot('lab')
      await click('.primary')
      assert(!(await el('article').textContent()).includes(c.answer))
      assert(!(await el('body').textContent()).includes(c.far.answer))
      await el('.words').first().locator('button').nth([5, 6, 5][i]).click()
      await el('textarea').first().fill('测试用独立回答')
      assert(await el('.primary').isDisabled())
      await el('textarea').last().fill('远迁移独立解释示例')
      assert(await el('.primary').isDisabled())
      await el('.words').last().locator('button').nth([3, 6, 5][i]).click()
      if (!i) await shot('transfer')
      if (!i && local) {
        await btn('返回海岛')
        await p.reload()
        await intro()
        assert.equal(await el('.words [aria-pressed=true]').count(), 2)
        assert.equal(
          await el('textarea').last().inputValue(),
          '远迁移独立解释示例',
        )
      }
      await btn('词语生命树')
      await click('dialog .leafrow button:nth-child(3)')
      assert(!(await el('dialog').innerText()).includes(c.far.answer))
      await click('dialog .icon')
      if (!i) {
        const wait = p.waitForEvent('download')
        await btn('探索手册')
        await btn('导出 Bridge')
        const raw = fs.readFileSync(await (await wait).path(), 'utf8')
        assert(!raw.includes(c.answer) && !raw.includes(c.far.answer))
        await click('dialog .icon')
      }
      await click('.primary')
      assert((await el('article').textContent()).includes(c.answer))
      assert((await el('article').textContent()).includes(c.far.answer))
      if (!i) await shot('report')
      await btn('我的生命树')
      assert.equal(await el('dialog .goldLeaf').count(), 6)
      for (const j of [0, 2, 4, 5]) {
        await el('dialog .goldLeaf').nth(j).click()
        const info = await el('dialog .treeRecord').innerText()
        if (j === 0) assert(info.includes('Wikipedia'))
        if (j === 2) assert(info.includes(c.tasks[0].say))
        if (j === 4)
          assert(info.includes(c.answer) && !info.includes(c.far.answer))
        if (j === 5)
          assert(info.includes(c.far.answer) && !info.includes(c.answer))
      }
      await click('dialog .bud')
      if (!i) await shot('tree')
      await click('dialog .icon')
      if (!i && local && dir)
        await p.pdf({
          path: path.join(dir, 'sample.pdf'),
          format: 'A4',
          margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' },
          printBackground: true,
        })
      for (const type of ['JSON', 'CSV']) {
        const d = p.waitForEvent('download')
        await btn(type)
        const data = fs.readFileSync(await (await d).path())
        if (type === 'JSON') {
          const parsed = JSON.parse(data)
          assert.equal(parsed.session.word, c.word)
          assert.equal(parsed.session.attempts[0].length, 3)
          assert.deepEqual(parsed.session.read, [0])
          assert.equal(parsed.summary.far_reference, c.far.answer)
          assert.equal(parsed.session.far, '远迁移独立解释示例')
          if (i === 0) {
            backup = data
            if (local && dir)
              fs.writeFileSync(path.join(dir, 'example.json'), data)
          }
        } else {
          assert(
            data.toString().includes('测试用独立回答') &&
              data.toString().includes('远迁移独立解释示例'),
          )
          assert(
            data
              .toString()
              .includes(
                local ? c.demo[3] : 'Try my SkyBox to keep your photos online.',
              ),
          )
        }
      }
      await click('.primary')
      console.log(local ? 'loopback' : 'offline file', c.word, 'PASS')
    }
    assert.equal(await el('.tools b').textContent(), '3/3')
    await btn('探索手册')
    assert.equal(await el('.passport .earned').count(), 3)
    await shot('passport')
    assert(!(await el('#restore').isVisible()))
    await el('#restore').setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"session":{}}'),
    })
    await p.getByText(/无法恢复/).waitFor()
    await btn('重玩')
    await btn('探索手册')
    await el('#restore').setInputFiles({
      name: 'resume.json',
      mimeType: 'application/json',
      buffer: backup,
    })
    await p.getByText('探索完成 · Bridge', { exact: false }).first().waitFor()
    // Restore a synthetic session with a wrong first impression. A read flag is not a correct answer.
    const partial = JSON.parse(backup)
    const test = partial.session
    Object.assign(test, {
      step: 1,
      initial: [0, 0],
      read: [],
      proof: ['', '', ''],
      attempts: [[], []],
      tested: false,
      clues: [],
      farClues: [],
      transfer: '',
      far: '',
    })
    await btn('探索手册')
    await el('#restore').setInputFiles({
      name: 'partial.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(partial)),
    })
    await el('.sample').first().waitFor()
    await btn('词语生命树')
    assert((await el('dialog .twig0').innerText()).includes('待探索'))
    await btn('标记已阅读')
    assert((await el('dialog .twig0').innerText()).includes('已阅读'))
    assert.equal(await el('dialog .goldLeaf').count(), 0)
    await click('dialog .icon')
    await btn('返回海岛')
    assert.equal(await el('.territory .good').count(), 4)
    const old = JSON.parse(backup)
    const legacy = old.session
    legacy.schema = 4
    for (const key of ['read', 'farClues', 'far', 'legacyNear'])
      delete legacy[key]
    await btn('探索手册')
    await el('#restore').setInputFiles({
      name: 'legacy.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(old)),
    })
    await p
      .getByText(/已保留旧版提交/)
      .first()
      .waitFor()
    assert(
      (await el('textarea').first().isDisabled()) &&
        (await el('.primary').isDisabled()),
    )
    assert.equal(await el('textarea').first().inputValue(), '测试用独立回答')
    await el('textarea').last().fill('补交远迁移')
    await click('.transferTask + .transferTask .words button')
    await click('.primary')
    assert((await el('article').innerText()).includes('补交远迁移'))
    await ctx.close()
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(outside, [])
  console.log(
    '6 complete runs, downloads, restart, import, keyboard, isolation, zero external requests PASS',
  )
} finally {
  await b.close()
}
