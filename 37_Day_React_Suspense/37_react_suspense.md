<div align="center">
  <h1> 30 Days Of React: React Suspense and Concurrent Features</h1>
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

[<< Day 36](../36_Day_Advanced_Custom_Hooks/36_advanced_custom_hooks.md) | [Day 38>>](../38_Day_TypeScript_With_React/38_typescript_with_react.md)

- [React Suspense and Concurrent Features](#react-suspense-and-concurrent-features)
  - [Concurrent React Overview](#concurrent-react-overview)
  - [The Mental Model](#the-mental-model)
  - [React.Suspense Component](#reactsuspense-component)
  - [Suspense for Data Fetching](#suspense-for-data-fetching)
  - [Suspense Boundaries and Nesting](#suspense-boundaries-and-nesting)
  - [useTransition Hook](#usetransition-hook)
  - [useDeferredValue Hook](#usedeferredvalue-hook)
  - [startTransition API](#starttransition-api)
  - [Suspense with React.lazy](#suspense-with-reactlazy)
  - [Streaming SSR Concepts](#streaming-ssr-concepts)
  - [Building Suspense-Compatible Data Sources](#building-suspense-compatible-data-sources)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# React Suspense and Concurrent Features

React 18 introduced Concurrent Features, a set of new capabilities that allow React to prepare multiple versions of the UI at the same time. Suspense is at the heart of these features, enabling declarative loading states and smoother user experiences.

## Concurrent React Overview

In traditional (synchronous) React, once rendering starts, nothing can interrupt it until the entire component tree is rendered. Concurrent React changes this by allowing React to pause, resume, and even abandon renders. This means React can keep the UI responsive even during heavy rendering work.

Key characteristics of Concurrent React:

- **Interruptible rendering**: React can pause work on a component tree and come back to it later
- **Prioritized updates**: Urgent updates (like typing) can interrupt less urgent ones (like search results)
- **Background rendering**: React can prepare new UI in the background without blocking the current view

```js
// In concurrent React, updates can be categorized by urgency
// Urgent: typing, clicking, pressing
// Non-urgent: search results, list filtering, data loading

import { useState, useTransition } from 'react'

function SearchPage() {
  const [input, setInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleChange(e) {
    // Urgent: update the input field immediately
    setInput(e.target.value)

    // Non-urgent: update search results (can be interrupted)
    startTransition(() => {
      setSearchQuery(e.target.value)
    })
  }

  return (
    <div>
      <input value={input} onChange={handleChange} />
      {isPending && <p>Updating results...</p>}
      <SearchResults query={searchQuery} />
    </div>
  )
}
```

## The Mental Model

Think of Concurrent React like a version control system for your UI. Just as Git lets you work on multiple branches simultaneously, Concurrent React lets React prepare multiple versions of the UI at once and switch between them seamlessly.

When a user triggers an update:
1. React starts rendering the new version of the UI in memory
2. If a more urgent update comes in, React can pause the current work
3. Once the new UI is ready, React commits it to the screen
4. If the UI takes too long, React can show a fallback (via Suspense)

## React.Suspense Component

The `<Suspense>` component lets you display a fallback UI while its children are loading. It acts as a boundary that catches "suspended" components and shows a placeholder until the content is ready.

```js
import React, { Suspense } from 'react'

function App() {
  return (
    <div>
      <h1>My App</h1>
      <Suspense fallback={<Loading />}>
        <SlowComponent />
      </Suspense>
    </div>
  )
}

function Loading() {
  return <div className="spinner">Loading...</div>
}
```

### How Suspense Works Under the Hood

When a component inside a Suspense boundary "suspends" (throws a Promise), React:
1. Catches the thrown Promise
2. Renders the fallback UI
3. Waits for the Promise to resolve
4. Re-renders the component with the resolved data

```js
import React, { Suspense } from 'react'

// A resource that suspends until data is ready
function ProfileDetails({ resource }) {
  // This will suspend if the data is not yet loaded
  const user = resource.read()
  return <h1>{user.name}</h1>
}

function ProfilePage({ resource }) {
  return (
    <Suspense fallback={<h1>Loading profile...</h1>}>
      <ProfileDetails resource={resource} />
    </Suspense>
  )
}
```

## Suspense for Data Fetching

Suspense for data fetching allows components to "wait" for data before rendering. Instead of managing loading states manually, the component simply reads the data and Suspense handles the loading state.

### Traditional Approach vs. Suspense Approach

```js
// Traditional: fetch-on-render with useEffect
function UserProfile({ userId }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser(userId).then(data => {
      setUser(data)
      setLoading(false)
    })
  }, [userId])

  if (loading) return <Spinner />
  return <h1>{user.name}</h1>
}

// Suspense approach: render-as-you-fetch
function UserProfile({ resource }) {
  const user = resource.read() // suspends if not ready
  return <h1>{user.name}</h1>
}

// Wrap with Suspense boundary
function App() {
  const [resource] = useState(() => createResource(fetchUser(1)))
  return (
    <Suspense fallback={<Spinner />}>
      <UserProfile resource={resource} />
    </Suspense>
  )
}
```

### Creating a Simple Resource Wrapper

```js
// A basic Suspense-compatible resource factory
function createResource(promise) {
  let status = 'pending'
  let result
  let suspender = promise.then(
    (data) => {
      status = 'success'
      result = data
    },
    (error) => {
      status = 'error'
      result = error
    }
  )

  return {
    read() {
      if (status === 'pending') throw suspender
      if (status === 'error') throw result
      return result
    }
  }
}

// Usage
const userResource = createResource(
  fetch('/api/user/1').then(res => res.json())
)

function UserName() {
  const user = userResource.read()
  return <span>{user.name}</span>
}
```

## Suspense Boundaries and Nesting

You can nest multiple Suspense boundaries to create granular loading states. Each boundary controls the loading behavior of its children independently.

```js
import React, { Suspense } from 'react'

function Dashboard() {
  return (
    <div className="dashboard">
      {/* Outer boundary for the entire page */}
      <Suspense fallback={<PageSkeleton />}>
        <Header />

        <div className="content">
          {/* Nested boundary for sidebar */}
          <Suspense fallback={<SidebarSkeleton />}>
            <Sidebar />
          </Suspense>

          {/* Nested boundary for main content */}
          <Suspense fallback={<ContentSkeleton />}>
            <MainContent />

            {/* Deeply nested boundary for comments */}
            <Suspense fallback={<CommentsSkeleton />}>
              <Comments />
            </Suspense>
          </Suspense>
        </div>
      </Suspense>
    </div>
  )
}
```

### Coordinating Loading States with SuspenseList

> **Warning: SuspenseList is NOT available in any stable React release.** It was part of early concurrent mode experiments but was not included in React 18 or React 19 stable. There is no guaranteed timeline for this API to ship, and attempting to import `SuspenseList` from current React versions will throw an error. The following example is included for educational awareness of potential future APIs only. Do not use this in production code.

`SuspenseList` (experimental) helps coordinate the reveal order of multiple Suspense boundaries:

```js
import React, { Suspense, SuspenseList } from 'react'

function Feed() {
  return (
    <SuspenseList revealOrder="forwards" tail="collapsed">
      <Suspense fallback={<PostSkeleton />}>
        <Post id={1} />
      </Suspense>
      <Suspense fallback={<PostSkeleton />}>
        <Post id={2} />
      </Suspense>
      <Suspense fallback={<PostSkeleton />}>
        <Post id={3} />
      </Suspense>
    </SuspenseList>
  )
}
```

## useTransition Hook

The `useTransition` hook lets you mark state updates as non-urgent transitions. During a transition, React keeps showing the current UI while rendering the new one in the background.

```js
import { useState, useTransition } from 'react'

function TabContainer() {
  const [tab, setTab] = useState('home')
  const [isPending, startTransition] = useTransition()

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab)
    })
  }

  return (
    <div>
      <nav>
        <button onClick={() => selectTab('home')}>Home</button>
        <button onClick={() => selectTab('posts')}>Posts</button>
        <button onClick={() => selectTab('settings')}>Settings</button>
      </nav>
      <div style={{ opacity: isPending ? 0.7 : 1 }}>
        {tab === 'home' && <HomeTab />}
        {tab === 'posts' && <PostsTab />}
        {tab === 'settings' && <SettingsTab />}
      </div>
    </div>
  )
}
```

### Transition with Data Fetching

```js
import { useState, useTransition, Suspense } from 'react'

function UserBrowser() {
  const [resource, setResource] = useState(initialResource)
  const [isPending, startTransition] = useTransition()

  function handleNextUser() {
    startTransition(() => {
      // Start fetching next user data
      const nextResource = createResource(fetchNextUser())
      setResource(nextResource)
    })
  }

  return (
    <div>
      <button
        onClick={handleNextUser}
        disabled={isPending}
      >
        {isPending ? 'Loading...' : 'Next User'}
      </button>
      <Suspense fallback={<UserSkeleton />}>
        <UserDetails resource={resource} />
      </Suspense>
    </div>
  )
}
```

## useDeferredValue Hook

The `useDeferredValue` hook lets you defer re-rendering a non-urgent part of the UI. It is similar to debouncing but integrated with React's rendering cycle and without a fixed delay.

```js
import { useState, useDeferredValue, memo } from 'react'

function SearchPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  // The input updates immediately, but the list rendering is deferred
  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
      />
      <ResultsList query={deferredQuery} />
    </div>
  )
}

// Memo prevents re-render unless deferredQuery actually changes
const ResultsList = memo(function ResultsList({ query }) {
  // Expensive computation or large list
  const results = filterLargeList(query)
  return (
    <ul>
      {results.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  )
})
```

### Showing Stale Content

`useDeferredValue` lets you show stale content while fresh content is loading:

```js
import { useState, useDeferredValue, Suspense } from 'react'

function App() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Suspense fallback={<Spinner />}>
        <div style={{ opacity: isStale ? 0.5 : 1 }}>
          <SearchResults query={deferredQuery} />
        </div>
      </Suspense>
    </div>
  )
}
```

## startTransition API

The `startTransition` API is similar to `useTransition` but can be used outside of components (in event handlers, libraries, etc.) without the `isPending` flag.

```js
import { startTransition } from 'react'

// Can be used in any function, not just components
function handleTabChange(setTab, newTab) {
  startTransition(() => {
    setTab(newTab)
  })
}

// Useful in libraries and event handlers
document.getElementById('search').addEventListener('input', (e) => {
  // Urgent: show what was typed
  setInputValue(e.target.value)

  // Non-urgent: update results
  startTransition(() => {
    setSearchResults(computeResults(e.target.value))
  })
})
```

### When to Use startTransition vs. useTransition

```js
import { useState, useTransition, startTransition } from 'react'

function App() {
  const [tab, setTab] = useState('home')

  // Use useTransition when you need isPending in the component
  const [isPending, startTransitionHook] = useTransition()

  // Use startTransition for simpler cases without pending state
  function handleQuickNav(newTab) {
    startTransition(() => {
      setTab(newTab)
    })
  }

  // Use useTransition when you want visual feedback
  function handleSlowNav(newTab) {
    startTransitionHook(() => {
      setTab(newTab)
    })
  }

  return (
    <div>
      {isPending && <LoadingBar />}
      <TabContent tab={tab} />
    </div>
  )
}
```

## Suspense with React.lazy

`React.lazy` allows code splitting by dynamically importing components. Combined with Suspense, it provides seamless loading for split code bundles.

```js
import React, { Suspense, lazy } from 'react'

// These components are loaded on demand
const Dashboard = lazy(() => import('./Dashboard'))
const Settings = lazy(() => import('./Settings'))
const Profile = lazy(() => import('./Profile'))

function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <div>
      <nav>
        <button onClick={() => setPage('dashboard')}>Dashboard</button>
        <button onClick={() => setPage('settings')}>Settings</button>
        <button onClick={() => setPage('profile')}>Profile</button>
      </nav>

      <Suspense fallback={<div className="page-loader">Loading page...</div>}>
        {page === 'dashboard' && <Dashboard />}
        {page === 'settings' && <Settings />}
        {page === 'profile' && <Profile />}
      </Suspense>
    </div>
  )
}
```

### Route-Based Code Splitting

```js
import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Blog = lazy(() => import('./pages/Blog'))
const Contact = lazy(() => import('./pages/Contact'))

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

function FullPageSpinner() {
  return (
    <div className="full-page-spinner">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  )
}
```

## Streaming SSR Concepts

React 18 introduced streaming server-side rendering with Suspense support. Instead of rendering the entire page to a string and sending it all at once, React can stream HTML progressively.

### Traditional SSR vs. Streaming SSR

```js
// Traditional SSR - must wait for all data
// Server renders entire HTML string, then sends it all at once
import { renderToString } from 'react-dom/server'

app.get('/', (req, res) => {
  const html = renderToString(<App />)
  res.send(`<!DOCTYPE html><html><body>${html}</body></html>`)
})

// Streaming SSR - sends HTML as it becomes ready
import { renderToPipeableStream } from 'react-dom/server'

app.get('/', (req, res) => {
  const { pipe } = renderToPipeableStream(
    <App />,
    {
      bootstrapScripts: ['/main.js'],
      onShellReady() {
        res.statusCode = 200
        res.setHeader('Content-Type', 'text/html')
        pipe(res)
      }
    }
  )
})
```

### Selective Hydration

With streaming SSR, React can hydrate parts of the page independently:

```js
// The server streams HTML progressively
// Components wrapped in Suspense can be streamed independently
function App() {
  return (
    <html>
      <body>
        <Header />
        <Suspense fallback={<NavSkeleton />}>
          <Navigation />
        </Suspense>
        <main>
          <Suspense fallback={<ContentSkeleton />}>
            <MainContent />
          </Suspense>
          <Suspense fallback={<SidebarSkeleton />}>
            <Sidebar />
          </Suspense>
        </main>
      </body>
    </html>
  )
}
// Each Suspense boundary can be streamed and hydrated independently
// Users can interact with hydrated sections while others are still loading
```

## Building Suspense-Compatible Data Sources

To use Suspense for data fetching, you need data sources that integrate with Suspense. Here is how to build a full-featured suspense-compatible data source:

```js
// A full-featured Suspense cache
function createSuspenseCache() {
  const cache = new Map()

  return {
    read(key, fetcher) {
      if (!cache.has(key)) {
        cache.set(key, createResource(fetcher()))
      }
      return cache.get(key).read()
    },

    preload(key, fetcher) {
      if (!cache.has(key)) {
        cache.set(key, createResource(fetcher()))
      }
    },

    invalidate(key) {
      cache.delete(key)
    }
  }
}

function createResource(promise) {
  let status = 'pending'
  let result
  let suspender = promise.then(
    (data) => { status = 'success'; result = data },
    (error) => { status = 'error'; result = error }
  )

  return {
    read() {
      switch (status) {
        case 'pending': throw suspender
        case 'error': throw result
        case 'success': return result
      }
    }
  }
}

// Usage in a component
const dataCache = createSuspenseCache()

function UserProfile({ userId }) {
  const user = dataCache.read(
    `user-${userId}`,
    () => fetch(`/api/users/${userId}`).then(r => r.json())
  )

  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <UserProfile userId={1} />
    </Suspense>
  )
}
```

### Using with React Query or SWR

Modern data fetching libraries already provide Suspense support:

```js
// React Query with Suspense
import { useQuery } from '@tanstack/react-query'

function UserList() {
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetch('/api/users').then(r => r.json()),
    suspense: true
  })

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  )
}

function App() {
  return (
    <Suspense fallback={<UserListSkeleton />}>
      <UserList />
    </Suspense>
  )
}
```

# Exercises

## Exercises: Level 1

1. Create a basic React app that uses `React.lazy` and `Suspense` to lazy-load a component. Show a "Loading..." message while the component is loading.
2. Explain in your own words the difference between synchronous rendering and concurrent rendering.
3. Create a component that uses `useDeferredValue` to defer filtering a list of 1000 items as the user types.
4. What are the two values returned by `useTransition`? Describe what each one does.
5. Build a simple tab component where clicking a tab uses `startTransition` to switch between tabs without blocking the UI.

## Exercises: Level 2

1. Create a `createResource` function and use it to build a component that fetches user data and displays it inside a Suspense boundary.
2. Build a page with three nested Suspense boundaries, each with its own skeleton loader. Simulate different loading times for each section.
3. Create a search input that uses `useTransition` to show a pending indicator while filtering a large dataset.
4. Implement route-based code splitting using `React.lazy` and `react-router-dom`. Create at least 4 lazy-loaded pages.
5. Build a component that uses `useDeferredValue` and shows stale content with reduced opacity while new content is loading.

## Exercises: Level 3

1. Build a complete data fetching solution with a suspense-compatible cache that supports reading, preloading, and invalidating data.
2. Create a full application with multiple Suspense boundaries at different nesting levels, using `useTransition` for navigation between pages and `useDeferredValue` for search functionality.
3. Implement a mock streaming SSR setup using `renderToPipeableStream` in a Node.js server that progressively sends HTML for different Suspense boundaries.
4. Build a dashboard application where each widget loads independently via Suspense, with coordinated loading using `SuspenseList`-like behavior (reveal in order from top to bottom).
5. Create a Suspense-compatible library that wraps `fetch` and provides caching, deduplication of requests, and automatic revalidation.

[<< Day 36](../36_Day_Advanced_Custom_Hooks/36_advanced_custom_hooks.md) | [Day 38>>](../38_Day_TypeScript_With_React/38_typescript_with_react.md)
