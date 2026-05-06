<div align="center">
  <h1> 30 Days Of React: Error Boundaries</h1>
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

[<< Day 33](../33_Day_Advanced_State_Management/33_advanced_state_management.md) | [Day 35>>](../35_Day_Testing/35_testing.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_34.jpg)

- [Error Boundaries](#error-boundaries)
  - [What Are Error Boundaries](#what-are-error-boundaries)
  - [Why Error Boundaries Matter](#why-error-boundaries-matter)
  - [Creating an Error Boundary Class Component](#creating-an-error-boundary-class-component)
  - [getDerivedStateFromError](#getderivedstatefromerror)
  - [componentDidCatch](#componentdidcatch)
  - [Designing Fallback UIs](#designing-fallback-uis)
  - [Error Boundary Placement Strategies](#error-boundary-placement-strategies)
    - [Broad Error Boundaries](#broad-error-boundaries)
    - [Granular Error Boundaries](#granular-error-boundaries)
  - [Recovery Patterns](#recovery-patterns)
    - [Retry Button Pattern](#retry-button-pattern)
    - [Reset State Pattern](#reset-state-pattern)
  - [Using the react-error-boundary Library](#using-the-react-error-boundary-library)
  - [Limitations of Error Boundaries](#limitations-of-error-boundaries)
  - [Error Boundaries with Async Code and Event Handlers](#error-boundaries-with-async-code-and-event-handlers)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Error Boundaries

In production applications, runtime errors are inevitable. A single unhandled error in one component can crash your entire React application, leaving users staring at a blank screen. Error Boundaries provide a way to gracefully handle these errors, display helpful fallback UIs, and keep the rest of your application functioning.

## What Are Error Boundaries

Error Boundaries are React components that catch JavaScript errors anywhere in their child component tree, log those errors, and display a fallback UI instead of crashing the entire component tree. They work like a JavaScript `catch {}` block, but for components.

Before Error Boundaries were introduced in React 16, a JavaScript error inside a component would corrupt React's internal state and cause cryptic errors on subsequent renders. Error Boundaries provide a clean way to handle these situations.

```js
// Without Error Boundaries - one error crashes the entire app
function App() {
  return (
    <div>
      <Header />
      <BuggyWidget /> {/* If this throws, the entire App crashes */}
      <Footer />
    </div>
  )
}

// With Error Boundaries - the error is contained
function App() {
  return (
    <div>
      <Header />
      <ErrorBoundary>
        <BuggyWidget /> {/* If this throws, only this section shows a fallback */}
      </ErrorBoundary>
      <Footer />
    </div>
  )
}
```

## Why Error Boundaries Matter

Error Boundaries matter for several key reasons:

1. **User Experience**: Instead of a blank white screen, users see a helpful message explaining that something went wrong.
2. **Fault Isolation**: An error in one widget does not bring down your entire application.
3. **Error Reporting**: You can log errors to monitoring services for debugging.
4. **Recovery Options**: You can offer users ways to recover, such as retrying or navigating away.
5. **Production Stability**: Real-world apps need resilience against unexpected failures.

## Creating an Error Boundary Class Component

Error Boundaries must be class components because they rely on lifecycle methods that are not available in function components. A component becomes an Error Boundary when it defines either (or both) of two lifecycle methods: `static getDerivedStateFromError()` and `componentDidCatch()`.

```js
import React, { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render shows the fallback UI
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    // You can log the error to an error reporting service
    console.error('Error Boundary caught an error:', error, errorInfo)
    this.setState({ errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>Something went wrong.</h2>
          <p>We are sorry for the inconvenience. Please try refreshing the page.</p>
          <details style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
```

### Using the Error Boundary

```js
import React from 'react'
import ErrorBoundary from './ErrorBoundary'
import UserProfile from './UserProfile'
import Dashboard from './Dashboard'

function App() {
  return (
    <div className='app'>
      <h1>My Application</h1>
      <ErrorBoundary>
        <UserProfile userId={123} />
      </ErrorBoundary>
      <ErrorBoundary>
        <Dashboard />
      </ErrorBoundary>
    </div>
  )
}

export default App
```

## getDerivedStateFromError

`static getDerivedStateFromError(error)` is called during the render phase after a descendant component throws an error. It receives the error that was thrown and should return an object to update state. This method is used to render a fallback UI after an error is thrown.

```js
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    // This is called during the render phase
    // It should return a plain object to update state
    // Do NOT perform side effects here
    return {
      hasError: true,
      error: error
    }
  }

  render() {
    if (this.state.hasError) {
      return <h1>Oops! Something broke.</h1>
    }
    return this.props.children
  }
}
```

Key characteristics of `getDerivedStateFromError`:
- It is a static method (no access to `this`)
- It runs during the render phase
- It should be pure and free of side effects
- It returns an object that is merged into the component's state

## componentDidCatch

`componentDidCatch(error, errorInfo)` is called during the commit phase after a descendant component throws an error. It receives two parameters: the error itself and an `errorInfo` object containing a `componentStack` property with information about which component threw the error.

```js
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // This is called during the commit phase
    // You CAN perform side effects here
    // Perfect place for logging errors

    // Log to console
    console.error('Error:', error.message)
    console.error('Component Stack:', errorInfo.componentStack)

    // Send to an error reporting service
    logErrorToService({
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString()
    })
  }

  render() {
    if (this.state.hasError) {
      return <FallbackUI />
    }
    return this.props.children
  }
}

// Example error reporting function
function logErrorToService(errorData) {
  fetch('/api/errors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(errorData)
  })
}
```

Key characteristics of `componentDidCatch`:
- It is an instance method (has access to `this`)
- It runs during the commit phase (after the DOM has been updated)
- It is the right place for side effects like logging
- The `errorInfo.componentStack` shows the trace of components that led to the error

## Designing Fallback UIs

A good fallback UI communicates what happened and offers guidance. Here are several approaches:

### Simple Error Message

```js
function SimpleFallback() {
  return (
    <div className='error-fallback'>
      <h2>Something went wrong</h2>
      <p>Please try again later.</p>
    </div>
  )
}
```

### Informative Fallback with Error Details

```js
function DetailedFallback({ error, resetError }) {
  return (
    <div className='error-fallback' role='alert'>
      <div className='error-icon'>⚠️</div>
      <h2>We hit a snag</h2>
      <p>The following error occurred:</p>
      <pre className='error-message'>{error.message}</pre>
      <div className='error-actions'>
        <button onClick={resetError}>Try Again</button>
        <button onClick={() => window.location.href = '/'}>
          Go to Home
        </button>
      </div>
    </div>
  )
}
```

### Context-Specific Fallbacks

```js
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      // Use a custom fallback if provided, otherwise use the default
      if (this.props.fallback) {
        return this.props.fallback
      }
      if (this.props.FallbackComponent) {
        const FallbackComponent = this.props.FallbackComponent
        return <FallbackComponent error={this.state.error} />
      }
      return <h2>Something went wrong.</h2>
    }
    return this.props.children
  }
}

// Usage with different fallbacks
function App() {
  return (
    <div>
      <ErrorBoundary fallback={<p>Could not load navigation.</p>}>
        <Navigation />
      </ErrorBoundary>

      <ErrorBoundary FallbackComponent={DashboardError}>
        <Dashboard />
      </ErrorBoundary>

      <ErrorBoundary fallback={<p>Could not load sidebar.</p>}>
        <Sidebar />
      </ErrorBoundary>
    </div>
  )
}
```

## Error Boundary Placement Strategies

Where you place error boundaries determines the granularity of your error handling. There are two main strategies.

### Broad Error Boundaries

A broad (top-level) error boundary wraps large portions of your application. It acts as a last line of defense.

```js
function App() {
  return (
    <ErrorBoundary FallbackComponent={AppCrashedFallback}>
      <Router>
        <Header />
        <main>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/profile' element={<Profile />} />
          </Routes>
        </main>
        <Footer />
      </Router>
    </ErrorBoundary>
  )
}
```

**Pros**: Simple to implement, catches everything.
**Cons**: Any error replaces the entire UI with a fallback.

### Granular Error Boundaries

Granular error boundaries wrap individual features or widgets. They provide better fault isolation.

```js
function Dashboard() {
  return (
    <div className='dashboard'>
      <h1>Dashboard</h1>

      <div className='dashboard-grid'>
        <ErrorBoundary fallback={<WidgetError name='Analytics' />}>
          <AnalyticsWidget />
        </ErrorBoundary>

        <ErrorBoundary fallback={<WidgetError name='Revenue' />}>
          <RevenueWidget />
        </ErrorBoundary>

        <ErrorBoundary fallback={<WidgetError name='Users' />}>
          <UsersWidget />
        </ErrorBoundary>

        <ErrorBoundary fallback={<WidgetError name='Activity' />}>
          <ActivityFeed />
        </ErrorBoundary>
      </div>
    </div>
  )
}

function WidgetError({ name }) {
  return (
    <div className='widget-error'>
      <p>Could not load {name} widget.</p>
      <button onClick={() => window.location.reload()}>Reload</button>
    </div>
  )
}
```

**Pros**: Errors are isolated to specific features, rest of the app continues to work.
**Cons**: More code, need to decide placement carefully.

### Recommended Approach: Layered Boundaries

In practice, use both. Have a top-level boundary as a safety net and granular boundaries around risky areas.

```js
function App() {
  return (
    <ErrorBoundary FallbackComponent={FullPageError}>
      <Header />
      <main>
        <ErrorBoundary FallbackComponent={SectionError}>
          <ContentArea />
        </ErrorBoundary>
      </main>
      <Footer />
    </ErrorBoundary>
  )
}
```

## Recovery Patterns

Simply showing a fallback is often not enough. Users need ways to recover from errors.

### Retry Button Pattern

```js
class RetryErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='error-retry'>
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={this.handleRetry}>
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
```

When the user clicks "Try Again", the state resets and React will attempt to re-render the children. If the error was transient (such as a network timeout), the component may succeed on retry.

### Reset State Pattern

Sometimes you need to reset not just the error boundary but also the child component state. Using a `key` prop is an effective technique:

```js
function RecoverableSection({ children }) {
  const [resetKey, setResetKey] = useState(0)

  const handleReset = () => {
    setResetKey(prev => prev + 1)
  }

  return (
    <ErrorBoundaryWithReset
      key={resetKey}
      onReset={handleReset}
    >
      {children}
    </ErrorBoundaryWithReset>
  )
}

class ErrorBoundaryWithReset extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='error-reset'>
          <h2>This section encountered an error</h2>
          <button onClick={this.props.onReset}>
            Reset This Section
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
```

## Using the react-error-boundary Library

The `react-error-boundary` library provides a robust, function-component-friendly API for error boundaries. It eliminates the need to write class components.

### Installation

```bash
npm install react-error-boundary
```

### Basic Usage

```js
import { ErrorBoundary } from 'react-error-boundary'

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div role='alert'>
      <h2>Something went wrong:</h2>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Reset the state of your app so the error does not reoccur
      }}
      onError={(error, info) => {
        // Log error to a reporting service
        console.error('Logged error:', error, info)
      }}
    >
      <MyApp />
    </ErrorBoundary>
  )
}
```

### Using resetKeys

The `resetKeys` prop lets you automatically reset the error boundary when certain values change:

```js
import { ErrorBoundary } from 'react-error-boundary'

function SearchResults({ query }) {
  // Component that might throw
  if (!query) throw new Error('Query is required')
  return <div>Results for: {query}</div>
}

function SearchPage() {
  const [query, setQuery] = useState('')

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Search...'
      />
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        resetKeys={[query]}
      >
        <SearchResults query={query} />
      </ErrorBoundary>
    </div>
  )
}
```

When `query` changes, the error boundary automatically resets.

### useErrorBoundary Hook

The library also provides a hook for imperatively triggering error boundaries from event handlers or async code:

```js
import { useErrorBoundary } from 'react-error-boundary'

function DataLoader() {
  const { showBoundary } = useErrorBoundary()
  const [data, setData] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/data')
        if (!response.ok) throw new Error('Failed to fetch')
        const result = await response.json()
        setData(result)
      } catch (error) {
        showBoundary(error)
      }
    }
    fetchData()
  }, [showBoundary])

  if (!data) return <p>Loading...</p>
  return <div>{JSON.stringify(data)}</div>
}
```

## Limitations of Error Boundaries

Error boundaries do not catch errors in the following scenarios:

1. **Event handlers** - Errors in onClick, onChange, etc. do not propagate to error boundaries
2. **Asynchronous code** - setTimeout, requestAnimationFrame, async/await
3. **Server-side rendering** - Errors during SSR
4. **Errors thrown in the error boundary itself** - An error boundary cannot catch its own errors

```js
function ButtonComponent() {
  const handleClick = () => {
    // This error will NOT be caught by an error boundary
    throw new Error('Clicked error')
  }

  return <button onClick={handleClick}>Click Me</button>
}

function AsyncComponent() {
  useEffect(() => {
    // This error will NOT be caught by an error boundary
    setTimeout(() => {
      throw new Error('Async error')
    }, 1000)
  }, [])

  return <div>Async Component</div>
}
```

For event handler errors, you must use regular try/catch:

```js
function ButtonWithErrorHandling() {
  const [error, setError] = useState(null)

  const handleClick = () => {
    try {
      // risky operation
      performDangerousAction()
    } catch (err) {
      setError(err)
    }
  }

  if (error) {
    return <p>An error occurred: {error.message}</p>
  }

  return <button onClick={handleClick}>Perform Action</button>
}
```

## Error Boundaries with Async Code and Event Handlers

While error boundaries cannot directly catch async errors or event handler errors, there are patterns to bridge this gap.

### Pattern 1: State-Based Error Propagation

You can force an error boundary to catch an error by setting state that causes a throw during render:

```js
function useThrowAsyncError() {
  const [, setState] = useState()

  return (error) => {
    setState(() => {
      throw error
    })
  }
}

function DataFetcher() {
  const throwError = useThrowAsyncError()
  const [data, setData] = useState(null)

  useEffect(() => {
    fetch('/api/data')
      .then(res => {
        if (!res.ok) throw new Error('Fetch failed')
        return res.json()
      })
      .then(setData)
      .catch(throwError) // This will be caught by the Error Boundary
  }, [throwError])

  if (!data) return <p>Loading...</p>
  return <pre>{JSON.stringify(data, null, 2)}</pre>
}

// Wrap with an error boundary
function App() {
  return (
    <ErrorBoundary fallback={<p>Failed to load data</p>}>
      <DataFetcher />
    </ErrorBoundary>
  )
}
```

### Pattern 2: Event Handler Errors with useErrorBoundary

Using `react-error-boundary`, you can handle event errors elegantly:

```js
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary'

function DeleteButton({ itemId }) {
  const { showBoundary } = useErrorBoundary()

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/items/${itemId}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        throw new Error('Failed to delete item')
      }
    } catch (error) {
      showBoundary(error)
    }
  }

  return <button onClick={handleDelete}>Delete</button>
}

function ItemList() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <DeleteButton itemId={1} />
      <DeleteButton itemId={2} />
    </ErrorBoundary>
  )
}
```

### Pattern 3: Combining Error Boundaries with Suspense

Error Boundaries pair well with React Suspense for data fetching scenarios:

```js
import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'

function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Suspense fallback={<LoadingSpinner />}>
        <DataComponent />
      </Suspense>
    </ErrorBoundary>
  )
}
```

This pattern handles both loading states (Suspense) and error states (Error Boundary) cleanly.

# Exercises

## Exercises: Level 1

1. Create a basic `ErrorBoundary` class component that catches errors and displays "Something went wrong" as a fallback.
2. Write a component that intentionally throws an error during render and wrap it with your error boundary.
3. Explain the difference between `getDerivedStateFromError` and `componentDidCatch`. When would you use each one?
4. What types of errors do error boundaries NOT catch? List at least three scenarios.
5. Create a fallback UI component that displays the error message and a suggestion to refresh the page.

## Exercises: Level 2

1. Build an error boundary with a retry button that resets the error state and attempts to re-render the children.
2. Create a `RecoverableWidget` component that uses the key-reset pattern to fully remount children after an error.
3. Implement a layered error boundary strategy with a top-level boundary and granular boundaries around individual widgets.
4. Install and use `react-error-boundary` library. Create a component that uses `FallbackComponent`, `onReset`, and `onError` props.
5. Build a custom `useThrowAsyncError` hook that allows async errors to be caught by error boundaries.

## Exercises: Level 3

1. Build an error reporting system that logs errors from error boundaries to a backend API endpoint. Include the component stack, error message, timestamp, and user context.
2. Create a dashboard application with four widgets, each wrapped in its own error boundary. Implement individual retry and a "Reset All" button that resets all boundaries simultaneously.
3. Implement a full error handling strategy for a data-fetching component that handles loading states with Suspense, error states with Error Boundaries, and provides retry functionality using `useErrorBoundary`.
4. Build a reusable error boundary component library that supports: custom fallback components, automatic reset on route change, error logging callbacks, and different severity levels (warning vs critical).

[<< Day 33](../33_Day_Advanced_State_Management/33_advanced_state_management.md) | [Day 35>>](../35_Day_Testing/35_testing.md)
