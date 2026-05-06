<div align="center">
  <h1> 30 Days Of React: TypeScript with React</h1>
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

[<< Day 37](../37_Day_React_Suspense/37_react_suspense.md) | [Day 39>>](../39_Day_Accessibility/39_accessibility.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_38.jpg)

- [TypeScript with React](#typescript-with-react)
  - [Why TypeScript with React](#why-typescript-with-react)
  - [Setting Up a TypeScript React Project](#setting-up-a-typescript-react-project)
  - [Typing Component Props](#typing-component-props)
  - [Typing State with useState](#typing-state-with-usestate)
  - [Typing Events](#typing-events)
  - [Typing Refs with useRef](#typing-refs-with-useref)
  - [Generics in Components](#generics-in-components)
  - [Typing Context with createContext](#typing-context-with-createcontext)
  - [Typing Custom Hooks](#typing-custom-hooks)
  - [Utility Types](#utility-types)
  - [Discriminated Unions for Props](#discriminated-unions-for-props)
  - [Typing Children](#typing-children)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# TypeScript with React

TypeScript adds static type checking to JavaScript, catching errors at compile time rather than runtime. When combined with React, TypeScript provides autocompletion, refactoring support, and documentation through types, making your components more reliable and easier to maintain.

## Why TypeScript with React

TypeScript offers significant benefits when building React applications:

- **Catch bugs early**: Type errors are caught during development, not in production
- **Better developer experience**: Autocompletion and inline documentation in your editor
- **Self-documenting code**: Types serve as documentation for component APIs
- **Safer refactoring**: The compiler catches breaking changes across your codebase
- **Team collaboration**: Types make it clear what props a component expects

### JavaScript vs TypeScript Comparison

```js
// JavaScript - no type safety
function Greeting({ name, age }) {
  return (
    <div>
      <h1>Hello, {name}</h1>
      <p>You are {age} years old</p>
    </div>
  )
}

// Easy to make mistakes
<Greeting name={42} age="not a number" />  // No error!
```

```tsx
// TypeScript - fully typed
interface GreetingProps {
  name: string
  age: number
}

function Greeting({ name, age }: GreetingProps) {
  return (
    <div>
      <h1>Hello, {name}</h1>
      <p>You are {age} years old</p>
    </div>
  )
}

// TypeScript catches the error immediately
<Greeting name={42} age="not a number" />  // Error! Type mismatch
```

## Setting Up a TypeScript React Project

### Using Vite (Recommended)

```bash
# Create a new Vite project with React and TypeScript
npm create vite@latest my-app -- --template react-ts

cd my-app
npm install
npm run dev
```

### Using Create React App

```bash
# Create a new CRA project with TypeScript
npx create-react-app my-app --template typescript

cd my-app
npm start
```

### Adding TypeScript to an Existing Project

```bash
# Install TypeScript and type definitions
npm install --save-dev typescript @types/react @types/react-dom

# Create tsconfig.json
npx tsc --init
```

A typical `tsconfig.json` for React:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

## Typing Component Props

### Using Interfaces

```tsx
// Define props with an interface
interface ButtonProps {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary' | 'danger'  // optional prop
  disabled?: boolean
}

function Button({ label, onClick, variant = 'primary', disabled = false }: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  )
}

// Usage
<Button label="Submit" onClick={() => console.log('clicked')} />
<Button label="Delete" onClick={handleDelete} variant="danger" />
```

### Using Type Aliases

```tsx
// Type aliases work similarly to interfaces for props
type CardProps = {
  title: string
  description: string
  imageUrl?: string
  tags: string[]
}

function Card({ title, description, imageUrl, tags }: CardProps) {
  return (
    <div className="card">
      {imageUrl && <img src={imageUrl} alt={title} />}
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="tags">
        {tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
      </div>
    </div>
  )
}
```

### Interface vs Type for Props

```tsx
// Interfaces can be extended
interface BaseProps {
  id: string
  className?: string
}

interface ClickableProps extends BaseProps {
  onClick: () => void
}

// Types use intersection
type BaseType = {
  id: string
  className?: string
}

type ClickableType = BaseType & {
  onClick: () => void
}
```

## Typing State with useState

The `useState` hook can be typed explicitly using generics:

```tsx
import { useState } from 'react'

// TypeScript infers the type from the initial value
const [count, setCount] = useState(0)           // number
const [name, setName] = useState('')            // string
const [isOpen, setIsOpen] = useState(false)     // boolean

// Explicit typing needed for complex types or null initial values
interface User {
  id: number
  name: string
  email: string
}

const [user, setUser] = useState<User | null>(null)

// Typing arrays
const [items, setItems] = useState<string[]>([])
const [users, setUsers] = useState<User[]>([])

// Using the typed state
function UserProfile() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser().then(data => {
      setUser(data)     // TypeScript ensures data matches User interface
      setLoading(false)
    })
  }, [])

  if (loading) return <Spinner />
  if (!user) return <p>No user found</p>

  // TypeScript knows user is not null here (narrowing)
  return <h1>{user.name}</h1>
}
```

## Typing Events

React provides specific event types for different DOM events:

```tsx
import { useState, ChangeEvent, MouseEvent, FormEvent, KeyboardEvent } from 'react'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Typing change events
  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value)
  }

  // Typing click events
  const handleButtonClick = (e: MouseEvent<HTMLButtonElement>) => {
    console.log('Button clicked at:', e.clientX, e.clientY)
  }

  // Typing form submission
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    console.log('Submitting:', { email, password })
  }

  // Typing keyboard events
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      console.log('Enter pressed')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={handleEmailChange}
        onKeyDown={handleKeyDown}
      />
      <input
        type="password"
        value={password}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
      />
      <button type="submit" onClick={handleButtonClick}>
        Log In
      </button>
    </form>
  )
}
```

### Common Event Types Reference

```tsx
// Input elements
onChange: ChangeEvent<HTMLInputElement>
onChange: ChangeEvent<HTMLTextAreaElement>
onChange: ChangeEvent<HTMLSelectElement>

// Mouse events
onClick: MouseEvent<HTMLButtonElement>
onMouseOver: MouseEvent<HTMLDivElement>

// Form events
onSubmit: FormEvent<HTMLFormElement>

// Keyboard events
onKeyDown: KeyboardEvent<HTMLInputElement>
onKeyUp: KeyboardEvent<HTMLInputElement>

// Focus events
onFocus: FocusEvent<HTMLInputElement>
onBlur: FocusEvent<HTMLInputElement>

// Drag events
onDrag: DragEvent<HTMLDivElement>
onDrop: DragEvent<HTMLDivElement>
```

## Typing Refs with useRef

```tsx
import { useRef, useEffect } from 'react'

function TextInput() {
  // Typing a ref for a DOM element
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Must check for null before using
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  return <input ref={inputRef} type="text" placeholder="Auto-focused" />
}

// Typing a mutable ref (for storing values, not DOM elements)
function Timer() {
  const intervalRef = useRef<number | null>(null)
  const [count, setCount] = useState(0)

  const startTimer = () => {
    intervalRef.current = window.setInterval(() => {
      setCount(c => c + 1)
    }, 1000)
  }

  const stopTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={startTimer}>Start</button>
      <button onClick={stopTimer}>Stop</button>
    </div>
  )
}
```

## Generics in Components

Generics allow you to create reusable components that work with multiple types:

```tsx
// A generic List component
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
  keyExtractor: (item: T) => string
}

function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return (
    <ul>
      {items.map(item => (
        <li key={keyExtractor(item)}>
          {renderItem(item)}
        </li>
      ))}
    </ul>
  )
}

// Usage with different types
interface User {
  id: string
  name: string
}

interface Product {
  sku: string
  title: string
  price: number
}

function App() {
  const users: User[] = [{ id: '1', name: 'Alice' }, { id: '2', name: 'Bob' }]
  const products: Product[] = [{ sku: 'A1', title: 'Widget', price: 9.99 }]

  return (
    <div>
      <List
        items={users}
        renderItem={(user) => <span>{user.name}</span>}
        keyExtractor={(user) => user.id}
      />
      <List
        items={products}
        renderItem={(product) => <span>{product.title} - ${product.price}</span>}
        keyExtractor={(product) => product.sku}
      />
    </div>
  )
}
```

### Generic Select Component

```tsx
interface SelectProps<T> {
  options: T[]
  value: T | null
  onChange: (value: T) => void
  getLabel: (option: T) => string
  getValue: (option: T) => string
}

function Select<T>({ options, value, onChange, getLabel, getValue }: SelectProps<T>) {
  return (
    <select
      value={value ? getValue(value) : ''}
      onChange={(e) => {
        const selected = options.find(opt => getValue(opt) === e.target.value)
        if (selected) onChange(selected)
      }}
    >
      <option value="">Select an option</option>
      {options.map(option => (
        <option key={getValue(option)} value={getValue(option)}>
          {getLabel(option)}
        </option>
      ))}
    </select>
  )
}
```

## Typing Context with createContext

```tsx
import { createContext, useContext, useState, ReactNode } from 'react'

// Define the shape of your context
interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

interface User {
  id: string
  name: string
  email: string
}

// Create context with a default value or undefined
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Custom hook for type-safe context access
function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Provider component
interface AuthProviderProps {
  children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
    const userData = await response.json()
    setUser(userData)
  }

  const logout = () => {
    setUser(null)
  }

  const value: AuthContextType = {
    user,
    login,
    logout,
    isAuthenticated: user !== null
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Usage in a component
function UserMenu() {
  const { user, logout, isAuthenticated } = useAuth()

  if (!isAuthenticated) return <LoginButton />

  return (
    <div>
      <span>Welcome, {user!.name}</span>
      <button onClick={logout}>Logout</button>
    </div>
  )
}
```

## Typing Custom Hooks

```tsx
import { useState, useEffect, useCallback } from 'react'

// Typing a custom hook with explicit return type
interface UseFetchResult<T> {
  data: T | null
  loading: boolean
  error: string | null
  refetch: () => void
}

function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
      const json = await response.json()
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [url])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refetch: fetchData }
}

// Usage
interface Post {
  id: number
  title: string
  body: string
}

function PostList() {
  const { data: posts, loading, error } = useFetch<Post[]>('/api/posts')

  if (loading) return <Spinner />
  if (error) return <Error message={error} />
  if (!posts) return null

  return (
    <ul>
      {posts.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

### Typing a useLocalStorage Hook

```tsx
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T | ((prev: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value
    setStoredValue(valueToStore)
    localStorage.setItem(key, JSON.stringify(valueToStore))
  }

  return [storedValue, setValue]
}

// Usage
function Settings() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light')
  const [fontSize, setFontSize] = useLocalStorage<number>('fontSize', 16)

  return (
    <div>
      <select value={theme} onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <input
        type="number"
        value={fontSize}
        onChange={(e) => setFontSize(Number(e.target.value))}
      />
    </div>
  )
}
```

## Utility Types

TypeScript provides utility types that are extremely useful in React:

```tsx
interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: 'admin' | 'user' | 'moderator'
}

// Partial<T> - makes all properties optional
// Great for update forms where not all fields are required
type UserUpdate = Partial<User>

function updateUser(id: string, updates: Partial<User>) {
  // Can pass any subset of User properties
}
updateUser('1', { name: 'New Name' })  // Valid!

// Pick<T, K> - select specific properties
// Useful for component props that need only some fields
type UserPreview = Pick<User, 'id' | 'name' | 'avatar'>

function UserCard({ id, name, avatar }: UserPreview) {
  return (
    <div>
      <img src={avatar} alt={name} />
      <span>{name}</span>
    </div>
  )
}

// Omit<T, K> - exclude specific properties
// Useful when you need everything except certain fields
type UserWithoutId = Omit<User, 'id'>

function CreateUserForm({ onSubmit }: { onSubmit: (user: UserWithoutId) => void }) {
  // Form does not need to provide an id
}

// Record<K, V> - create a type with specific keys and value types
type UserRoles = Record<string, 'admin' | 'user' | 'moderator'>

const roles: UserRoles = {
  alice: 'admin',
  bob: 'user',
  charlie: 'moderator'
}

// Required<T> - makes all properties required
type RequiredUser = Required<User>

// Readonly<T> - makes all properties read-only
type ImmutableUser = Readonly<User>
```

### Combining Utility Types

```tsx
// Creating a form props type from an entity
interface Product {
  id: string
  name: string
  price: number
  description: string
  category: string
  inStock: boolean
}

// Form for creating - omit id, all fields required
type CreateProductForm = Omit<Product, 'id'>

// Form for editing - omit id, all fields optional
type EditProductForm = Partial<Omit<Product, 'id'>>

// Display component - only needs some fields, all readonly
type ProductDisplay = Readonly<Pick<Product, 'name' | 'price' | 'description'>>

function ProductEditor({ product }: { product: Product }) {
  const [form, setForm] = useState<EditProductForm>({})

  const handleChange = (field: keyof EditProductForm, value: string | number | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <form>
      <input
        value={form.name ?? product.name}
        onChange={(e) => handleChange('name', e.target.value)}
      />
    </form>
  )
}
```

## Discriminated Unions for Props

Discriminated unions allow you to create components with mutually exclusive prop combinations:

```tsx
// A button that can be either a link or a button
type ButtonProps =
  | { variant: 'link'; href: string; onClick?: never }
  | { variant: 'button'; onClick: () => void; href?: never }

type CommonProps = {
  children: React.ReactNode
  className?: string
}

type ActionButtonProps = CommonProps & ButtonProps

function ActionButton({ children, className, ...props }: ActionButtonProps) {
  if (props.variant === 'link') {
    return (
      <a href={props.href} className={className}>
        {children}
      </a>
    )
  }

  return (
    <button onClick={props.onClick} className={className}>
      {children}
    </button>
  )
}

// Usage - TypeScript ensures correct props based on variant
<ActionButton variant="link" href="/about">About</ActionButton>
<ActionButton variant="button" onClick={() => alert('Hi')}>Click Me</ActionButton>

// Error! Cannot provide href with variant="button"
<ActionButton variant="button" href="/about" onClick={() => {}}>Invalid</ActionButton>
```

### Loading State Pattern

```tsx
type DataState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }

interface DataDisplayProps<T> {
  state: DataState<T>
  renderData: (data: T) => React.ReactNode
}

function DataDisplay<T>({ state, renderData }: DataDisplayProps<T>) {
  switch (state.status) {
    case 'loading':
      return <Spinner />
    case 'error':
      return <ErrorMessage message={state.error} />
    case 'success':
      return <>{renderData(state.data)}</>
  }
}
```

## Typing Children

React provides several ways to type the `children` prop:

```tsx
import { ReactNode, PropsWithChildren, ReactElement } from 'react'

// ReactNode - accepts anything renderable (most common)
interface PanelProps {
  title: string
  children: ReactNode
}

function Panel({ title, children }: PanelProps) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
    </div>
  )
}

// PropsWithChildren - shorthand for adding children to existing props
type CardProps = PropsWithChildren<{
  title: string
  footer?: ReactNode
}>

function Card({ title, children, footer }: CardProps) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div>{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  )
}

// ReactElement - only accepts JSX elements (not strings or numbers)
interface LayoutProps {
  header: ReactElement
  sidebar: ReactElement
  children: ReactNode
}

function Layout({ header, sidebar, children }: LayoutProps) {
  return (
    <div className="layout">
      <header>{header}</header>
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  )
}

// Render prop pattern with typed children
interface DataLoaderProps<T> {
  url: string
  children: (data: T, loading: boolean) => ReactNode
}

function DataLoader<T>({ url, children }: DataLoaderProps<T>) {
  const { data, loading } = useFetch<T>(url)
  return <>{children(data as T, loading)}</>
}
```

# Exercises

## Exercises: Level 1

1. Convert a simple JavaScript React component (with props for `name`, `age`, and an optional `email`) to TypeScript. Define the props using an interface.
2. Create a typed `useState` hook for a user object that can be `null` initially. Write a component that fetches and sets the user.
3. Type a form with `onChange` handlers for an input, textarea, and select element. Use the appropriate event types for each.
4. Create a `useRef` that references an `HTMLInputElement` and auto-focuses on mount.
5. Explain the difference between `interface` and `type` in TypeScript. When would you use each?

## Exercises: Level 2

1. Build a generic `<Table>` component that accepts an array of any type and a column configuration. Use generics to ensure type safety between the data and column definitions.
2. Create a fully typed React Context for a shopping cart (items, addItem, removeItem, total). Include the provider and a custom hook.
3. Write a custom `useForm<T>` hook that is fully typed: it takes an initial state of type `T`, returns typed values and a typed `handleChange` function.
4. Use discriminated unions to create a `<Notification>` component with variants: `success` (with optional `action` callback), `error` (with `retryable` boolean), and `warning` (with `dismissable` boolean).
5. Convert the following JavaScript hook to TypeScript with proper types for all parameters, return values, and internal state:
   ```js
   function useDebounce(value, delay) {
     const [debouncedValue, setDebouncedValue] = useState(value)
     useEffect(() => {
       const timer = setTimeout(() => setDebouncedValue(value), delay)
       return () => clearTimeout(timer)
     }, [value, delay])
     return debouncedValue
   }
   ```

## Exercises: Level 3

1. Build a type-safe form builder that uses generics and mapped types to automatically generate form fields from a TypeScript interface. The form should validate types at compile time.
2. Create a fully typed state machine hook (`useStateMachine`) that enforces valid state transitions at the type level using discriminated unions and conditional types.
3. Implement a type-safe API client using generics that maps endpoint paths to their request/response types. Use template literal types for path parameters.
4. Build a component library with a polymorphic `<Box>` component (using the `as` prop pattern) that correctly infers and validates props based on the element type passed.
5. Create a typed event bus system for React components that uses generics to ensure events are published and subscribed with the correct payload types.

[<< Day 37](../37_Day_React_Suspense/37_react_suspense.md) | [Day 39>>](../39_Day_Accessibility/39_accessibility.md)
