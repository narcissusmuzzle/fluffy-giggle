globalThis.__LS = globalThis.__LS || {}
// globalThis.__LS_MODE: 'throw' — запись бросает ошибку (память полна)
export class LocalStorage {
  getItem(k, d) { return k in globalThis.__LS ? globalThis.__LS[k] : d }
  setItem(k, v) {
    const m = globalThis.__LS_MODE
    if (m === 'throw') throw new Error('storage full')
    globalThis.__LS[k] = v
  }
}
