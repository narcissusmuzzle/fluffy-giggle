// Прогон настоящего page/index.js на заглушках API часов: главный экран (🧬 💀 🩸 / 🏠 🤖 📖, зашитая очередь одного размера в два ряда; у очереди только нажатия:
// слева — как часто отдыхать, по центру — автостарт, справа — длинный отдых, долгое по центру — настройка длительности), розовый экран занятия, пауза 🩸, зелёная пятиминутная пауза.
// Вводить, сохранять и удалять очереди нельзя: четыре зашитые очереди по кругу (core.QUEUES). Тесты, которым нужна короткая очередь, подставляют её через перезапуск страницы (reboot).
// Запуск: node --import ./tests/register.mjs tests/page.test.mjs   (из папки приложения)
import assert from 'node:assert'

let n = 0
async function t(name, f) { await f(); n++; console.log('ok  ' + name) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const alive = () => globalThis.__W.filter((w) => w.alive)
const shown = () => alive().filter((w) => w.visible)
const buttons = () => shown().filter((w) => w.type === 'BUTTON')
const texts = () => shown().filter((w) => w.type === 'TEXT').map((w) => w.props.text)
const imgs = () => shown().filter((w) => w.type === 'IMG').map((w) => w.props.src)
// время страницы можно «перематывать»: Date.now() сдвигается на skew (иначе пять минут не дождаться)
let skew = 0
const realNow = Date.now
Date.now = () => realNow() + skew
const press = (w) => w.props.click_func()
const hold = (w) => w.props.longpress_func()
const byImg = (src) => buttons().find((w) => w.props.normal_src === src)
// полоски над очередью (чёрная кнопка на всю ширину, невысокая) больше нет: проверяем, что такой кнопки на экране не появилось
const topBtn = () => buttons().find((w) => w.props.w === 432 && w.props.h < 200 && w.props.text === '' && w.props.normal_color === 0)
// три зоны очереди (чёрные кнопки без картинки, не 120 и не 432 шириной), слева направо
const zoneBtn = (c) => buttons().filter((w) => w.props.normal_color === 0 && w.props.text === '' && w.props.w < 432 && w.props.w !== 120 && !w.props.normal_src).sort((a, b) => a.props.x - b.props.x)[c]
// значки очереди на экране: номера эмодзи в порядке чтения (сверху вниз, слева направо); 6 — значок 🔄
const queueBtns = () => buttons().filter((w) => /^q\d\.png$/.test(String(w.props.normal_src))).sort((a, b) => a.props.y - b.props.y || a.props.x - b.props.x)
const queueNow = () => queueBtns().map((w) => +String(w.props.normal_src)[1])
const PINK = 0xffbfe1
const GREEN = 0x3bf76d
const runBtn = () => buttons().find((w) => w.props.normal_color === PINK && w.props.w === 396)      // розовый экран с цифрами: идёт занятие
const pinkTop = () => buttons().find((w) => w.props.normal_color === PINK && w.props.w === 432)    // верхняя часть розового экрана (зелёная пауза)
const greenBtn = () => buttons().find((w) => w.props.normal_color === GREEN && w.props.w === 396)  // зелёный экран с цифрами

const phone = { online: true, got: [] }
globalThis.__REQ = (p) => {
  phone.got.push(p)
  if (!phone.online) return Promise.reject(new Error('offline'))
  if (p.t === 'sync') return Promise.resolve({ ok: true, reply: { t: 'sync', f: { b: 0, p: {} }, g: { n: 0, h: 0 } } })
  return Promise.resolve({ ok: true, reply: { t: 'ack', id: p.id, f: { b: 0, p: {} }, g: { n: 0, h: 0 } } })
}
globalThis.Page = (o) => { globalThis.__PAGE = o }
await import('../page/index.js')
const page = globalThis.__PAGE
const sent = (type) => phone.got.filter((p) => p.t === type)

await t('запуск: главный экран построен, магазина, баланса 🌸 и серого экрана нет; розового и зелёного экранов на весь экран нет', async () => {
  page.onInit()
  page.build()
  await sleep(20)
  assert.equal(globalThis.__STATUSBAR, false)
  for (let i = 0; i < 6; i++) assert.equal(byImg('i' + i + '.png') !== undefined, true)   // шесть кнопок на месте
  const all = alive().map((w) => String(w.props.normal_src || w.props.src))
  assert.equal(all.some((s) => /^(sh\d|fl|fs|m\d)\.png$/.test(s)), false)                 // картинок магазина, цветочков и маленьких значков очереди нет
  assert.equal(shown().filter((w) => w.type === 'BUTTON' && [PINK, GREEN, 0x8c8c8c].includes(w.props.normal_color)).length, 0)
  assert.equal(shown().filter((w) => w.type === 'TEXT' && w.props.text !== '').length, 0)   // на главном экране нет ни баланса, ни цифр
})

await t('кнопки: 🧬 💀 🩸 / 🏠 🤖 📖 стоят там же, где стояли (первый ряд 192, второй 337 на странице со сдвигом экрана), размер 120', async () => {
  const y0 = byImg('i0.png').props.y
  assert.equal(byImg('i3.png').props.y - y0, 145)                 // кнопка 120 + зазор 25, как раньше
  assert.equal(byImg('i1.png').props.y, y0)
  assert.equal(byImg('i2.png').props.y, y0)
  assert.equal(byImg('i4.png').props.y, byImg('i3.png').props.y)
  assert.equal(byImg('i5.png').props.y, byImg('i3.png').props.y)
  assert.equal(byImg('i3.png').props.x, 8)                        // 🏠 — слева во втором ряду
  assert.equal(byImg('i4.png').props.x, 138)                      // 🤖 — по центру
  assert.equal(byImg('i5.png').props.x, 268)                      // 📖 — справа
  assert.equal(byImg('i0.png').props.w, 120)
  assert.equal(byImg('i6.png'), undefined)                        // 🧭 и прочих лишних кнопок нет
  assert.equal(topBtn(), undefined)                               // полоски над очередью («автостарт» коротким нажатием) больше нет
  const z = zoneBtn(1)
  assert.equal(z.props.y + z.props.h <= y0, true)                 // зоны очереди целиком над кнопками занятий
  assert.equal(z.props.y <= -31, true)                            // и начинаются от самого верха экрана (место бывшей полоски стало частью очереди)
})

const areaBg = () => buttons().filter((w) => w.props.normal_color === 0x050505 && w.props.text === '' && w.props.w > 300 && w.props.h > 150 && !w.props.normal_src).pop()   // область занятий (фон)
const cellsShown = () => byImg('i0.png') !== undefined
const EM = ['🧬', '💀', '🩸', '🏠', '🤖', '📖']
const PAT = [5, 2, 1, 2, 0, 2, 1, 2]
const DQ = (p) => [0, 1, 2, 3, 4, 5].map((k) => PAT[(p + k) % PAT.length])   // бесконечная очередь 📖🩸💀🩸🧬🩸💀🩸: ближайшие шесть, если первым стоит элемент шаблона p (в номерах кнопок)
const D = (p) => ({ queue: DQ(p).map((k) => EM[k]), qp: p % 2, sv: null })       // состояние «бесконечная очередь на месте p» для reboot
const F = (arr) => ({ queue: arr, sv: arr, qp: 0 })                                       // конечная очередь (как моно-очередь) — короткая, чтобы не ждать
// перезапуск страницы с подставленным состоянием (например, короткой очередью): настройки и всё остальное сохраняется как было
const reboot = async (patch) => {
  page.onDestroy()
  globalThis.__W.forEach((w) => { w.alive = false })
  const st = JSON.parse(globalThis.__LS.st)
  Object.assign(st, patch)
  globalThis.__LS.st = JSON.stringify(st)
  page.onInit()
  page.build()
  await sleep(60)
  await sleep(2100)   // отпускание пальца после предыдущего долгого нажатия не считается нажатием
}

await t('бесконечная очередь: на экране сразу ближайшие шесть — 🧬🩸 🧬🩸 🧬🩸 одним рядом; списка сохранённых очередей нет; долгое нажатие запускает моно-секундомер: 00:00 вперёд без предела, телефону по ходу ничего не уходит', async () => {
  assert.deepEqual(queueNow(), DQ(0))                            // очередь не вводилась: шесть значков, 🧬🩸 ×3
  const ys = queueBtns().map((w) => w.props.y)
  assert.equal(new Set(ys).size, 1)                              // один ряд
  assert.equal(ys.length, 6)                                     // шесть значков
  await sleep(2100)
  const before = phone.got.length
  hold(byImg('i0.png'))                                          // долгое — запуск моно
  await sleep(40)
  const r = runBtn()
  assert.equal(r !== undefined, true)
  assert.equal(/^00:0\d$/.test(r.props.text), true)              // секундомер с 00:00, а не обратный отсчёт 30:00
  assert.equal(imgs().includes('o0.png'), true)
  skew += 90 * 1000
  await sleep(1300)
  assert.equal(/^01:[3-4]\d$/.test(runBtn().props.text), true)   // вперёд: 01:30 и дальше
  skew += 60 * 60 * 1000
  await sleep(1300)
  const longText = runBtn().props.text
  assert.equal(/^1:0[12]:\d\d$/.test(longText), true)            // с часа — ч:мм:сс, без предела
  assert.equal(runBtn().props.text_size, 76)                      // и шрифт меньше, чтобы поместилось
  assert.equal(phone.got.length, before)                         // пока идёт — телефону ничего
  await sleep(900)
  hold(runBtn())                                                 // остановка: всё время уходит телефону
  await sleep(1500)
  assert.equal(runBtn(), undefined)
  assert.equal(phone.got.length > before, true)
  assert.deepEqual(queueNow(), DQ(0))                            // моно-секундомер очередь не трогает
  await sleep(2100)
})

await t('автостарт — короткое нажатие по центру очереди; отпускание пальца не ставит паузу; идёт розовый экран: нажатие — пауза 🩸 и возврат, долгое нажатие — остановка и выключение автостарта', async () => {
  await sleep(2100)
  const q = queueNow()                                           // бесконечная очередь
  assert.deepEqual(q, DQ(0))
  press(zoneBtn(1))
  await sleep(30)
  assert.equal(runBtn() !== undefined, true)                     // занятие из начала очереди пошло
  assert.equal(runBtn().props.text, '30:00')                     // полчаса, цифры мм:сс
  assert.equal(imgs().includes('o2.png'), false)                 // автостарт коротким нажатием: никакого лишнего нажатия потом нет, пауза 🩸 не включилась
  assert.deepEqual(queueNow().length > 0, true)                  // над цифрами остаток очереди
  assert.equal(imgs().includes('o' + q[0] + '.png'), true)       // под цифрами эмодзи идущего занятия
  await sleep(900)
  const before = queueNow()
  press(runBtn())                                                // нажатие: временная пауза 🩸, очередь та же
  await sleep(30)
  assert.equal(imgs().includes('o2.png'), true)
  assert.deepEqual(queueNow(), before)
  press(runBtn())                                                // повторное нажатие: возврат
  await sleep(30)
  assert.equal(imgs().includes('o' + q[0] + '.png'), true)
  hold(runBtn())                                                 // стоп занятия — долгое нажатие
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('очередь нельзя ни ввести, ни удалить: долгое нажатие слева и справа ничего не делает; короткое по центру — автостарт; остановка оставляет остаток очереди, следующий запуск продолжает с него', async () => {
  await sleep(2100)
  const q0 = queueNow()
  assert.deepEqual(q0, DQ(0))
  hold(zoneBtn(2))                                               // долгое справа — раньше удаляло очередь
  await sleep(10)
  assert.deepEqual(queueNow(), q0)
  await sleep(2100)
  hold(zoneBtn(0))                                               // долгое слева — раньше вводило очередь
  await sleep(10)
  assert.deepEqual(queueNow(), q0)
  assert.equal(runBtn(), undefined)
  assert.equal(buttons().some((w) => w.props.text === 'Выкл.'), false)   // экран отдыха от долгого нажатия не открылся
  assert.equal(buttons().filter((w) => w.props.text_size === 18).length, 0)   // журнала нет
  assert.equal(texts().some((x) => /мин/.test(x)), false)        // экрана настройки нет
  await sleep(2100)
  press(zoneBtn(1))
  await sleep(30)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o5.png'), true)                  // пошла первая из очереди: 📖
  assert.deepEqual(queueNow(), q0)
  hold(runBtn())                                                 // остановка совсем
  await sleep(30)
  assert.equal(runBtn(), undefined)
  assert.deepEqual(queueNow(), q0)                               // очередь осталась
  await sleep(2100)
  hold(zoneBtn(2))                                               // и удалить её по-прежнему нельзя
  await sleep(10)
  assert.deepEqual(queueNow(), q0)
})

await t('моно-занятие (секундомер): цифры мм:сс идут вперёд от 00:00; настройки и тестового режима нет', async () => {
  await sleep(900)
  hold(byImg('i2.png'))
  await sleep(30)
  const r = runBtn()
  assert.equal(r !== undefined && /^00:0\d$/.test(r.props.text), true)
  hold(r)
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('идёт 🩸 (обычный запуск): нажатие на цифры розового экрана ничего не делает; цифры мм:сс, внизу 🩸, вверху 🔄🩸', async () => {
  await sleep(900)
  hold(byImg('i2.png'))                                         // занятие 🩸 идёт
  await sleep(900)                                              // отпускание пальца после долгого нажатия (оно запустило занятие) ещё 0,8 секунды нажатием не считается
  assert.equal(runBtn() !== undefined, true)
  assert.equal(zoneBtn(0), undefined)                            // главный экран закрыт розовым
  assert.deepEqual(queueNow(), [6, 2])                           // 🔄🩸 над цифрами
  assert.equal(imgs().includes('o2.png'), true)                  // 🩸 под цифрами
  assert.equal(runBtn().props.color, 0xffffff)                   // цифры белые
  press(runBtn())                                                // 🩸 уже идёт — ничего не происходит
  await sleep(30)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o2.png'), true)
  hold(runBtn())
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('🏠 — обычное занятие: кнопка запускает розовый экран с 🏠 (🔄🏠 сверху, o3 снизу); нажатие на цифры — пауза 🩸 и возврат; серого экрана нет', async () => {
  await sleep(900)
  hold(byImg('i3.png'))
  await sleep(900)                                              // отпускание пальца после долгого нажатия (оно запустило занятие) ещё 0,8 секунды нажатием не считается
  assert.equal(runBtn() !== undefined, true)
  assert.equal(buttons().some((w) => w.props.normal_color === 0x8c8c8c), false)
  assert.deepEqual(queueNow(), [6, 3])
  assert.equal(imgs().includes('o3.png'), true)
  press(runBtn())                                                // пауза 🩸
  await sleep(30)
  assert.deepEqual(queueNow(), [6, 2])
  assert.equal(imgs().includes('o2.png'), true)
  press(runBtn())                                                // возврат к 🏠
  await sleep(30)
  assert.deepEqual(queueNow(), [6, 3])
  hold(runBtn())
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('зелёная пауза: нажатие на верхнюю часть (над цифрами) — весь экран зелёный, белые цифры 05:00, без значков; нажатие на зелёный — назад к занятию', async () => {
  await sleep(900)
  hold(byImg('i4.png'))                                         // 🤖
  await sleep(900)                                              // отпускание пальца после долгого нажатия (оно запустило занятие) ещё 0,8 секунды нажатием не считается
  assert.equal(runBtn() !== undefined, true)
  assert.equal(pinkTop() !== undefined, true)                    // верхняя часть розового экрана есть
  assert.equal(pinkTop().props.h < 257, true)                    // и заканчивается выше цифр
  press(pinkTop())
  await sleep(30)
  assert.equal(runBtn(), undefined)
  assert.equal(pinkTop(), undefined)
  const g = greenBtn()
  assert.equal(g !== undefined, true)
  assert.equal(g.props.color, 0xffffff)                          // цифры белые
  assert.equal(g.props.text === '05:00' || g.props.text === '04:59', true)
  assert.equal(queueNow().length, 0)                             // значков очереди нет
  assert.equal(imgs().some((s) => /^o\d\.png$/.test(s)), false)   // и эмодзи под цифрами нет
  press(g)                                                       // вернуться раньше срока
  await sleep(30)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)
  assert.deepEqual(queueNow(), [6, 4])                           // 🔄🤖
  hold(runBtn())
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('зелёная пауза: значок очереди на розовом экране — тоже верхняя часть; пять минут прошли — вибрация-возврат: розовый экран сам, занятие с того же места; на телефон за паузу ничего не уходит', async () => {
  await sleep(900)
  const before = phone.got.length
  hold(byImg('i5.png'))                                         // 📖
  await sleep(900)                                              // отпускание пальца после долгого нажатия (оно запустило занятие) ещё 0,8 секунды нажатием не считается
  const icon = queueBtns()[0]                                    // значок 🔄 над цифрами
  press(icon)
  await sleep(30)
  assert.equal(greenBtn() !== undefined, true)
  skew += 5 * 60 * 1000 + 1500                                   // пять минут прошли
  await sleep(1300)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // розовый экран вернулся сам
  assert.deepEqual(queueNow(), [6, 5])
  assert.equal(phone.got.slice(before).some((p) => p.t === 'blood' || p.t === 'done' || p.t === 'mlog'), false)   // пауза ничего не отправила
  hold(runBtn())                                                 // долгое нажатие — остановка
  await sleep(30)
  assert.equal(runBtn(), undefined)
})

await t('зелёная пауза: долгое нажатие на зелёный экран — остановка совсем, главный экран; верх розового при паузе 🩸 зелёную не включает', async () => {
  await sleep(900)
  hold(byImg('i4.png'))
  await sleep(900)                                              // отпускание пальца после долгого нажатия (оно запустило занятие) ещё 0,8 секунды нажатием не считается
  press(runBtn())                                                // пауза 🩸
  await sleep(30)
  press(pinkTop())                                               // зелёную поверх паузы 🩸 не включить
  await sleep(30)
  assert.equal(greenBtn(), undefined)
  press(runBtn())                                                // возврат
  await sleep(30)
  press(pinkTop())
  await sleep(30)
  hold(greenBtn())
  await sleep(30)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn(), undefined)
  assert.equal(zoneBtn(0) !== undefined, true)                   // главный экран
})

await t('очередь: шесть значков одним рядом одного размера 60, заметно выше кнопок; при меньшем числе размер и высота не меняются', async () => {
  await sleep(2100)
  const six = queueBtns()
  assert.equal(six.length, 6)
  assert.equal(six.every((w) => w.props.w === 60 && w.props.h === 60 && w.props.y === six[0].props.y), true)
  assert.equal(six[0].props.y < byImg('i0.png').props.y - 120, true)            // очередь заметно выше кнопок
  await reboot(F(['🧬', '🩸', '💀']))
  const one = queueBtns()
  assert.equal(one.length, 3)                                                    // остаток из трёх: тот же ряд, тот же размер
  assert.equal(one.every((w) => w.props.w === 60 && w.props.h === 60 && w.props.y === six[0].props.y), true)
  await reboot(D(0))                                                             // обратно бесконечная очередь
  assert.equal(queueBtns().length, 6)
})

const restRowsAll = () => buttons().filter((w) => w.props.w === 300 && w.props.h === 58).sort((a, b) => a.props.y - b.props.y)
const restOpts = () => restRowsAll().slice(0, 3)             // три строки Выкл. / 1 > / 2 >
const tzBtns = () => buttons().filter((w) => w.props.h === 58 && w.props.w === 96 && w.props.radius === 16).sort((a, b) => a.props.x - b.props.x)   // четвёртая строка: Выкл. / 🌴 > 🪦 / 🪦 > 🌴
const restStart = () => { const r = restRowsAll(); return r.length > 3 ? r[3] : undefined }   // кнопка «Начало с» — четвёртая из широких (под строками)
const restTog = (name) => buttons().find((w) => w.props.h === 58 && w.props.text === name)
const restSel = () => restOpts().map((w) => w.props.normal_color === GREEN)   // какая из трёх строк выбрана
const togOn = (name) => restTog(name).props.normal_color === GREEN

await t('как часто отдыхать: обычное нажатие слева открывает экран Выкл. / 1 > 🌴 / 2 > 🌴, строка пары Выкл. / 🌴 > 🪦 / 🪦 > 🌴 и кнопки Очереди, Моно; по умолчанию выкл., в очередях включено, в моно выключено; выбор сразу сохраняется; долгое нажатие закрывает', async () => {
  await sleep(2100)
  press(zoneBtn(0))
  await sleep(30)
  assert.equal(zoneBtn(0), undefined)                            // главный экран спрятан
  assert.equal(byImg('i0.png'), undefined)
  const opts = restOpts()
  assert.equal(opts.length, 3)
  assert.equal(opts[0].props.text, 'Выкл.')
  assert.deepEqual(buttons().filter((w) => /^\d >$/.test(w.props.text)).sort((a, b) => a.props.y - b.props.y).map((w) => w.props.text), ['1 >', '2 >'])
  assert.equal(imgs().filter((x) => x === 'r7.png').length, 2)   // два значка 🌴 в строках
  assert.equal(tzBtns().length, 3)                               // четвёртая строка — три кнопки пары
  assert.equal(tzBtns()[0].props.text, 'Выкл.')
  assert.deepEqual(tzBtns().map((w) => w.props.normal_color === GREEN), [true, false, false])   // по умолчанию 🪦 выкл.
  assert.equal(imgs().filter((x) => x === 'r7s.png').length, 2)  // в 🌴 > 🪦 и 🪦 > 🌴 по значку 🌴 и 🪦
  assert.equal(imgs().filter((x) => x === 'r8s.png').length, 2)
  assert.equal(tzBtns()[0].props.y > opts[2].props.y, true)      // строка пары под тремя строками
  press(tzBtns()[1])                                             // 🌴 > 🪦
  await sleep(20)
  assert.deepEqual(tzBtns().map((w) => w.props.normal_color === GREEN), [false, true, false])
  press(tzBtns()[2])                                             // 🪦 > 🌴
  await sleep(20)
  assert.deepEqual(tzBtns().map((w) => w.props.normal_color === GREEN), [false, false, true])
  press(tzBtns()[0])                                             // и обратно: выкл. (дальше проверки идут без 🪦)
  await sleep(20)
  assert.deepEqual(tzBtns().map((w) => w.props.normal_color === GREEN), [true, false, false])
  assert.equal(imgs().filter((x) => x === 'r2.png').length, 1)   // «Начало с 🩸» (по умолчанию): значок 🩸
  assert.equal(buttons().some((w) => w.props.text === 'Начало с'), true)
  assert.equal(restStart() !== undefined && restStart().props.y > restTog('Очереди').props.y, true)   // кнопка — одна строка под переключателями
  assert.equal(opts[0].props.y < opts[1].props.y && opts[1].props.y < opts[2].props.y, true)   // друг под другом
  assert.equal(restTog('Очереди').props.y > opts[2].props.y, true)                             // переключатели под строками
  assert.equal(restTog('Очереди').props.x < restTog('Моно').props.x, true)
  assert.deepEqual(restSel(), [true, false, false])              // по умолчанию — выкл.
  assert.equal(togOn('Очереди'), true)                           // в очередях включено
  assert.equal(togOn('Моно'), false)                             // в моно выключено
  press(restOpts()[1])                                           // 1 > 🌴
  await sleep(20)
  assert.deepEqual(restSel(), [false, true, false])
  press(restOpts()[2])                                           // 2 > 🌴
  await sleep(20)
  assert.deepEqual(restSel(), [false, false, true])
  press(restTog('Моно'))
  press(restTog('Очереди'))
  await sleep(20)
  assert.equal(togOn('Моно'), true)
  assert.equal(togOn('Очереди'), false)
  press(restTog('Очереди'))
  press(restTog('Моно'))
  press(restOpts()[1])                                           // оставляем 1 > 🌴, в очередях включено, в моно выключено
  await sleep(20)
  assert.deepEqual(restSel(), [false, true, false])
  assert.equal(togOn('Очереди'), true)
  assert.equal(togOn('Моно'), false)
  hold(restOpts()[0])                                            // долгое нажатие закрывает
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
  assert.equal(restOpts().length, 0)
  await sleep(900)
  press(zoneBtn(0))                                              // выбор сохранился
  await sleep(30)
  assert.deepEqual(restSel(), [false, true, false])
  hold(restOpts()[1])
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
})

await t('отдых после каждого занятия: зелёный экран 05:00, над цифрами очередь без выполненного, под цифрами 🌴 (нажатие его не прерывает); потом следующее; после последнего занятия отдыха нет, а на экране следующая очередь (не запущена); телефону об отдыхе ничего не уходит', async () => {
  await reboot(F(['🩸', '🧬', '💀']))               // короткая очередь, чтобы не ждать двенадцать занятий
  const before = phone.got.length
  press(zoneBtn(1))                                              // автостарт: 🩸 🧬 💀 (отдых после каждого занятия)
  await sleep(40)
  assert.equal(runBtn() !== undefined, true)                     // сначала занятие
  assert.deepEqual(queueNow(), [2, 0, 1])
  skew += 30 * 60 * 1000 + 1500                                  // 🩸 прошла
  await sleep(1300)
  const g = greenBtn()
  assert.equal(g !== undefined, true)
  assert.equal(/^(05:00|04:5\d)$/.test(g.props.text), true)      // отдых 5 минут (идёт уже секунду-другую: время страницы перемотано)
  assert.deepEqual(imgs().filter((x) => /^o\d/.test(String(x))), ['o7.png'])   // под цифрами — 🌴, занятия нет
  assert.deepEqual(queueNow(), [0, 1])                           // очередь: 🧬 💀
  assert.equal(pinkTop(), undefined)
  await sleep(900)
  press(g)                                                       // зелёный отдых нажатием не прерывается
  await sleep(30)
  assert.equal(greenBtn() !== undefined, true)
  skew += 5 * 60 * 1000 + 1500                                   // отдых прошёл
  await sleep(1300)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // пошла 🧬
  assert.equal(imgs().includes('o0.png'), true)
  assert.deepEqual(queueNow(), [0, 1])
  skew += 30 * 60 * 1000 + 1500                                  // 🧬 прошла
  await sleep(1300)
  assert.equal(greenBtn() !== undefined, true)                   // после занятия — отдых
  assert.deepEqual(queueNow(), [1])
  skew += 5 * 60 * 1000 + 1500
  await sleep(1300)
  assert.equal(runBtn() !== undefined, true)                     // пошла 💀 — последняя
  skew += 30 * 60 * 1000 + 1500
  await sleep(1300)
  await sleep(150)
  assert.equal(greenBtn(), undefined)                            // после последней отдыха нет
  assert.equal(runBtn(), undefined)
  assert.equal(zoneBtn(0) !== undefined, true)                   // главный экран, очередь кончилась и ничего не идёт
  assert.deepEqual(queueNow(), DQ(0))                            // на её месте снова бесконечная очередь: 🧬🩸 ×3
  await sleep(1500)
  assert.equal(runBtn(), undefined)                              // сама не запустилась
  const got = phone.got.slice(before)
  const ql = got.find((p) => p.t === 'qlog')
  assert.equal(ql !== undefined && ql.q === '🩸🧬💀' && ql.m === '111', true)
  assert.equal(JSON.stringify(got).includes('🌴'), false)        // отдых телефону не уходит
})

await t('отдых в моно: у секундомера периодического отдыха нет (сколько бы он ни шёл); только «Начало с 🌴» — сначала отдых, потом секундомер с 00:00; долгое нажатие — остановка', async () => {
  await sleep(2100)
  press(zoneBtn(0))                                              // как часто отдыхать
  await sleep(30)
  press(restTog('Моно'))                                         // в моно тоже
  await sleep(20)
  hold(restOpts()[0])
  await sleep(2100)
  hold(byImg('i0.png'))                                          // 🧬 долгим нажатием — моно (начало с 🩸)
  await sleep(900)
  assert.equal(runBtn() !== undefined, true)
  skew += 40 * 60 * 1000 + 1500
  await sleep(1300)
  assert.equal(greenBtn(), undefined)                            // отдыха нет, секундомер идёт дальше
  assert.equal(/^40:\d\d$/.test(runBtn().props.text), true)
  hold(runBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
  await sleep(2100)
  press(zoneBtn(0))                                              // «Начало с 🌴»
  await sleep(30)
  press(restStart())
  await sleep(20)
  hold(restOpts()[0])
  await sleep(2100)
  hold(byImg('i0.png'))                                          // моно начинается с отдыха
  await sleep(40)
  assert.equal(greenBtn() !== undefined, true)
  assert.equal(imgs().includes('o7.png'), true)
  assert.deepEqual(queueNow(), [6, 0])                           // 🔄 🧬, как на розовом экране
  skew += 5 * 60 * 1000 + 1500
  await sleep(1300)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // потом секундомер с 00:00
  assert.equal(/^00:0\d$/.test(runBtn().props.text), true)
  assert.equal(imgs().includes('o0.png'), true)
  hold(runBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
  await sleep(2100)
  press(zoneBtn(0))                                              // возвращаем: «Начало с 🩸», выкл., «Моно» выключено
  await sleep(30)
  press(restStart())
  press(restTog('Моно'))
  press(restOpts()[0])
  await sleep(20)
  assert.deepEqual(restSel(), [true, false, false])
  assert.equal(togOn('Моно'), false)
  assert.equal(imgs().includes('r2.png'), true)
  hold(restOpts()[0])
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
})
await t('начало с 🌴: кнопка «Начало с» переключает 🩸 / 🌴 и сохраняется; при «Начало с 🌴» запуск очереди сразу идёт с отдыха, при «Начало с 🩸» — с занятия', async () => {
  await sleep(2100)
  press(zoneBtn(0))
  await sleep(30)
  assert.equal(imgs().includes('r2.png'), true)                  // сейчас «Начало с 🩸»
  press(restOpts()[1])                                           // 1 > 🌴
  press(restStart())                                             // → «Начало с 🌴»
  await sleep(20)
  assert.equal(imgs().filter((x) => x === 'r7.png').length, 3)   // две в строках и одна в кнопке «Начало с»
  assert.equal(imgs().includes('r2.png'), false)
  hold(restOpts()[0])
  await sleep(1100)
  press(zoneBtn(0))                                              // выбор сохранился
  await sleep(30)
  assert.equal(imgs().filter((x) => x === 'r7.png').length, 3)
  hold(restOpts()[0])
  await reboot(F(['🩸', '💀']))                    // короткая очередь: 🩸 💀
  press(zoneBtn(1))                                              // автостарт
  await sleep(40)
  const g = greenBtn()
  assert.equal(g !== undefined, true)                            // сначала отдых
  assert.equal(runBtn(), undefined)
  assert.deepEqual(queueNow(), [2, 1])                           // очередь целиком, ничего не выполнено
  skew += 5 * 60 * 1000 + 1500
  await sleep(1300)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // потом занятие
  assert.equal(imgs().includes('o2.png'), true)
  hold(runBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
  // «Начало с 🩸»: сразу занятие
  await sleep(2100)
  press(zoneBtn(0))
  await sleep(30)
  press(restStart())
  await sleep(20)
  assert.equal(imgs().includes('r2.png'), true)
  hold(restOpts()[0])
  await sleep(1100)
  press(zoneBtn(1))                                              // очередь 🩸 💀 осталась — запуск
  await sleep(40)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // с занятия
  hold(runBtn())
  await sleep(40)
  // возвращаем настройки: выкл.
  await sleep(2100)
  press(zoneBtn(0))
  await sleep(30)
  press(restOpts()[0])
  await sleep(20)
  assert.deepEqual(restSel(), [true, false, false])
  hold(restOpts()[0])
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
})

const SB = 80                                                      // сторона кнопки выбора длительности на полной высоте страницы

await t('настройка длительности: долгое нажатие по центру очереди открывает экран с четырьмя эмодзи (малая 🌴, большая 🌴, 🪦, 🩸), значениями над ними и кнопками 2 3 5 7 / 10 15 20 25 / 30 40 50 60 (12 штук, 4 + 4 + 4); выбор сразу работает; долгое нажатие закрывает', async () => {
  await sleep(2100)
  hold(zoneBtn(1))
  await sleep(900)                                               // отпускание пальца сразу после долгого нажатия выбором не считается
  assert.equal(zoneBtn(0), undefined)                            // главный экран спрятан
  assert.equal(byImg('i0.png'), undefined)
  const nums = buttons().filter((w) => w.props.h === SB).sort((a, b) => a.props.y - b.props.y || a.props.x - b.props.x)
  assert.deepEqual(nums.map((w) => w.props.text), ['2', '3', '5', '7', '10', '15', '20', '25', '30', '40', '50', '60'])
  assert.equal(nums[0].props.y === nums[3].props.y && nums[4].props.y > nums[0].props.y && nums[4].props.y === nums[7].props.y && nums[8].props.y > nums[4].props.y && nums[8].props.y === nums[11].props.y, true)   // три ряда: 4 + 4 + 4
  const vals = () => buttons().filter((w) => w.props.h === 50).sort((a, b) => a.props.x - b.props.x).map((w) => w.props.text)
  assert.deepEqual(vals(), ['5', '30', '5', '30'])               // над малой 🌴 — отдых 5, над большой 🌴 — длинный отдых 30, над 🪦 — 5, над 🩸 — занятие 30
  const palm = byImg('o7s.png')                                  // малая 🌴 (обычный отдых)
  const big = byImg('o7.png')                                    // большая 🌴 (длинный отдых)
  const tomb = byImg('o8s.png')                                  // 🪦: размер и положение как у малой 🌴
  const blood = byImg('o2.png')
  assert.equal(palm.props.x < big.props.x && big.props.x < tomb.props.x && tomb.props.x < blood.props.x, true)   // слева направо: 🌴 🌴 🪦 🩸
  assert.equal(tomb.props.w, palm.props.w)                       // 🪦 того же размера, что малая 🌴 (63), большая и 🩸 — 90
  assert.equal(tomb.props.y, palm.props.y)
  assert.equal(palm.props.w, 63)
  assert.equal(big.props.w, 90)
  assert.equal(blood.props.w, 90)
  assert.equal(palm.props.y + palm.props.w, big.props.y + big.props.w)   // малая 🌴 начинается внизу там же, где большая
  assert.equal(palm.props.y > buttons().find((w) => w.props.h === 50).props.y, true)   // значения выше эмодзи
  assert.equal(big.props.y + 90 <= nums[0].props.y, true)        // кнопки под эмодзи
  const cur = () => buttons().filter((w) => w.props.h === SB && (w.props.normal_color === PINK || w.props.normal_color === GREEN)).map((w) => w.props.text + (w.props.normal_color === PINK ? 'p' : 'g'))
  assert.deepEqual(cur(), ['30p'])                               // выбрана 🩸: 30 розовая
  press(buttons().find((w) => w.props.h === SB && w.props.text === '10'))
  await sleep(20)
  assert.deepEqual(vals(), ['5', '30', '5', '10'])
  assert.deepEqual(cur(), ['10p'])
  press(byImg('o7s.png'))                                        // выбрать малую 🌴
  await sleep(20)
  assert.deepEqual(cur(), ['5g'])                                // у 🌴 зелёная
  press(buttons().find((w) => w.props.h === SB && w.props.text === '20'))
  await sleep(20)
  assert.deepEqual(vals(), ['20', '30', '5', '10'])
  assert.deepEqual(cur(), ['20g'])
  press(byImg('o7.png'))                                         // выбрать большую 🌴
  await sleep(20)
  assert.deepEqual(cur(), ['30g'])
  press(buttons().find((w) => w.props.h === SB && w.props.text === '25'))
  await sleep(20)
  assert.deepEqual(vals(), ['20', '25', '5', '10'])
  press(byImg('o8s.png'))                                        // выбрать 🪦
  await sleep(20)
  assert.deepEqual(cur(), ['5g'])
  press(buttons().find((w) => w.props.h === SB && w.props.text === '3'))
  await sleep(20)
  assert.deepEqual(vals(), ['20', '25', '3', '10'])              // четыре значения независимы
  assert.deepEqual(cur(), ['3g'])
  hold(buttons().find((w) => w.props.h === SB && w.props.text === '5'))   // долгое нажатие закрывает
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
  assert.equal(buttons().filter((w) => w.props.h === SB).length, 0)
  await sleep(1100)                                              // кнопки занятий возвращаются на следующем тике (раз в секунду)
  // отдых 20 минут (занятие 🩸 в моно — секундомер, его длительность на экране не видна)
  hold(byImg('i2.png'))
  await sleep(900)
  assert.equal(/^00:0\d$/.test(runBtn().props.text), true)
  press(pinkTop())                                               // пятиминутная пауза берёт длину отдыха: 20 минут
  await sleep(40)
  assert.equal(['20:00', '19:59'].includes(greenBtn().props.text), true)
  hold(greenBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
})

const gRegions = () => buttons().filter((w) => w.props.normal_color === GREEN && w.props.text === '' && w.props.w === 432).sort((a, b) => a.props.y - b.props.y)   // верх и низ зелёного экрана отдыха (на всю ширину)

await t('длинный отдых (большая 🌴): короткое нажатие справа — одноразовый таймер на выбранное время (по умолчанию 30), зелёный экран без очереди сверху, под цифрами 🌴; верх (над цифрами) ставит на паузу, низ (с пальмой) прерывает; пауза держится час', async () => {
  await sleep(2100)
  hold(zoneBtn(1))                                               // настройка длительности
  await sleep(900)
  press(byImg('o7.png'))                                         // большая 🌴
  press(buttons().find((w) => w.props.h === SB && w.props.text === '20'))
  await sleep(20)
  assert.deepEqual(buttons().filter((w) => w.props.h === 50).sort((a, b) => a.props.x - b.props.x).map((w) => w.props.text), ['20', '20', '3', '10'])
  hold(buttons().find((w) => w.props.h === SB && w.props.text === '5'))
  await sleep(1100)
  press(zoneBtn(2))                                              // короткое справа — длинный отдых
  await sleep(40)
  assert.equal(zoneBtn(0), undefined)                            // главный экран спрятан
  let g = greenBtn()
  assert.equal(g !== undefined, true)
  assert.equal(['20:00', '19:59'].includes(g.props.text), true)  // 20 минут, а не 5
  assert.deepEqual(queueNow(), [])                               // над цифрами очереди нет (это не очередь)
  assert.deepEqual(imgs().filter((x) => /^o\d/.test(String(x))), ['o7.png'])   // под цифрами — 🌴
  let reg = gRegions()
  assert.equal(reg.length, 2)                                    // две области: верх и низ
  const gy = g.props.y                                           // верх экрана, высота экрана и середина (там цифры)
  const gm = gy + g.props.h / 2
  assert.equal(reg[0].props.y, gy)                               // верх — от верха экрана и до цифр
  assert.equal(reg[0].props.y + reg[0].props.h <= gm - 40, true)
  assert.equal(reg[1].props.y >= gm + 40 - 1, true)              // низ — от нижнего края цифр и до низа экрана (с пальмой)
  assert.equal(reg[1].props.y + reg[1].props.h, gy + g.props.h)
  assert.equal(reg[0].props.y + reg[0].props.h <= reg[1].props.y, true)   // цифры между ними
  skew += 5 * 60 * 1000                                          // прошло 5 минут
  await sleep(1300)
  assert.equal(/^(15:00|14:5\d)$/.test(greenBtn().props.text), true)
  await sleep(900)
  press(reg[0])                                                  // верх — пауза
  await sleep(40)
  assert.equal(greenBtn(), undefined)                            // таймер закрылся
  assert.equal(zoneBtn(0) !== undefined, true)                   // главный экран
  await sleep(1100)
  hold(byImg('i0.png'))                                         // пока отдых на паузе — другой таймер (🧬)
  await sleep(40)
  assert.equal(runBtn() !== undefined, true)
  hold(runBtn())                                                 // остановили занятие
  await sleep(40)
  await sleep(2100)
  skew += 30 * 60 * 1000                                         // прошло полчаса (меньше часа)
  press(zoneBtn(2))                                              // вернулись в длинный отдых
  await sleep(40)
  g = greenBtn()
  assert.equal(g !== undefined, true)
  assert.equal(/^(15:00|14:5\d)$/.test(g.props.text), true)      // продолжается с того же места: осталось 15 минут
  await sleep(900)
  reg = gRegions()
  press(reg[1])                                                  // низ (пальма) — прервать досрочно
  await sleep(40)
  assert.equal(greenBtn(), undefined)                            // конец, главный экран
  assert.equal(zoneBtn(0) !== undefined, true)
  await sleep(1100)
  press(zoneBtn(2))                                              // прерванный отдых не продолжается: заново, 20 минут
  await sleep(40)
  assert.equal(['20:00', '19:59'].includes(greenBtn().props.text), true)
  await sleep(900)
  press(gRegions()[0])                                           // пауза
  await sleep(40)
  assert.equal(greenBtn(), undefined)
  skew += 61 * 60 * 1000                                         // простоял на паузе больше часа
  await sleep(1100)
  press(zoneBtn(2))
  await sleep(40)
  assert.equal(['20:00', '19:59'].includes(greenBtn().props.text), true)   // начался с самого начала
  skew += 20 * 60 * 1000 + 1500                                  // дошёл до конца сам
  await sleep(1300)
  await sleep(100)
  assert.equal(greenBtn(), undefined)                            // одноразовый: закончился — главный экран
  assert.equal(zoneBtn(0) !== undefined, true)
  assert.deepEqual(phone.got.filter((p) => JSON.stringify(p).includes('🌴')), [])   // телефону ничего
})

await t('досрочный конец отдыха в очереди: нажатие на низ зелёного экрана (с пальмой) сразу запускает следующее занятие; верх обычного отдыха ничего не делает', async () => {
  await sleep(2100)
  press(zoneBtn(0))                                              // как часто отдыхать: после каждого занятия
  await sleep(30)
  press(restOpts()[1])
  await sleep(20)
  hold(restOpts()[0])
  await reboot(F(['🩸', '🧬', '💀']))               // короткая очередь: 🩸 🧬 💀
  press(zoneBtn(1))                                              // автостарт
  await sleep(40)
  skew += 10 * 60 * 1000 + 1500                                  // 🩸 (10 минут) прошла
  await sleep(1300)
  assert.equal(greenBtn() !== undefined, true)                   // отдых
  assert.deepEqual(queueNow(), [0, 1])
  const reg = gRegions()
  assert.equal(reg.length, 1)                                    // у обычного отдыха только низ: верхней области (паузы) нет
  await sleep(900)
  press(reg[0])                                                  // нажали на пальму — отдых прерван
  await sleep(40)
  assert.equal(greenBtn(), undefined)
  assert.equal(runBtn() !== undefined, true)                     // пошла 🧬 сразу
  assert.equal(imgs().includes('o0.png'), true)
  assert.deepEqual(queueNow(), [0, 1])
  hold(runBtn())                                                 // остановка совсем (очередь остаётся)
  await sleep(40)
  // возвращаем: отдых выкл.; длительности 30 / 5
  await sleep(2100)
  press(zoneBtn(0))
  await sleep(30)
  press(restOpts()[0])
  await sleep(20)
  hold(restOpts()[0])
  await sleep(2100)
  hold(zoneBtn(1))
  await sleep(900)
  press(byImg('o7s.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '5'))
  press(byImg('o7.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '30'))
  press(byImg('o8s.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '5'))
  press(byImg('o2.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '30'))
  await sleep(20)
  assert.deepEqual(buttons().filter((w) => w.props.h === 50).sort((a, b) => a.props.x - b.props.x).map((w) => w.props.text), ['5', '30', '5', '30'])
  hold(byImg('o2.png'))
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
})

await t('настройка длительности: возвращаем 30 и 5', async () => {
  await sleep(2100)
  hold(zoneBtn(1))                                               // открыть и вернуть 30 / 5
  await sleep(900)
  press(byImg('o7s.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '5'))
  await sleep(20)
  press(byImg('o7.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '30'))
  press(byImg('o8s.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '5'))
  press(byImg('o2.png'))
  press(buttons().find((w) => w.props.h === SB && w.props.text === '30'))
  await sleep(20)
  assert.deepEqual(buttons().filter((w) => w.props.h === 50).sort((a, b) => a.props.x - b.props.x).map((w) => w.props.text), ['5', '30', '5', '30'])
  hold(byImg('o2.png'))
  await sleep(30)
  assert.equal(zoneBtn(0) !== undefined, true)
})

await t('🪦: пара 🌴 > 🪦 — после большой 🌴 чёрный экран 🪦 (под цифрами 🪦, 05:00), потом главный экран; пара 🪦 > 🌴 — сначала чёрный, потом зелёный; нажатие на низ переводит дальше', async () => {
  const black = () => buttons().find((w) => w.props.normal_color === 0 && w.props.w === 396 && /^\d\d:\d\d$/.test(w.props.text))   // чёрный экран с цифрами
  const blackLow = () => buttons().filter((w) => w.props.normal_color === 0 && w.props.w === 432 && w.props.text === '').sort((a, b) => a.props.y - b.props.y).pop()
  const setPair = async (j) => { await sleep(2100); press(zoneBtn(0)); await sleep(30); press(tzBtns()[j]); await sleep(20); hold(restOpts()[0]); await sleep(1100) }
  await setPair(1)                                               // 🌴 > 🪦
  press(zoneBtn(2))                                              // большая 🌴
  await sleep(40)
  assert.equal(greenBtn() !== undefined, true)
  await sleep(900)
  press(gRegions()[1])                                           // низ — перейти дальше: 🪦
  await sleep(40)
  assert.equal(greenBtn(), undefined)
  assert.equal(['05:00', '04:59'].includes(black().props.text), true)   // 🪦: 5 минут, чёрный экран
  assert.equal(imgs().includes('o8.png') && !imgs().includes('o7.png'), true)   // под цифрами 🪦
  skew += 5 * 60 * 1000
  await sleep(1300)
  assert.equal(black(), undefined)                               // 🪦 кончилась — главный экран
  assert.equal(zoneBtn(0) !== undefined, true)
  await setPair(2)                                               // 🪦 > 🌴
  press(zoneBtn(2))
  await sleep(40)
  assert.equal(black() !== undefined && greenBtn() === undefined, true)   // сначала 🪦
  await sleep(900)
  press(blackLow())                                              // низ — дальше: большая 🌴
  await sleep(40)
  assert.equal(black(), undefined)
  assert.equal(greenBtn() !== undefined, true)
  assert.equal(imgs().includes('o7.png'), true)
  await sleep(900)
  press(gRegions()[1])                                           // и конец
  await sleep(40)
  assert.equal(greenBtn(), undefined)
  assert.equal(zoneBtn(0) !== undefined, true)
  await setPair(0)                                               // выкл.: дальше только отдых
})

await t('очередь чередования: нажатие на занятие запускает бесконечное чередование его и 🩸 (нажатое первым; для 🩸 — 🩸🩸🩸); обычная очередь отложена; долгое справа удаляет её, под ней обычная; сама не кончается', async () => {
  await reboot({ ...D(0), rf: 0, rz: 0 })
  assert.deepEqual(queueNow(), DQ(0))
  press(byImg('i2.png'))                                         // 🩸
  await sleep(40)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o2.png'), true)
  assert.deepEqual(queueNow(), [2, 2, 2, 2, 2, 2])               // над цифрами 🩸🩸🩸🩸🩸🩸
  hold(runBtn())                                                 // остановили
  await sleep(40)
  assert.equal(runBtn(), undefined)
  assert.deepEqual(queueNow(), [2, 2, 2, 2, 2, 2])               // очередь стоит на экране целиком
  await sleep(2100)
  hold(zoneBtn(2))                                               // удалить очередь
  await sleep(40)
  assert.deepEqual(queueNow(), DQ(0))                            // вместо неё обычная
  await sleep(2100)
  press(byImg('i5.png'))                                         // 📖: чередование 📖🩸 📖🩸 📖🩸
  await sleep(40)
  assert.equal(imgs().includes('o5.png'), true)                  // нажатое идёт первым
  assert.deepEqual(queueNow(), [5, 2, 5, 2, 5, 2])
  skew += 7 * 30 * 60 * 1000 + 3000                              // семь занятий прошли: очередь не кончилась, идёт восьмое (🩸)
  await sleep(1500)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o2.png'), true)
  assert.deepEqual(queueNow(), [2, 5, 2, 5, 2, 5])               // окно сдвинулось, по-прежнему шесть
  hold(runBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
  await sleep(2100)
  hold(zoneBtn(2))                                               // удалить
  await sleep(40)
  assert.deepEqual(queueNow(), DQ(0))                            // вернулась обычная очередь с того же места
  await sleep(1500)
  assert.equal(runBtn(), undefined)                              // сама не запускается
})

await t('бесконечная очередь не кончается: автостарт идёт сколько угодно занятий подряд, видны всегда шесть ближайших и окно сдвигается; остановка и перезапуск приложения помнят место', async () => {
  await reboot({ ...D(0), rf: 0, rz: 0 })
  press(zoneBtn(1))                                              // автостарт
  await sleep(40)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o5.png'), true)                  // первой пошла 📖
  skew += 3 * 30 * 60 * 1000 + 5 * 60 * 1000                     // три занятия прошли, идёт четвёртое
  await sleep(1500)
  assert.equal(runBtn() !== undefined, true)                     // очередь не кончилась, таймер идёт
  assert.equal(imgs().includes('o2.png'), true)                  // четвёртой стоит 🩸
  assert.deepEqual(queueNow(), DQ(3))                            // окно сдвинулось на три, снова шесть
  skew += 40 * 30 * 60 * 1000                                    // ещё сорок занятий (сутки с лишним)
  await sleep(2500)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(queueNow().length, 6)
  hold(runBtn())
  await sleep(40)
  assert.equal(runBtn(), undefined)
  assert.equal(queueBtns().length, 6)                            // на главном экране те же шесть
  const stopped = queueNow()
  await reboot({})                                               // закрыли и открыли приложение
  assert.deepEqual(queueNow(), stopped)
  press(zoneBtn(1))                                              // запуск продолжает с того же места
  await sleep(40)
  assert.equal(runBtn() !== undefined, true)
  assert.equal(imgs().includes('o' + stopped[0] + '.png'), true)
  hold(runBtn())
  await sleep(40)
  assert.deepEqual(queueNow(), stopped)
})

page.onDestroy()
console.log('\nВсе проверки страницы пройдены: ' + n)
process.exit(0)
