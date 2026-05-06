<div align="center">
  <h1> 30 Days Of React: Advanced Custom Hooks</h1>
  <a class="header-badge" target="_blank" href="https://www.linkedin.com/in/asabeneh/">
  <img src="https://img.shields.io/badge/style--5eba00.svg?label=LinkedIn&logo=linkedin&style=social">
  </a>
  <a class="header-badge" target="_blank" href="https://twitter.com/Asabeneh">
  <img alt="Twitter Follow" src="https://img.shields.io/twitter/follow/asabeneh?style=social">
  </a>

<sub>Author:
<a href="https://www.linkedin.com/in/asabeneh/" target="_blank">Asabeneh Yetayeh</a><br>
<small> October, 2020</small>
</sub>

</div>

[<< Day 35](../35_Day_Testing/35_testing.md) | [Day 37>>](../37_Day_React_Suspense/37_react_suspense.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_36.jpg)

- [Advanced Custom Hooks](#advanced-custom-hooks)
  - [Hook Composition Patterns](#hook-composition-patterns)
  - [Building useLocalStorage Hook](#building-uselocalstorage-hook)
  - [Building useDebounce Hook](#building-usedebounce-hook)
  - [Building useMediaQuery Hook](#building-usemediaquery-hook)
  - [Building usePrevious Hook](#building-useprevious-hook)
  - [Building useAsync Hook](#building-useasync-hook)
  - [Hook Dependency Management Best Practices](#hook-dependency-management-best-practices)
  - [Rules of Hooks Deep Dive](#rules-of-hooks-deep-dive)
  - [Testing Custom Hooks](#testing-custom-hooks)
  - [Publishing Hooks as Reusable Libraries](#publishing-hooks-as-reusable-libraries)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Advanced Custom Hooks

Custom hooks are one of the most powerful features of React. They allow you to extract component logic into reusable functions that can be shared across your application. In this lesson, we will build several production-quality custom hooks, learn advanced composition patterns, and explore how to test and publish them.

## Hook Composition Patterns

Hook composition is the practice of combining multiple hooks to create more complex behavior. Just as you compose functions in functional programming, you can compose hooks to build sophisticated logic from simple building blocks.

### Basic Composition

```js
import { useState, useEffect, useCallback } from 'react'

// A simple hook that combines state and localStorage
function usePersistedState(key, defaultValue) {
  const [state, setState] = useState(() => {
    const stored = localStorage.getItem(key)
    return stored !== null ? JSON.parse(stored) : defaultValue
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state))
  }, [key, state])

  return [state, setState]
}

// A hook that composes usePersistedState with toggle behavior
function usePersistedToggle(key, defaultValue = false) {
  const [value, setValue] = usePersistedState(key, defaultValue)
  const toggle = useCallback(() => setValue(v => !v), [setValue])
  return [value, toggle]
}

// Usage
function ThemeToggle() {
  const [isDark, toggleTheme] = usePersistedToggle('dark-mode', false)

  return (
    <button onClick={toggleTheme}>
      {isDark ? 'Switch to Light' : 'Switch to Dark'}
    </button>
  )
}
```

### Composing Multiple Hooks

```js
function useUserProfile(userId) {
  const { data, loading, error } = useAsync(
    () => fetchUser(userId),
    [userId]
  )
  const [isEditing, setIsEditing] = useState(false)
  const previousData = usePrevious(data)

  const hasChanged = data !== previousData

  return {
    user: data,
    loading,
    error,
    isEditing,
    setIsEditing,
    hasChanged
  }
}
```

## Building useLocalStorage Hook

The `useLocalStorage` hook provides a useState-like API that automatically persists values to localStorage.

```js
import { useState, useEffect, useCallback } from 'react'

function useLocalStorage(key, initialValue) {
  // Initialize state from localStorage or use the initial value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // Update localStorage whenever the state changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  // Provide a remove function to clear the stored value
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
      setStoredValue(initialValue)
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  return [storedValue, setStoredValue, removeValue]
}

export default useLocalStorage
```

### Usage Example

```js
function UserPreferences() {
  const [theme, setTheme] = useLocalStorage('theme', 'light')
  const [fontSize, setFontSize] = useLocalStorage('fontSize', 16)
  const [language, setLanguage, resetLanguage] = useLocalStorage('lang', 'en')

  return (
    <div>
      <h2>Preferences</h2>

      <label>
        Theme:
        <select value={theme} onChange={e => setTheme(e.target.value)}>
          <option value='light'>Light</option>
          <option value='dark'>Dark</option>
          <option value='system'>System</option>
        </select>
      </label>

      <label>
        Font Size: {fontSize}px
        <input
          type='range'
          min={12}
          max={24}
          value={fontSize}
          onChange={e => setFontSize(Number(e.target.value))}
        />
      </label>

      <label>
        Language:
        <select value={language} onChange={e => setLanguage(e.target.value)}>
          <option value='en'>English</option>
          <option value='es'>Spanish</option>
          <option value='fr'>French</option>
        </select>
      </label>

      <button onClick={resetLanguage}>Reset Language</button>
    </div>
  )
}
```

## Building useDebounce Hook

The `useDebounce` hook delays updating a value until a specified period of inactivity has passed. This is essential for search inputs, form validation, and API calls that should not fire on every keystroke.

```js
import { useState, useEffect } from 'react'

function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cleanup: cancel the timeout if value or delay changes
    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

export default useDebounce
```

### Usage Example: Search Input

```js
function SearchComponent() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([])
      return
    }

    async function search() {
      setLoading(true)
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(debouncedQuery)}`
        )
        const data = await response.json()
        setResults(data)
      } catch (error) {
        console.error('Search failed:', error)
      } finally {
        setLoading(false)
      }
    }

    search()
  }, [debouncedQuery])

  return (
    <div>
      <input
        type='text'
        placeholder='Search...'
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {loading && <p>Searching...</p>}
      <ul>
        {results.map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  )
}
```

### Advanced: useDebouncedCallback

For cases where you want to debounce a function rather than a value:

```js
import { useCallback, useRef } from 'react'

function useDebouncedCallback(callback, delay = 500) {
  const timeoutRef = useRef(null)

  const debouncedFn = useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      callback(...args)
    }, delay)
  }, [callback, delay])

  // Cancel function to clear pending timeout
  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
  }, [])

  return [debouncedFn, cancel]
}
```

## Building useMediaQuery Hook

The `useMediaQuery` hook lets components respond to CSS media queries, enabling responsive behavior in JavaScript.

```js
import { useState, useEffect } from 'react'

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)

    // Update state when the media query result changes
    const handleChange = (event) => {
      setMatches(event.matches)
    }

    // Set initial value
    setMatches(mediaQuery.matches)

    // Listen for changes
    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [query])

  return matches
}

export default useMediaQuery
```

### Usage Example

```js
function ResponsiveLayout() {
  const isMobile = useMediaQuery('(max-width: 768px)')
  const isTablet = useMediaQuery('(min-width: 769px) and (max-width: 1024px)')
  const isDesktop = useMediaQuery('(min-width: 1025px)')
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')

  return (
    <div className={prefersDark ? 'dark-theme' : 'light-theme'}>
      {isMobile && <MobileNavigation />}
      {isTablet && <TabletNavigation />}
      {isDesktop && <DesktopNavigation />}

      <main>
        <AnimatedContent animate={!prefersReducedMotion} />
      </main>

      <p>
        Current view: {isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop'}
      </p>
    </div>
  )
}
```

### Helper Hook: useBreakpoint

```js
function useBreakpoint() {
  const isMobile = useMediaQuery('(max-width: 639px)')
  const isTablet = useMediaQuery('(min-width: 640px) and (max-width: 1023px)')
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  if (isMobile) return 'mobile'
  if (isTablet) return 'tablet'
  if (isDesktop) return 'desktop'
  return 'unknown'
}
```

## Building usePrevious Hook

The `usePrevious` hook stores the previous value of a variable, letting you compare current and previous values. This is useful for detecting changes, animations, and undo functionality.

```js
import { useRef, useEffect } from 'react'

function usePrevious(value) {
  const ref = useRef()

  useEffect(() => {
    ref.current = value
  }, [value])

  return ref.current
}

export default usePrevious
```

### Usage Example

```js
function PriceTracker({ price }) {
  const previousPrice = usePrevious(price)

  const priceChange = previousPrice !== undefined
    ? price - previousPrice
    : 0

  const direction = priceChange > 0
    ? 'up'
    : priceChange < 0
    ? 'down'
    : 'unchanged'

  return (
    <div className={`price-tracker ${direction}`}>
      <span className='current-price'>${price.toFixed(2)}</span>
      {previousPrice !== undefined && (
        <span className='price-change'>
          {direction === 'up' && '↑'}
          {direction === 'down' && '↓'}
          {Math.abs(priceChange).toFixed(2)}
        </span>
      )}
    </div>
  )
}

function CounterWithHistory() {
  const [count, setCount] = useState(0)
  const previousCount = usePrevious(count)

  return (
    <div>
      <p>Current: {count}</p>
      <p>Previous: {previousCount ?? 'N/A'}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  )
}
```

## Building useAsync Hook

The `useAsync` hook manages the full lifecycle of an asynchronous operation: loading, success, and error states.

```js
import { useState, useEffect, useCallback } from 'react'

function useAsync(asyncFunction, dependencies = [], immediate = true) {
  const [state, setState] = useState({
    data: null,
    loading: immediate,
    error: null
  })

  const execute = useCallback(async (...args) => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const result = await asyncFunction(...args)
      setState({ data: result, loading: false, error: null })
      return result
    } catch (error) {
      setState({ data: null, loading: false, error })
      throw error
    }
  }, dependencies) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [execute, immediate])

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null })
  }, [])

  return { ...state, execute, reset }
}

export default useAsync
```

### Usage Example

```js
function UserProfile({ userId }) {
  const {
    data: user,
    loading,
    error,
    execute: refetch
  } = useAsync(
    () => fetch(`/api/users/${userId}`).then(r => r.json()),
    [userId]
  )

  if (loading) return <p>Loading profile...</p>
  if (error) return (
    <div>
      <p>Error: {error.message}</p>
      <button onClick={refetch}>Retry</button>
    </div>
  )
  if (!user) return null

  return (
    <div className='user-profile'>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <p>Member since: {user.joinDate}</p>
      <button onClick={refetch}>Refresh</button>
    </div>
  )
}
```

### Non-Immediate Execution

```js
function FileUploader() {
  const { data, loading, error, execute: upload } = useAsync(
    async (file) => {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) throw new Error('Upload failed')
      return response.json()
    },
    [],
    false // Do not run immediately
  )

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) upload(file)
  }

  return (
    <div>
      <input type='file' onChange={handleFileChange} disabled={loading} />
      {loading && <p>Uploading...</p>}
      {error && <p className='error'>{error.message}</p>}
      {data && <p>Uploaded: {data.url}</p>}
    </div>
  )
}
```

## Hook Dependency Management Best Practices

Managing dependencies in hooks is one of the most common sources of bugs. Here are the best practices.

### Always Include All Dependencies

```js
// BAD: missing dependency causes stale closure
function SearchResults({ query }) {
  const [results, setResults] = useState([])

  useEffect(() => {
    fetchResults(query).then(setResults)
  }, []) // Missing 'query' dependency

  return <ResultsList results={results} />
}

// GOOD: all dependencies included
function SearchResults({ query }) {
  const [results, setResults] = useState([])

  useEffect(() => {
    fetchResults(query).then(setResults)
  }, [query]) // Correct: re-runs when query changes

  return <ResultsList results={results} />
}
```

### Use useCallback for Function Dependencies

```js
// Problem: function recreated every render causes infinite loop
function UserList({ filter }) {
  const [users, setUsers] = useState([])

  const fetchUsers = async () => {
    const data = await getUsers(filter)
    setUsers(data)
  }

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers]) // New reference every render = infinite loop

  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}

// Solution: stabilize with useCallback
function UserList({ filter }) {
  const [users, setUsers] = useState([])

  const fetchUsers = useCallback(async () => {
    const data = await getUsers(filter)
    setUsers(data)
  }, [filter]) // Only recreated when filter changes

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers]) // Stable reference, runs only when filter changes

  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}
```

### Use useRef for Values That Should Not Trigger Re-runs

```js
function useInterval(callback, delay) {
  const savedCallback = useRef(callback)

  // Update ref on every render so we always call the latest callback
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null) return

    const id = setInterval(() => {
      savedCallback.current()
    }, delay)

    return () => clearInterval(id)
  }, [delay]) // Only restart interval when delay changes
}
```

## Rules of Hooks Deep Dive

React hooks follow two fundamental rules that must never be broken.

### Rule 1: Only Call Hooks at the Top Level

Hooks must always be called in the same order. Never call hooks inside loops, conditions, or nested functions.

```js
// BAD: conditional hook call
function Profile({ showAge, userId }) {
  const [name, setName] = useState('')

  if (showAge) {
    const [age, setAge] = useState(0) // NEVER do this
  }

  useEffect(() => {
    fetchUser(userId).then(data => setName(data.name))
  }, [userId])

  return <p>{name}</p>
}

// GOOD: always call all hooks, conditionally use the values
function Profile({ showAge, userId }) {
  const [name, setName] = useState('')
  const [age, setAge] = useState(0) // Always called

  useEffect(() => {
    fetchUser(userId).then(data => {
      setName(data.name)
      setAge(data.age)
    })
  }, [userId])

  return (
    <div>
      <p>{name}</p>
      {showAge && <p>Age: {age}</p>}
    </div>
  )
}
```

### Rule 2: Only Call Hooks from React Functions

Hooks can only be called from React function components or custom hooks. Never call them from regular JavaScript functions or class components.

```js
// BAD: hook in regular function
function getFormattedName(firstName, lastName) {
  const [fullName, setFullName] = useState('') // NEVER do this
  return fullName
}

// GOOD: create a custom hook
function useFormattedName(firstName, lastName) {
  const [fullName, setFullName] = useState(
    `${firstName} ${lastName}`
  )

  useEffect(() => {
    setFullName(`${firstName} ${lastName}`)
  }, [firstName, lastName])

  return fullName
}
```

### Why These Rules Exist

React identifies hooks by their call order. If the order changes between renders, React cannot match hook calls to their stored state. This leads to bugs that are very difficult to track down.

```js
// React internally tracks hooks like this:
// Render 1: useState('') -> hooks[0], useEffect(...) -> hooks[1]
// Render 2: useState('') -> hooks[0], useEffect(...) -> hooks[1]
// If a conditional skips a hook call, indices shift and state gets mismatched
```

## Testing Custom Hooks

Testing custom hooks requires rendering them in a component context. The `renderHook` utility makes this straightforward.

```js
import { renderHook, act } from '@testing-library/react'
import useLocalStorage from './useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  test('returns initial value when localStorage is empty', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'default')
    )
    expect(result.current[0]).toBe('default')
  })

  test('reads existing value from localStorage', () => {
    window.localStorage.setItem('test-key', JSON.stringify('stored'))

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'default')
    )
    expect(result.current[0]).toBe('stored')
  })

  test('updates localStorage when value changes', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial')
    )

    act(() => {
      result.current[1]('updated')
    })

    expect(result.current[0]).toBe('updated')
    expect(JSON.parse(window.localStorage.getItem('test-key'))).toBe('updated')
  })

  test('handles complex objects', () => {
    const initialValue = { name: 'React', version: 18 }
    const { result } = renderHook(() =>
      useLocalStorage('obj-key', initialValue)
    )

    expect(result.current[0]).toEqual(initialValue)

    act(() => {
      result.current[1]({ name: 'React', version: 19 })
    })

    expect(result.current[0]).toEqual({ name: 'React', version: 19 })
  })
})
```

### Testing useDebounce

```js
import { renderHook, act } from '@testing-library/react'
import useDebounce from './useDebounce'

jest.useFakeTimers()

describe('useDebounce', () => {
  test('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 500))
    expect(result.current).toBe('hello')
  })

  test('does not update value before delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 500 } }
    )

    rerender({ value: 'world', delay: 500 })

    // Value should still be 'hello' before timeout
    expect(result.current).toBe('hello')
  })

  test('updates value after delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 500 } }
    )

    rerender({ value: 'world', delay: 500 })

    act(() => {
      jest.advanceTimersByTime(500)
    })

    expect(result.current).toBe('world')
  })
})
```

## Publishing Hooks as Reusable Libraries

Once you have built well-tested hooks, you can publish them as npm packages for reuse across projects.

### Project Structure

```
my-hooks-library/
  src/
    index.js
    useLocalStorage.js
    useDebounce.js
    useMediaQuery.js
    usePrevious.js
    useAsync.js
  tests/
    useLocalStorage.test.js
    useDebounce.test.js
    useMediaQuery.test.js
  package.json
  README.md
  rollup.config.js
```

### Package Configuration

```json
{
  "name": "@myorg/react-hooks",
  "version": "1.0.0",
  "main": "dist/index.cjs.js",
  "module": "dist/index.esm.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "peerDependencies": {
    "react": ">=16.8.0"
  },
  "scripts": {
    "build": "rollup -c",
    "test": "jest",
    "prepublishOnly": "npm run build && npm test"
  }
}
```

### Export Pattern

```js
// src/index.js
export { default as useLocalStorage } from './useLocalStorage'
export { default as useDebounce } from './useDebounce'
export { default as useMediaQuery } from './useMediaQuery'
export { default as usePrevious } from './usePrevious'
export { default as useAsync } from './useAsync'
```

### Documentation

Each hook should have clear documentation with:
- Description of what it does
- Parameter descriptions
- Return value descriptions
- Usage examples
- Edge cases and limitations

```js
/**
 * useDebounce - Debounces a value by the specified delay.
 *
 * @param {any} value - The value to debounce
 * @param {number} delay - Delay in milliseconds (default: 500)
 * @returns {any} The debounced value
 *
 * @example
 * const [query, setQuery] = useState('')
 * const debouncedQuery = useDebounce(query, 300)
 *
 * useEffect(() => {
 *   if (debouncedQuery) searchAPI(debouncedQuery)
 * }, [debouncedQuery])
 */
function useDebounce(value, delay = 500) {
  // implementation
}
```

# Exercises

## Exercises: Level 1

1. Implement the `useLocalStorage` hook and use it to persist a theme preference (light/dark) across page reloads.
2. Implement the `useDebounce` hook and use it to delay a search API call until the user stops typing for 300ms.
3. Implement the `usePrevious` hook and display the previous and current values of a counter.
4. Explain why hooks must be called at the top level of a component. What happens if you call a hook inside a condition?
5. Write a `useToggle` hook that returns a boolean value and a function to toggle it.

## Exercises: Level 2

1. Build a `useMediaQuery` hook and create a responsive navigation component that shows a hamburger menu on mobile and a full nav bar on desktop.
2. Build the `useAsync` hook with loading, error, and data states. Use it to fetch and display a list of users from a public API.
3. Create a `useDebouncedCallback` hook that debounces a function (not a value). Use it to debounce a form validation function.
4. Write comprehensive tests for your `useLocalStorage` hook using `renderHook` from React Testing Library.
5. Build a `useOnClickOutside` hook that calls a handler when the user clicks outside a referenced element. Use it to close a dropdown menu.

## Exercises: Level 3

1. Build a `useFetch` hook that supports: caching responses by URL, automatic refetching at intervals, request cancellation with AbortController, and retry logic with exponential backoff.
2. Create a hook composition library with `useLocalStorage`, `useDebounce`, `useAsync`, and `useMediaQuery`. Write full test suites for each and configure the project for npm publishing with proper builds and TypeScript declarations.
3. Build a `useForm` hook that manages form state, validation, touched/dirty tracking, and submission. Support both synchronous and asynchronous validation with debouncing on field change.
4. Implement a `useWebSocket` hook that manages connection lifecycle, automatic reconnection, message queuing while disconnected, and exposes connection status. Write tests that mock the WebSocket API.

[<< Day 35](../35_Day_Testing/35_testing.md) | [Day 37>>](../37_Day_React_Suspense/37_react_suspense.md)
