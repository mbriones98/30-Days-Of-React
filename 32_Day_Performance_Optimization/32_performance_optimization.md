<div align="center">
  <h1> 30 Days Of React: Performance Optimization</h1>
  <a class="header-badge" target="_blank" href="https://www.linkedin.com/in/asabeneh/">
  <img src="https://img.shields.io/badge/style--5eba00.svg?label=LinkedIn&logo=linkedin&style=social">
  </a>
  <a class="header-badge" target="_blank" href="https://twitter.com/Asabeneh">
  <img alt="Twitter Follow" src="https://img.shields.io/twitter/follow/asabeneh?style=social">
  </a>

<sub>Author:
<a href="https://www.linkedin.com/in/asabeneh/" target="_blank">Asabeneh Yetayeh</a><br>
<small> January, 2025</small>
</sub>

</div>

[<< Day 31](../31_Day_React_Design_Patterns/31_react_design_patterns.md) | [Day 33>>](../33_Day_Advanced_State_Management/33_advanced_state_management.md)

- [Performance Optimization](#performance-optimization)
  - [React.memo for Preventing Unnecessary Re-renders](#reactmemo-for-preventing-unnecessary-re-renders)
  - [useMemo for Expensive Computations](#usememo-for-expensive-computations)
  - [useCallback for Stable Function References](#usecallback-for-stable-function-references)
  - [React.lazy and Suspense for Code Splitting](#reactlazy-and-suspense-for-code-splitting)
  - [Virtualization Concepts](#virtualization-concepts)
  - [React DevTools Profiler](#react-devtools-profiler)
  - [When NOT to Optimize](#when-not-to-optimize)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Performance Optimization

React is fast by default, but as applications grow, you may encounter performance bottlenecks. Understanding when and how to optimize is a critical skill. In this lesson, we will explore the tools and techniques React provides for performance optimization, and equally important, when you should NOT optimize.

The key principle to remember: **measure first, then optimize**. Premature optimization is the root of all evil. Always use profiling tools to identify actual bottlenecks before applying optimizations.

## React.memo for Preventing Unnecessary Re-renders

When a parent component re-renders, all of its child components also re-render by default, even if their props have not changed. `React.memo` is a higher-order component that memoizes the result and only re-renders when props change.

### Before - Without React.memo

```js
import React, { useState } from 'react'

// This component re-renders every time the parent renders
function ExpensiveList({ items }) {
  console.log('ExpensiveList rendered')
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.name} - ${item.price}
        </li>
      ))}
    </ul>
  )
}

function App() {
  const [count, setCount] = useState(0)
  const [items] = useState([
    { id: 1, name: 'Laptop', price: 999 },
    { id: 2, name: 'Phone', price: 699 },
    { id: 3, name: 'Tablet', price: 499 },
  ])

  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      {/* ExpensiveList re-renders even though items did not change */}
      <ExpensiveList items={items} />
    </div>
  )
}
```

### After - With React.memo

```js
import React, { useState, memo } from 'react'

// Now this component only re-renders when items actually change
const ExpensiveList = memo(function ExpensiveList({ items }) {
  console.log('ExpensiveList rendered')
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.name} - ${item.price}
        </li>
      ))}
    </ul>
  )
})

function App() {
  const [count, setCount] = useState(0)
  const [items] = useState([
    { id: 1, name: 'Laptop', price: 999 },
    { id: 2, name: 'Phone', price: 699 },
    { id: 3, name: 'Tablet', price: 499 },
  ])

  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      {/* Now ExpensiveList will NOT re-render when count changes */}
      <ExpensiveList items={items} />
    </div>
  )
}
```

### Custom Comparison Function

By default, `React.memo` does a shallow comparison of props. You can provide a custom comparison function for more control:

```js
const UserCard = memo(
  function UserCard({ user, onSelect }) {
    console.log('UserCard rendered for:', user.name)
    return (
      <div className='user-card' onClick={() => onSelect(user.id)}>
        <h3>{user.name}</h3>
        <p>{user.email}</p>
      </div>
    )
  },
  // Custom comparison: only re-render if the user id changes
  (prevProps, nextProps) => {
    return prevProps.user.id === nextProps.user.id
  }
)
```

> **Note:** Be careful with custom comparison functions that ignore function props like `onSelect`. If the parent component re-creates `onSelect` on each render (without wrapping it in `useCallback`), this comparison will prevent the component from receiving the updated callback, leading to stale closures. The component would continue calling an outdated version of `onSelect` that may reference old state or props. Only use this pattern when you are certain the ignored props are stable.

## useMemo for Expensive Computations

`useMemo` lets you cache the result of an expensive computation between re-renders. It only recalculates when one of its dependencies changes.

### Before - Without useMemo

```js
import React, { useState } from 'react'

function ProductFilter({ products }) {
  const [filter, setFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showCount, setShowCount] = useState(true)

  // This runs on EVERY render, even when only showCount changes
  const filteredAndSortedProducts = products
    .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => {
      if (sortOrder === 'asc') return a.price - b.price
      return b.price - a.price
    })

  console.log('Filtering and sorting', products.length, 'products')

  return (
    <div>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder='Filter products...'
      />
      <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
        Sort: {sortOrder}
      </button>
      <button onClick={() => setShowCount(!showCount)}>Toggle Count</button>
      {showCount && <p>{filteredAndSortedProducts.length} products found</p>}
      <ul>
        {filteredAndSortedProducts.map((p) => (
          <li key={p.id}>
            {p.name} - ${p.price}
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### After - With useMemo

```js
import React, { useState, useMemo } from 'react'

function ProductFilter({ products }) {
  const [filter, setFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showCount, setShowCount] = useState(true)

  // Only recalculates when products, filter, or sortOrder changes
  const filteredAndSortedProducts = useMemo(() => {
    console.log('Filtering and sorting', products.length, 'products')
    return products
      .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()))
      .sort((a, b) => {
        if (sortOrder === 'asc') return a.price - b.price
        return b.price - a.price
      })
  }, [products, filter, sortOrder])

  return (
    <div>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder='Filter products...'
      />
      <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
        Sort: {sortOrder}
      </button>
      <button onClick={() => setShowCount(!showCount)}>Toggle Count</button>
      {showCount && <p>{filteredAndSortedProducts.length} products found</p>}
      <ul>
        {filteredAndSortedProducts.map((p) => (
          <li key={p.id}>
            {p.name} - ${p.price}
          </li>
        ))}
      </ul>
    </div>
  )
}
```

Now toggling `showCount` will not cause the expensive filter and sort operation to re-run.

## useCallback for Stable Function References

`useCallback` returns a memoized version of a callback function that only changes if one of its dependencies changes. This is useful when passing callbacks to child components that are optimized with `React.memo`.

### The Problem

```js
import React, { useState, memo } from 'react'

const SearchInput = memo(function SearchInput({ onChange }) {
  console.log('SearchInput rendered')
  return <input onChange={onChange} placeholder='Search...' />
})

function App() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])

  // This creates a NEW function on every render,
  // breaking React.memo on SearchInput
  const handleSearch = (e) => {
    setQuery(e.target.value)
  }

  return (
    <div>
      <SearchInput onChange={handleSearch} />
      <p>Results for: {query}</p>
    </div>
  )
}
```

### The Solution

```js
import React, { useState, useCallback, memo } from 'react'

const SearchInput = memo(function SearchInput({ onChange }) {
  console.log('SearchInput rendered')
  return <input onChange={onChange} placeholder='Search...' />
})

function App() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])

  // Stable reference - only changes if dependencies change
  const handleSearch = useCallback((e) => {
    setQuery(e.target.value)
  }, [])

  return (
    <div>
      <SearchInput onChange={handleSearch} />
      <p>Results for: {query}</p>
    </div>
  )
}
```

### Practical Example - List with Action Handlers

```js
import React, { useState, useCallback, memo } from 'react'

const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete }) {
  console.log('Rendering todo:', todo.text)
  return (
    <li>
      <input
        type='checkbox'
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
        {todo.text}
      </span>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </li>
  )
})

function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React', completed: false },
    { id: 2, text: 'Build an app', completed: false },
    { id: 3, text: 'Deploy to production', completed: false },
  ])
  const [newTodo, setNewTodo] = useState('')

  const handleToggle = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    )
  }, [])

  const handleDelete = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id))
  }, [])

  return (
    <div>
      <input
        value={newTodo}
        onChange={(e) => setNewTodo(e.target.value)}
        placeholder='Add todo...'
      />
      <ul>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </div>
  )
}
```

## React.lazy and Suspense for Code Splitting

As your application grows, the JavaScript bundle can become very large. Code splitting lets you split your app into smaller chunks that are loaded on demand. `React.lazy` and `Suspense` make this easy.

### Basic Code Splitting

```js
import React, { lazy, Suspense } from 'react'

// Instead of importing directly:
// import HeavyChart from './HeavyChart'

// Lazy load the component - it will be fetched when first rendered
const HeavyChart = lazy(() => import('./HeavyChart'))
const AdminPanel = lazy(() => import('./AdminPanel'))
const UserSettings = lazy(() => import('./UserSettings'))

function App() {
  const [currentPage, setCurrentPage] = useState('home')

  return (
    <div>
      <nav>
        <button onClick={() => setCurrentPage('home')}>Home</button>
        <button onClick={() => setCurrentPage('charts')}>Charts</button>
        <button onClick={() => setCurrentPage('admin')}>Admin</button>
        <button onClick={() => setCurrentPage('settings')}>Settings</button>
      </nav>

      {/* Suspense shows a fallback while the component loads */}
      <Suspense fallback={<div className='loading'>Loading...</div>}>
        {currentPage === 'home' && <h1>Welcome Home</h1>}
        {currentPage === 'charts' && <HeavyChart />}
        {currentPage === 'admin' && <AdminPanel />}
        {currentPage === 'settings' && <UserSettings />}
      </Suspense>
    </div>
  )
}
```

### Route-Based Code Splitting

```js
import React, { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Split by route - each page is a separate chunk
const Home = lazy(() => import('./pages/Home'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Profile = lazy(() => import('./pages/Profile'))
const Settings = lazy(() => import('./pages/Settings'))

function LoadingSpinner() {
  return (
    <div className='spinner-container'>
      <div className='spinner' />
      <p>Loading page...</p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/settings' element={<Settings />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
```

### Error Boundaries with Lazy Loading

```js
import React, { lazy, Suspense } from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='error-fallback'>
          <h2>Something went wrong loading this section.</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const HeavyComponent = lazy(() => import('./HeavyComponent'))

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<p>Loading...</p>}>
        <HeavyComponent />
      </Suspense>
    </ErrorBoundary>
  )
}
```

## Virtualization Concepts

When rendering very large lists (thousands of items), rendering all of them at once can be extremely slow. Virtualization (also called windowing) renders only the items currently visible in the viewport, drastically reducing the number of DOM nodes.

### The Problem with Large Lists

```js
// BAD: Rendering 10,000 items at once
function LargeList({ items }) {
  // This creates 10,000 DOM nodes immediately
  return (
    <div style={{ height: '500px', overflow: 'auto' }}>
      {items.map((item) => (
        <div key={item.id} style={{ height: '50px', padding: '10px' }}>
          <h4>{item.name}</h4>
          <p>{item.description}</p>
        </div>
      ))}
    </div>
  )
}
```

### Virtualization Concept

```js
// CONCEPT: Only render items visible in the viewport
// Libraries like react-window or react-virtualized implement this

import { FixedSizeList as List } from 'react-window'

function VirtualizedList({ items }) {
  const Row = ({ index, style }) => (
    <div style={style} className='list-item'>
      <h4>{items[index].name}</h4>
      <p>{items[index].description}</p>
    </div>
  )

  return (
    <List
      height={500}       // Height of the visible area
      itemCount={items.length}  // Total number of items
      itemSize={50}      // Height of each item
      width='100%'
    >
      {Row}
    </List>
  )
}

// With 10,000 items, only ~10-15 are rendered at any time
// instead of all 10,000
```

### When to Virtualize

- Lists with more than a few hundred items
- Tables with large datasets
- Infinite scroll feeds
- Any scenario where the list container has a fixed height and scrolls

## React DevTools Profiler

The React DevTools Profiler is an essential tool for identifying performance problems. It records rendering information and helps you understand why components re-render.

### How to Use the Profiler

1. Install the React Developer Tools browser extension
2. Open DevTools and go to the "Profiler" tab
3. Click the record button and interact with your app
4. Stop recording and analyze the results

### What to Look For

- **Commit frequency**: How often the app re-renders
- **Render duration**: How long each component takes to render
- **Why did this render?**: Enable "Record why each component rendered" in Profiler settings
- **Flamegraph**: Visual representation of render times per component

### Programmatic Profiling

```js
import React, { Profiler } from 'react'

function onRenderCallback(
  id,         // The "id" prop of the Profiler tree
  phase,      // "mount" or "update"
  actualDuration,  // Time spent rendering the committed update
  baseDuration,    // Estimated time to render the entire tree without memos
  startTime,       // When React began rendering this update
  commitTime,      // When React committed this update
  interactions     // Set of interactions belonging to this update
) {
  console.log(`[${id}] ${phase} took ${actualDuration.toFixed(2)}ms`)
}

function App() {
  return (
    <Profiler id='App' onRender={onRenderCallback}>
      <Header />
      <Profiler id='MainContent' onRender={onRenderCallback}>
        <MainContent />
      </Profiler>
      <Profiler id='Sidebar' onRender={onRenderCallback}>
        <Sidebar />
      </Profiler>
    </Profiler>
  )
}
```

## When NOT to Optimize

Optimization has costs: added complexity, harder-to-read code, and potential bugs. Here are guidelines on when to avoid premature optimization.

### Do NOT Optimize When:

1. **You have not measured a problem** - If there is no measurable performance issue, do not add `useMemo`, `useCallback`, or `React.memo`.

2. **The computation is cheap** - Memoizing a simple calculation can actually be slower than just recalculating it:

```js
// BAD - useMemo overhead is worse than the calculation itself
const fullName = useMemo(() => {
  return `${firstName} ${lastName}`
}, [firstName, lastName])

// GOOD - just calculate it
const fullName = `${firstName} ${lastName}`
```

3. **The component rarely re-renders** - If a parent component rarely updates, memoizing its children provides no benefit.

4. **You are wrapping everything in React.memo** - This adds comparison overhead to every render. Only use it for components that actually re-render often with the same props.

### The Optimization Decision Tree

```
Is there a measurable performance problem?
  NO  -> Do not optimize
  YES -> Can you identify which component is slow?
    NO  -> Use React DevTools Profiler to find it
    YES -> Is the component rendering too often?
      YES -> Consider React.memo + useCallback/useMemo
      NO  -> Is the render itself slow?
        YES -> Consider:
          - Simplifying the component
          - Virtualization for long lists
          - Code splitting for large bundles
          - Moving computation to a Web Worker
        NO  -> The problem may not be React-related
              (network, large images, CSS animations)
```

### Summary of Optimization Techniques

| Technique | Use When |
| --- | --- |
| React.memo | Child receives same props but parent re-renders often |
| useMemo | Expensive calculations that should not run every render |
| useCallback | Passing functions to memoized children |
| React.lazy | Large components that are not needed immediately |
| Virtualization | Rendering very long lists (100+ items) |
| Debouncing | Frequent user input triggering expensive operations |

## Exercises

### Exercises: Level 1

1. Create a component with a counter and a static list. Wrap the list in `React.memo` and verify with `console.log` that it does not re-render when the counter changes.
2. Use `useMemo` to filter a list of 1000 items based on a search query. Verify that the filtering only runs when the query changes, not on unrelated state updates.
3. Explain in your own words why adding `useCallback` to every function is not a good idea.

### Exercises: Level 2

1. Build a todo app where each `TodoItem` is memoized with `React.memo`. Use `useCallback` for the toggle and delete handlers. Add `console.log` statements to verify that only the changed item re-renders.
2. Implement route-based code splitting with `React.lazy` and `Suspense` for an app with at least 4 pages. Add a loading spinner as the fallback.
3. Use the React DevTools Profiler to analyze a component of your choice. Record interactions, identify the slowest renders, and write down what you observe.

### Exercises: Level 3

1. Build a searchable, sortable table with 5000 rows. Implement it first without optimization, measure performance, then apply `useMemo`, `React.memo`, and virtualization. Document the before and after render times.
2. Create a dashboard application that uses code splitting for each widget, memoization for expensive chart components, and virtualized lists for data tables. The app should load its initial bundle in under 100KB (excluding vendor libraries).
3. Implement a custom `useProfiler` hook that wraps the Profiler API and logs render data to a performance monitoring service. Use it to instrument a multi-page application and identify the three slowest components.

🎉 CONGRATULATIONS ! 🎉

[<< Day 31](../31_Day_React_Design_Patterns/31_react_design_patterns.md) | [Day 33>>](../33_Day_Advanced_State_Management/33_advanced_state_management.md)
