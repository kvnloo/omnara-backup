/** @vitest-environment happy-dom */

import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  AGENT_VIEW_MODE_STORAGE_KEY,
  agentViewPaths,
  isAgentViewMode,
  preferredAgentViewPath,
  readAgentViewMode,
  usePreferredAgentViewPath,
  writeAgentViewMode,
} from '@/lib/agent-view-mode'
import { setupTestRoot } from '@/test/react-act'

const dom = setupTestRoot()

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  window.localStorage.clear()
})

describe('agent-view-mode', () => {
  it('defaults to Event log when nothing is stored or storage contains an invalid value', () => {
    expect(readAgentViewMode()).toBe('events')
    expect(preferredAgentViewPath()).toBe(agentViewPaths.events)

    window.localStorage.setItem(AGENT_VIEW_MODE_STORAGE_KEY, 'unknown')
    expect(readAgentViewMode()).toBe('events')
    expect(preferredAgentViewPath()).toBe(agentViewPaths.events)
    expect(isAgentViewMode('unknown')).toBe(false)
    expect(isAgentViewMode(null)).toBe(false)
  })

  it('persists and reads back Chat, Traces, and Event log selections', () => {
    writeAgentViewMode('chat')
    expect(window.localStorage.getItem(AGENT_VIEW_MODE_STORAGE_KEY)).toBe('chat')
    expect(readAgentViewMode()).toBe('chat')
    expect(preferredAgentViewPath()).toBe(agentViewPaths.chat)

    writeAgentViewMode('traces')
    expect(window.localStorage.getItem(AGENT_VIEW_MODE_STORAGE_KEY)).toBe('traces')
    expect(readAgentViewMode()).toBe('traces')
    expect(preferredAgentViewPath()).toBe(agentViewPaths.traces)

    writeAgentViewMode('events')
    expect(window.localStorage.getItem(AGENT_VIEW_MODE_STORAGE_KEY)).toBe('events')
    expect(readAgentViewMode()).toBe('events')
    expect(preferredAgentViewPath()).toBe(agentViewPaths.events)
  })

  it('updates subscribed components on same-tab writes and cross-tab storage events', () => {
    function PreferredPathDisplay() {
      return <output>{usePreferredAgentViewPath()}</output>
    }

    act(() => {
      dom.root.render(<PreferredPathDisplay />)
    })
    expect(dom.container.textContent).toBe(agentViewPaths.events)

    act(() => {
      writeAgentViewMode('chat')
    })
    expect(dom.container.textContent).toBe(agentViewPaths.chat)

    // Unrelated storage events do not disturb the current value.
    act(() => {
      window.localStorage.setItem('other-key', 'value')
      window.dispatchEvent(new StorageEvent('storage', { key: 'other-key', newValue: 'value' }))
    })
    expect(dom.container.textContent).toBe(agentViewPaths.chat)

    // Cross-tab updates to the preference key propagate immediately.
    act(() => {
      window.localStorage.setItem(AGENT_VIEW_MODE_STORAGE_KEY, 'traces')
      window.dispatchEvent(
        new StorageEvent('storage', { key: AGENT_VIEW_MODE_STORAGE_KEY, newValue: 'traces' }),
      )
    })
    expect(dom.container.textContent).toBe(agentViewPaths.traces)

    // Storage clear (key === null) falls back to the default view.
    act(() => {
      window.localStorage.clear()
      window.dispatchEvent(new StorageEvent('storage', { key: null }))
    })
    expect(dom.container.textContent).toBe(agentViewPaths.events)
  })
})
