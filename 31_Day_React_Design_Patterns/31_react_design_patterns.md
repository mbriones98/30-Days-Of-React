<div align="center">
  <h1> 30 Days Of React: React Design Patterns</h1>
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

[<< Day 30](../30_conclusions/30_conclusions.md) | [Day 32>>](../32_Day_Performance_Optimization/32_performance_optimization.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_31.jpg)

- [React Design Patterns](#react-design-patterns)
  - [Compound Components Pattern](#compound-components-pattern)
  - [Render Props Pattern](#render-props-pattern)
  - [Provider Pattern](#provider-pattern)
  - [Container/Presentational Pattern](#containerpresentational-pattern)
  - [Hooks Composition Pattern](#hooks-composition-pattern)
  - [Custom Hook Pattern as Alternative to HOCs](#custom-hook-pattern-as-alternative-to-hocs)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# React Design Patterns

Design patterns are proven solutions to common problems in software development. In React, design patterns help us write components that are reusable, maintainable, and easy to understand. In this section, we will explore some of the most important React design patterns that every developer should know.

## Compound Components Pattern

The Compound Components pattern allows you to create a set of components that work together to form a complete UI element. These components share an implicit state and communicate with each other behind the scenes, giving the user of the component full control over rendering.

Think of it like the HTML `<select>` and `<option>` elements - they work together and the `<select>` manages the state while `<option>` elements define the choices.

### Basic Example - Toggle Component

```js
import React, { createContext, useState, useContext } from 'react'

// Create a context for the Toggle compound component
const ToggleContext = createContext()

function Toggle({ children }) {
  const [on, setOn] = useState(false)
  const toggle = () => setOn(!on)

  return (
    <ToggleContext.Provider value={{ on, toggle }}>
      {children}
    </ToggleContext.Provider>
  )
}

// Sub-components that access shared state
Toggle.On = function ToggleOn({ children }) {
  const { on } = useContext(ToggleContext)
  return on ? children : null
}

Toggle.Off = function ToggleOff({ children }) {
  const { on } = useContext(ToggleContext)
  return on ? null : children
}

Toggle.Button = function ToggleButton(props) {
  const { on, toggle } = useContext(ToggleContext)
  return <button onClick={toggle} {...props}>{on ? 'ON' : 'OFF'}</button>
}

// Usage
function App() {
  return (
    <Toggle>
      <Toggle.On>The button is on</Toggle.On>
      <Toggle.Off>The button is off</Toggle.Off>
      <Toggle.Button />
    </Toggle>
  )
}
```

### Advanced Example - Accordion Component

```js
import React, { createContext, useState, useContext } from 'react'

const AccordionContext = createContext()

function Accordion({ children, allowMultiple = false }) {
  const [openItems, setOpenItems] = useState([])

  const toggleItem = (id) => {
    if (allowMultiple) {
      setOpenItems((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      )
    } else {
      setOpenItems((prev) => (prev.includes(id) ? [] : [id]))
    }
  }

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div className='accordion'>{children}</div>
    </AccordionContext.Provider>
  )
}

Accordion.Item = function AccordionItem({ children, id }) {
  const { openItems } = useContext(AccordionContext)
  const isOpen = openItems.includes(id)

  return (
    <div className={`accordion-item ${isOpen ? 'open' : ''}`}>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { id, isOpen })
      )}
    </div>
  )
}

Accordion.Header = function AccordionHeader({ children, id }) {
  const { toggleItem } = useContext(AccordionContext)
  return (
    <button className='accordion-header' onClick={() => toggleItem(id)}>
      {children}
    </button>
  )
}

Accordion.Panel = function AccordionPanel({ children, isOpen }) {
  return isOpen ? <div className='accordion-panel'>{children}</div> : null
}

// Usage
function App() {
  return (
    <Accordion>
      <Accordion.Item id='1'>
        <Accordion.Header>What is React?</Accordion.Header>
        <Accordion.Panel>
          React is a JavaScript library for building user interfaces.
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item id='2'>
        <Accordion.Header>What are hooks?</Accordion.Header>
        <Accordion.Panel>
          Hooks are functions that let you use state and lifecycle features in
          functional components.
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
```

When to use: Use the compound components pattern when you have a component that has multiple related sub-components that need to share state. It provides a clean, declarative API for consumers of your component.

## Render Props Pattern

The Render Props pattern is a technique for sharing code between React components using a prop whose value is a function. A component with a render prop takes a function that returns a React element and calls it instead of implementing its own render logic.

### Basic Example - Mouse Tracker

```js
import React, { useState, useEffect } from 'react'

function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (event) => {
      setPosition({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return render(position)
}

// Usage - render as a cat following the mouse
function App() {
  return (
    <div style={{ height: '100vh' }}>
      <h1>Move the mouse around!</h1>
      <MouseTracker
        render={({ x, y }) => (
          <img
            src='/cat.png'
            alt='cat'
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 50,
              height: 50,
            }}
          />
        )}
      />
    </div>
  )
}
```

### Practical Example - Data Fetcher

```js
import React, { useState, useEffect } from 'react'

function DataFetcher({ url, render }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch(url)
        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [url])

  return render({ data, loading, error })
}

// Usage
function UserList() {
  return (
    <DataFetcher
      url='https://jsonplaceholder.typicode.com/users'
      render={({ data, loading, error }) => {
        if (loading) return <p>Loading...</p>
        if (error) return <p>Error: {error}</p>

        return (
          <ul>
            {data.map((user) => (
              <li key={user.id}>{user.name}</li>
            ))}
          </ul>
        )
      }}
    />
  )
}
```

### Using children as a Function

You can also use the `children` prop as a render function, which is a common variation:

```js
function WindowSize({ children }) {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return children(size)
}

// Usage
function App() {
  return (
    <WindowSize>
      {({ width, height }) => (
        <p>
          Window size: {width} x {height}
        </p>
      )}
    </WindowSize>
  )
}
```

When to use: Use render props when you want to share behavior between components without coupling them to a specific UI. Note that custom hooks often provide a simpler alternative to render props in modern React.

## Provider Pattern

The Provider pattern uses React Context to share data across many components without passing props through every level of the tree. This is particularly useful for things like themes, user authentication, locale preferences, or any "global" data.

### Theme Provider Example

```js
import React, { createContext, useContext, useState } from 'react'

// Create the context
const ThemeContext = createContext()

// Define themes
const themes = {
  light: {
    background: '#ffffff',
    color: '#333333',
    buttonBg: '#0070f3',
    buttonColor: '#ffffff',
  },
  dark: {
    background: '#1a1a2e',
    color: '#e0e0e0',
    buttonBg: '#e94560',
    buttonColor: '#ffffff',
  },
}

// Provider component
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const value = {
    theme: themes[theme],
    themeName: theme,
    toggleTheme,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// Custom hook for consuming the context
function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

// Components consuming theme
function Header() {
  const { theme, themeName, toggleTheme } = useTheme()
  return (
    <header style={{ background: theme.background, color: theme.color, padding: '1rem' }}>
      <h1>My App</h1>
      <button
        onClick={toggleTheme}
        style={{ background: theme.buttonBg, color: theme.buttonColor }}
      >
        Switch to {themeName === 'light' ? 'dark' : 'light'} mode
      </button>
    </header>
  )
}

function Content() {
  const { theme } = useTheme()
  return (
    <main style={{ background: theme.background, color: theme.color, padding: '2rem' }}>
      <p>This content adapts to the current theme automatically.</p>
    </main>
  )
}

// App with Provider wrapping everything
function App() {
  return (
    <ThemeProvider>
      <Header />
      <Content />
    </ThemeProvider>
  )
}
```

### Composing Multiple Providers

In real-world applications you might have several providers. You can compose them:

```js
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const login = (userData) => setUser(userData)
  const logout = () => setUser(null)
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const addNotification = (msg) =>
    setNotifications((prev) => [...prev, { id: Date.now(), msg }])
  const removeNotification = (id) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  return (
    <NotificationContext.Provider
      value={{ notifications, addNotification, removeNotification }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

// Compose providers
function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>{children}</NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

function App() {
  return (
    <AppProviders>
      <MainApplication />
    </AppProviders>
  )
}
```

When to use: Use the Provider pattern when you have data that needs to be accessible by many components at different nesting levels. Avoid using it for data that only a few closely-related components need - prop drilling is fine for shallow trees.

## Container/Presentational Pattern

The Container/Presentational pattern (also known as Smart/Dumb components) separates the logic of a component from its presentation. Container components handle the data fetching and state management, while presentational components focus only on how things look.

### Example - User Profile

```js
// Presentational Component - only handles display
function UserProfile({ user, loading, error }) {
  if (loading) return <div className='skeleton'>Loading...</div>
  if (error) return <div className='error'>Error: {error}</div>

  return (
    <div className='user-profile'>
      <img src={user.avatar} alt={user.name} className='avatar' />
      <h2>{user.name}</h2>
      <p className='email'>{user.email}</p>
      <p className='bio'>{user.bio}</p>
      <div className='stats'>
        <span>{user.followers} followers</span>
        <span>{user.following} following</span>
      </div>
    </div>
  )
}

// Container Component - handles data and logic
function UserProfileContainer({ userId }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/users/${userId}`)
        const data = await response.json()
        setUser(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  return <UserProfile user={user} loading={loading} error={error} />
}
```

### Example - Product List

```js
// Presentational - displays a list of products
function ProductList({ products, onAddToCart }) {
  return (
    <div className='product-grid'>
      {products.map((product) => (
        <div key={product.id} className='product-card'>
          <img src={product.image} alt={product.name} />
          <h3>{product.name}</h3>
          <p>${product.price.toFixed(2)}</p>
          <button onClick={() => onAddToCart(product)}>Add to Cart</button>
        </div>
      ))}
    </div>
  )
}

// Container - handles data fetching and cart logic
function ProductListContainer() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then(setProducts)
  }, [])

  const handleAddToCart = (product) => {
    setCart((prev) => [...prev, { ...product, quantity: 1 }])
  }

  return <ProductList products={products} onAddToCart={handleAddToCart} />
}
```

When to use: This pattern is great for keeping your UI components reusable and testable. Presentational components can be easily used in different contexts because they do not depend on specific data sources. In modern React, custom hooks often replace container components for data logic.

## Hooks Composition Pattern

The Hooks Composition pattern involves building complex behavior by composing multiple smaller, focused hooks together. Each hook handles one concern, and you combine them to create powerful components.

### Example - Form Handling with Composed Hooks

```js
import { useState, useCallback, useMemo } from 'react'

// Hook for managing a single form field
function useField(initialValue = '') {
  const [value, setValue] = useState(initialValue)
  const [touched, setTouched] = useState(false)

  const onChange = (e) => setValue(e.target.value)
  const onBlur = () => setTouched(true)
  const reset = () => {
    setValue(initialValue)
    setTouched(false)
  }

  return { value, touched, onChange, onBlur, reset }
}

// Hook for validation
function useValidation(value, validators) {
  const errors = useMemo(() => {
    return validators
      .map((validator) => validator(value))
      .filter((error) => error !== null)
  }, [value, validators])

  const isValid = errors.length === 0

  return { errors, isValid }
}

// Hook for form submission
function useSubmit(onSubmit) {
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const handleSubmit = useCallback(
    async (data) => {
      setSubmitting(true)
      setSubmitError(null)
      try {
        await onSubmit(data)
      } catch (err) {
        setSubmitError(err.message)
      } finally {
        setSubmitting(false)
      }
    },
    [onSubmit]
  )

  return { submitting, submitError, handleSubmit }
}

// Compose hooks in a component
function RegistrationForm() {
  const email = useField('')
  const password = useField('')
  const confirmPassword = useField('')

  const emailValidation = useValidation(email.value, [
    (val) => (!val ? 'Email is required' : null),
    (val) => (!/\S+@\S+\.\S+/.test(val) ? 'Invalid email format' : null),
  ])

  const passwordValidation = useValidation(password.value, [
    (val) => (!val ? 'Password is required' : null),
    (val) => (val.length < 8 ? 'Password must be at least 8 characters' : null),
  ])

  const { submitting, submitError, handleSubmit } = useSubmit(async (data) => {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Registration failed')
  })

  const onSubmit = (e) => {
    e.preventDefault()
    if (emailValidation.isValid && passwordValidation.isValid) {
      handleSubmit({ email: email.value, password: password.value })
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div>
        <input type='email' placeholder='Email' {...email} />
        {email.touched && emailValidation.errors.map((err, i) => (
          <span key={i} className='error'>{err}</span>
        ))}
      </div>
      <div>
        <input type='password' placeholder='Password' {...password} />
        {password.touched && passwordValidation.errors.map((err, i) => (
          <span key={i} className='error'>{err}</span>
        ))}
      </div>
      <button type='submit' disabled={submitting}>
        {submitting ? 'Registering...' : 'Register'}
      </button>
      {submitError && <p className='error'>{submitError}</p>}
    </form>
  )
}
```

When to use: Use hooks composition whenever you find yourself writing complex components with multiple concerns. Breaking logic into smaller hooks makes code more readable, testable, and reusable across different components.

## Custom Hook Pattern as Alternative to HOCs

Higher-Order Components (HOCs) were once the primary way to share logic in React. Custom hooks provide a simpler, more composable alternative that avoids common HOC pitfalls like wrapper hell and prop collisions.

### Before (HOC Approach)

```js
// HOC for adding authentication check
function withAuth(WrappedComponent) {
  return function AuthenticatedComponent(props) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      fetch('/api/me')
        .then((res) => res.json())
        .then((data) => {
          setUser(data)
          setLoading(false)
        })
    }, [])

    if (loading) return <p>Loading...</p>
    if (!user) return <p>Please log in</p>

    return <WrappedComponent {...props} user={user} />
  }
}

// HOC for adding window size
function withWindowSize(WrappedComponent) {
  return function WithWindowSizeComponent(props) {
    const [size, setSize] = useState({
      width: window.innerWidth,
      height: window.innerHeight,
    })

    useEffect(() => {
      const handleResize = () =>
        setSize({ width: window.innerWidth, height: window.innerHeight })
      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }, [])

    return <WrappedComponent {...props} windowSize={size} />
  }
}

// Combining multiple HOCs leads to wrapper hell
const EnhancedDashboard = withAuth(withWindowSize(Dashboard))
```

### After (Custom Hook Approach)

```js
// Custom hook for authentication
function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => {
        setUser(data)
        setLoading(false)
      })
  }, [])

  return { user, loading, isAuthenticated: !!user }
}

// Custom hook for window size
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return size
}

// Simple, flat composition with hooks
function Dashboard() {
  const { user, loading, isAuthenticated } = useAuth()
  const { width, height } = useWindowSize()

  if (loading) return <p>Loading...</p>
  if (!isAuthenticated) return <p>Please log in</p>

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>
        Window: {width} x {height}
      </p>
      {width < 768 ? <MobileLayout /> : <DesktopLayout />}
    </div>
  )
}
```

### Benefits of Custom Hooks Over HOCs

| Aspect | HOCs | Custom Hooks |
| --- | --- | --- |
| Composition | Nested wrappers | Flat, in-component |
| Prop collisions | Possible (props can overwrite) | None (you name variables) |
| TypeScript support | Complex typing | Simple return types |
| Readability | Hard to trace data flow | Clear, top-down |
| Testing | Need to unwrap wrappers | Test hooks directly |

When to use: Prefer custom hooks over HOCs for new code in modern React applications. HOCs still have their place when you need to wrap a component with additional rendering (like error boundaries or layout wrappers), but for sharing stateful logic, hooks are the better choice.

## Exercises

### Exercises: Level 1

1. Create a compound component called `Tabs` with sub-components `Tabs.List`, `Tabs.Tab`, and `Tabs.Panel` that manage tab state internally.
2. Implement a render prop component called `HoverDetector` that reports whether the mouse is hovering over its children.
3. Create a `LanguageProvider` using the Provider pattern that provides the current language and a function to change it.

### Exercises: Level 2

1. Build a `FormField` compound component with sub-components for `Label`, `Input`, `ErrorMessage`, and `HelperText` that share validation state.
2. Convert the following HOC to a custom hook: a `withLocalStorage` HOC that persists component state to localStorage.
3. Create a hooks composition that combines `useDebounce`, `useFetch`, and `useCache` to build a search-as-you-type component.

### Exercises: Level 3

1. Build a complete dropdown menu using the compound components pattern that supports keyboard navigation, nested menus, and proper accessibility (ARIA attributes).
2. Create a flexible `DataTable` component that uses render props for cell rendering, a provider for table-level configuration (sorting, pagination), and composed hooks for filtering and selection state.
3. Refactor an existing application that uses at least three HOCs into one that uses custom hooks instead. Compare the code readability and component tree depth before and after.

🎉 CONGRATULATIONS ! 🎉

[<< Day 30](../30_conclusions/30_conclusions.md) | [Day 32>>](../32_Day_Performance_Optimization/32_performance_optimization.md)
