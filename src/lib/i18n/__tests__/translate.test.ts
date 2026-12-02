import { describe, expect, it } from 'vitest'
import { toZh } from '../translate'

describe('toZh', () => {
  it('translates exact strings, patterns and nested parts; keeps spaces and unknown text', () => {
    expect(toZh('Noise cancellation')).toBe('降噪')
    expect(toZh(' Press ')).toBe(' 点击 ')
    expect(toZh('1 of 2 online')).toBe('1/2 在线')
    expect(toZh('Setup failed. No reply from the receiver.')).toBe('设置失败。接收器无响应。')
    expect(toZh('LARK A2')).toBe('LARK A2')
    expect(toZh('constructor')).toBe('constructor')
  })
})
