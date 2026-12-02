/**
 * Language switch. Components and state keep their English strings (some are compared in code);
 * Chinese is applied to the rendered page only (text nodes and a few attributes) by a
 * MutationObserver, which runs before paint. Switching back restores the English originals.
 * Opt a subtree out with data-no-i18n.
 */
import { toZh } from './translate'

export type Lang = 'en' | 'zh'
const KEY = 'mc.lang'
const ATTRS = ['title', 'aria-label', 'placeholder'] as const
const SKIP = 'script,style,code,pre,textarea,[data-no-i18n]'

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'en' || v === 'zh') return v
  } catch {
    /* storage unavailable */
  }
  return typeof navigator !== 'undefined' && /^zh\b/i.test(navigator.language ?? '') ? 'zh' : 'en'
}

interface Pair {
  src: string
  out: string
}
const texts = new WeakMap<Text, Pair>()
const attrs = new WeakMap<Element, Map<string, Pair>>()

class I18n {
  lang: Lang = $state(initial())
  private observer: MutationObserver | null = null

  set(lang: Lang) {
    this.lang = lang
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* storage unavailable */
    }
    this.apply()
  }

  /** Call once, before the app mounts. */
  start() {
    this.observer = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach((n) => this.visit(n))
        else if (m.type === 'characterData') this.visit(m.target)
        else this.attr(m.target as Element, m.attributeName!)
      }
      this.observer!.takeRecords() // our own writes
    })
    this.apply()
  }

  private apply() {
    const o = this.observer
    if (!o) return
    o.disconnect()
    document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : 'en'
    this.visit(document.body)
    if (this.lang === 'zh') {
      o.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] })
    }
  }

  private visit(n: Node) {
    if (n instanceof Text) return this.text(n)
    if (!(n instanceof Element)) return
    const w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    for (let c: Node | null = n; c; c = w.nextNode()) {
      if (c instanceof Text) this.text(c)
      else for (const a of ATTRS) this.attr(c as Element, a)
    }
  }

  private text(n: Text) {
    if (n.parentElement?.closest(SKIP)) return
    const old = texts.get(n)
    const src = old && n.data === old.out ? old.src : n.data
    const out = this.lang === 'zh' ? toZh(src) : src
    if (out !== src) texts.set(n, { src, out })
    else texts.delete(n)
    if (n.data !== out) n.data = out
  }

  private attr(el: Element, name: string) {
    const now = el.getAttribute(name)
    if (now === null || el.closest(SKIP)) return
    const map = attrs.get(el)
    const old = map?.get(name)
    const src = old && now === old.out ? old.src : now
    const out = this.lang === 'zh' ? toZh(src) : src
    if (out === src) map?.delete(name)
    else if (map) map.set(name, { src, out })
    else attrs.set(el, new Map([[name, { src, out }]]))
    if (now !== out) el.setAttribute(name, out)
  }
}

export const i18n = new I18n()
