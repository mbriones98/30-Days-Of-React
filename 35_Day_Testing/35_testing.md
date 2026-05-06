<div align="center">
  <h1> 30 Days Of React: Testing Best Practices</h1>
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

[<< Day 34](../34_Day_Error_Boundaries/34_error_boundaries.md) | [Day 36>>](../36_Day_Advanced_Custom_Hooks/36_advanced_custom_hooks.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_35.jpg)

- [Testing Best Practices](#testing-best-practices)
  - [Testing Philosophy](#testing-philosophy)
    - [What to Test](#what-to-test)
    - [The Testing Trophy](#the-testing-trophy)
  - [Setting Up React Testing Library](#setting-up-react-testing-library)
  - [Rendering Components for Tests](#rendering-components-for-tests)
  - [Querying Elements](#querying-elements)
    - [getBy Queries](#getby-queries)
    - [queryBy Queries](#queryby-queries)
    - [findBy Queries](#findby-queries)
    - [Query Priority](#query-priority)
  - [Simulating User Events](#simulating-user-events)
  - [Testing Hooks with renderHook](#testing-hooks-with-renderhook)
  - [Testing Async Behavior](#testing-async-behavior)
  - [Mocking API Calls](#mocking-api-calls)
    - [Using jest.fn and Mock Functions](#using-jestfn-and-mock-functions)
    - [Using MSW (Mock Service Worker)](#using-msw-mock-service-worker)
  - [Integration Tests for Forms and User Flows](#integration-tests-for-forms-and-user-flows)
  - [Snapshot Testing Pros and Cons](#snapshot-testing-pros-and-cons)
  - [Test Organization Best Practices](#test-organization-best-practices)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Testing Best Practices

Testing is a critical part of professional React development. Good tests give you confidence that your application works correctly, catch bugs early, and make refactoring safe. In this lesson, we will explore how to write effective, maintainable tests for React components using modern tools and best practices.

## Testing Philosophy

### What to Test

The golden rule of testing: **test your application the way your users use it**. Users do not care about implementation details like state variables or method names. They care about what they see on the screen and how the app responds to their interactions.

Focus on testing:
- User-visible behavior (what renders on screen)
- User interactions (clicking, typing, submitting)
- Integration between components
- Edge cases and error states
- Accessibility (can screen readers access the content?)

Avoid testing:
- Implementation details (internal state, private methods)
- Third-party library internals
- Styling and CSS details (unless behavior depends on it)
- Things already tested by the framework itself

### The Testing Trophy

Kent C. Dodds introduced the "Testing Trophy" as an alternative to the traditional testing pyramid:

```
    End-to-End Tests      (few, slow, high confidence)
   Integration Tests      (many, moderate speed, high confidence)
  Unit Tests              (some, fast, moderate confidence)
 Static Analysis          (instant, catches typos and type errors)
```

The testing trophy emphasizes **integration tests** as the best return on investment. They test how components work together, which is closer to how users experience your app, while still being reasonably fast.

## Setting Up React Testing Library

React Testing Library (RTL) is the recommended testing utility for React. It encourages testing from the user's perspective.

### Installation

```bash
# If using Create React App, these are already included
npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

### Configuration

Create or update your test setup file:

```js
// src/setupTests.js
import '@testing-library/jest-dom'
```

This adds custom matchers like `toBeInTheDocument()`, `toHaveTextContent()`, and `toBeVisible()`.

## Rendering Components for Tests

The `render` function is the foundation of every React Testing Library test. It renders your component into a virtual DOM and returns query utilities.

```js
import { render, screen } from '@testing-library/react'
import Greeting from './Greeting'

test('renders a greeting message', () => {
  render(<Greeting name='Alice' />)

  // screen gives you access to queries bound to the rendered output
  expect(screen.getByText('Hello, Alice!')).toBeInTheDocument()
})
```

### Rendering with Context Providers

Many components depend on context (themes, auth, routing). Use a custom render function:

```js
import { render } from '@testing-library/react'
import { ThemeProvider } from './ThemeContext'
import { AuthProvider } from './AuthContext'
import { BrowserRouter } from 'react-router-dom'

function AllProviders({ children }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

function renderWithProviders(ui, options) {
  return render(ui, { wrapper: AllProviders, ...options })
}

export { renderWithProviders as render }
```

Usage in tests:

```js
import { render } from '../test-utils'
import Dashboard from './Dashboard'

test('renders dashboard for authenticated user', () => {
  render(<Dashboard />)
  expect(screen.getByText('Welcome back')).toBeInTheDocument()
})
```

## Querying Elements

React Testing Library provides three categories of queries, each with different behavior when elements are not found.

### getBy Queries

`getBy` queries return the matching element or **throw an error** if no match is found (or if multiple matches are found). Use them when you expect the element to be present.

```js
import { render, screen } from '@testing-library/react'

function UserCard({ name, email, role }) {
  return (
    <div className='user-card'>
      <h2>{name}</h2>
      <p>{email}</p>
      <span role='badge'>{role}</span>
      <img src='/avatar.png' alt={`${name} avatar`} />
    </div>
  )
}

test('displays user information', () => {
  render(<UserCard name='John' email='john@example.com' role='Admin' />)

  // getByText - find by text content
  expect(screen.getByText('John')).toBeInTheDocument()
  expect(screen.getByText('john@example.com')).toBeInTheDocument()

  // getByRole - find by ARIA role (preferred)
  expect(screen.getByRole('heading', { name: 'John' })).toBeInTheDocument()

  // getByAltText - find by alt attribute
  expect(screen.getByAltText('John avatar')).toBeInTheDocument()
})
```

### queryBy Queries

`queryBy` queries return the matching element or **null** if no match is found. Use them to assert that an element is NOT present.

```js
function Notification({ message, type }) {
  if (!message) return null
  return (
    <div className={`notification ${type}`} role='alert'>
      {message}
    </div>
  )
}

test('does not render when message is empty', () => {
  render(<Notification message='' type='info' />)

  // queryByRole returns null instead of throwing
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('renders when message is provided', () => {
  render(<Notification message='Success!' type='success' />)

  expect(screen.getByRole('alert')).toHaveTextContent('Success!')
})
```

### findBy Queries

`findBy` queries return a **Promise** that resolves when the element appears. Use them for elements that appear asynchronously (after data fetching, animations, etc.).

```js
function AsyncGreeting({ userId }) {
  const [name, setName] = useState('')

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => setName(data.name))
  }, [userId])

  if (!name) return <p>Loading...</p>
  return <h1>Hello, {name}!</h1>
}

test('displays user name after loading', async () => {
  render(<AsyncGreeting userId={1} />)

  // findByText waits for the element to appear (default timeout: 1000ms)
  const greeting = await screen.findByText(/Hello, .+!/)
  expect(greeting).toBeInTheDocument()
})
```

### Query Priority

React Testing Library recommends this priority for queries:

1. **getByRole** - accessible to everyone (screen readers, users)
2. **getByLabelText** - for form fields
3. **getByPlaceholderText** - when no label exists
4. **getByText** - for non-interactive elements
5. **getByDisplayValue** - for filled form inputs
6. **getByAltText** - for images
7. **getByTitle** - for title attributes
8. **getByTestId** - last resort (not visible to users)

```js
// Preferred: query by role
screen.getByRole('button', { name: 'Submit' })

// Good: query by label
screen.getByLabelText('Email address')

// Acceptable: query by text
screen.getByText('Welcome back')

// Last resort: query by test id
screen.getByTestId('custom-dropdown')
```

## Simulating User Events

The `@testing-library/user-event` library simulates real user interactions more accurately than `fireEvent`.

```bash
npm install --save-dev @testing-library/user-event
```

### Basic Interactions

```js
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
      <button onClick={() => setCount(c => c - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  )
}

test('increments and decrements counter', async () => {
  const user = userEvent.setup()
  render(<Counter />)

  expect(screen.getByText('Count: 0')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Increment' }))
  expect(screen.getByText('Count: 1')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Increment' }))
  expect(screen.getByText('Count: 2')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Decrement' }))
  expect(screen.getByText('Count: 1')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByText('Count: 0')).toBeInTheDocument()
})
```

### Typing in Inputs

```js
function LoginForm({ onSubmit }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ email, password })
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor='email'>Email</label>
      <input
        id='email'
        type='email'
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label htmlFor='password'>Password</label>
      <input
        id='password'
        type='password'
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type='submit'>Log In</button>
    </form>
  )
}

test('submits the form with user credentials', async () => {
  const user = userEvent.setup()
  const handleSubmit = jest.fn()

  render(<LoginForm onSubmit={handleSubmit} />)

  await user.type(screen.getByLabelText('Email'), 'test@example.com')
  await user.type(screen.getByLabelText('Password'), 'secret123')
  await user.click(screen.getByRole('button', { name: 'Log In' }))

  expect(handleSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    password: 'secret123'
  })
})
```

### Selecting Options and Checking Boxes

```js
test('interacts with select and checkbox', async () => {
  const user = userEvent.setup()

  render(
    <form>
      <label htmlFor='color'>Favorite Color</label>
      <select id='color'>
        <option value='red'>Red</option>
        <option value='blue'>Blue</option>
        <option value='green'>Green</option>
      </select>
      <label>
        <input type='checkbox' /> I agree to terms
      </label>
    </form>
  )

  await user.selectOptions(screen.getByLabelText('Favorite Color'), 'blue')
  expect(screen.getByLabelText('Favorite Color')).toHaveValue('blue')

  await user.click(screen.getByLabelText('I agree to terms'))
  expect(screen.getByLabelText('I agree to terms')).toBeChecked()
})
```

## Testing Hooks with renderHook

The `renderHook` utility from React Testing Library lets you test custom hooks in isolation.

```js
import { renderHook, act } from '@testing-library/react'
import useCounter from './useCounter'

// The hook being tested
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue)
  const increment = () => setCount(c => c + 1)
  const decrement = () => setCount(c => c - 1)
  const reset = () => setCount(initialValue)
  return { count, increment, decrement, reset }
}

test('useCounter initializes with the given value', () => {
  const { result } = renderHook(() => useCounter(10))
  expect(result.current.count).toBe(10)
})

test('useCounter increments and decrements', () => {
  const { result } = renderHook(() => useCounter(0))

  act(() => {
    result.current.increment()
  })
  expect(result.current.count).toBe(1)

  act(() => {
    result.current.decrement()
  })
  expect(result.current.count).toBe(0)
})

test('useCounter resets to initial value', () => {
  const { result } = renderHook(() => useCounter(5))

  act(() => {
    result.current.increment()
    result.current.increment()
  })
  expect(result.current.count).toBe(7)

  act(() => {
    result.current.reset()
  })
  expect(result.current.count).toBe(5)
})
```

### Testing Hooks with Dependencies

```js
import { renderHook } from '@testing-library/react'
import useFetch from './useFetch'

test('useFetch returns data on successful fetch', async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ name: 'React' })
    })
  )

  const { result, waitForNextUpdate } = renderHook(() =>
    useFetch('/api/framework')
  )

  expect(result.current.loading).toBe(true)

  await waitForNextUpdate()

  expect(result.current.loading).toBe(false)
  expect(result.current.data).toEqual({ name: 'React' })
  expect(result.current.error).toBeNull()

  global.fetch.mockRestore()
})
```

## Testing Async Behavior

Many components load data asynchronously. React Testing Library provides utilities to handle this.

### Using waitFor

```js
import { render, screen, waitFor } from '@testing-library/react'

function UserList() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Loading users...</p>

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  )
}

test('displays users after loading', async () => {
  // Mock fetch
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve([
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' }
      ])
    })
  )

  render(<UserList />)

  // Initially shows loading
  expect(screen.getByText('Loading users...')).toBeInTheDocument()

  // Wait for loading to finish
  await waitFor(() => {
    expect(screen.queryByText('Loading users...')).not.toBeInTheDocument()
  })

  // Verify users are displayed
  expect(screen.getByText('Alice')).toBeInTheDocument()
  expect(screen.getByText('Bob')).toBeInTheDocument()

  global.fetch.mockRestore()
})
```

### Using findBy (preferred for single elements)

```js
test('displays user name after fetch', async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve({ name: 'Charlie' })
    })
  )

  render(<UserProfile userId={1} />)

  // findBy automatically waits
  const nameElement = await screen.findByText('Charlie')
  expect(nameElement).toBeInTheDocument()

  global.fetch.mockRestore()
})
```

## Mocking API Calls

### Using jest.fn and Mock Functions

The simplest approach is mocking `fetch` or imported API functions:

```js
// api.js
export async function getUsers() {
  const response = await fetch('/api/users')
  return response.json()
}

// UserList.test.js
import { render, screen } from '@testing-library/react'
import UserList from './UserList'
import * as api from './api'

jest.mock('./api')

test('renders users from API', async () => {
  api.getUsers.mockResolvedValue([
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' }
  ])

  render(<UserList />)

  expect(await screen.findByText('Alice')).toBeInTheDocument()
  expect(screen.getByText('Bob')).toBeInTheDocument()
  expect(api.getUsers).toHaveBeenCalledTimes(1)
})

test('shows error message when API fails', async () => {
  api.getUsers.mockRejectedValue(new Error('Network error'))

  render(<UserList />)

  expect(await screen.findByText(/error/i)).toBeInTheDocument()
})
```

### Using MSW (Mock Service Worker)

MSW intercepts network requests at the service worker level, giving you a more realistic testing experience.

```bash
npm install --save-dev msw
```

Setup:

```js
// src/mocks/handlers.js
import { rest } from 'msw'

export const handlers = [
  rest.get('/api/users', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' }
      ])
    )
  }),

  rest.post('/api/login', async (req, res, ctx) => {
    const { email, password } = await req.json()

    if (email === 'test@example.com' && password === 'password') {
      return res(
        ctx.status(200),
        ctx.json({ token: 'fake-token', user: { email } })
      )
    }

    return res(
      ctx.status(401),
      ctx.json({ message: 'Invalid credentials' })
    )
  })
]

// src/mocks/server.js
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)

// src/setupTests.js
import { server } from './mocks/server'

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

Using MSW in tests:

```js
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { server } from '../mocks/server'
import UserList from './UserList'

test('displays users from the API', async () => {
  render(<UserList />)

  expect(await screen.findByText('Alice')).toBeInTheDocument()
  expect(screen.getByText('Bob')).toBeInTheDocument()
})

test('handles server error', async () => {
  // Override handler for this specific test
  server.use(
    rest.get('/api/users', (req, res, ctx) => {
      return res(ctx.status(500))
    })
  )

  render(<UserList />)

  expect(await screen.findByText(/error/i)).toBeInTheDocument()
})
```

## Integration Tests for Forms and User Flows

Integration tests verify that multiple components work together through a complete user flow.

```js
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

test('complete registration flow', async () => {
  const user = userEvent.setup()
  render(<App />)

  // Step 1: Navigate to registration
  await user.click(screen.getByRole('link', { name: 'Sign Up' }))

  // Step 2: Fill out the form
  await user.type(screen.getByLabelText('Full Name'), 'Jane Smith')
  await user.type(screen.getByLabelText('Email'), 'jane@example.com')
  await user.type(screen.getByLabelText('Password'), 'SecurePass123')
  await user.type(screen.getByLabelText('Confirm Password'), 'SecurePass123')

  // Step 3: Accept terms
  await user.click(screen.getByLabelText(/I agree to the terms/i))

  // Step 4: Submit
  await user.click(screen.getByRole('button', { name: 'Create Account' }))

  // Step 5: Verify success
  await waitFor(() => {
    expect(screen.getByText(/welcome, jane/i)).toBeInTheDocument()
  })
})

test('shows validation errors for invalid input', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(screen.getByRole('link', { name: 'Sign Up' }))

  // Submit without filling fields
  await user.click(screen.getByRole('button', { name: 'Create Account' }))

  // Verify validation messages
  expect(await screen.findByText('Name is required')).toBeInTheDocument()
  expect(screen.getByText('Email is required')).toBeInTheDocument()
  expect(screen.getByText('Password is required')).toBeInTheDocument()
})

test('shopping cart flow', async () => {
  const user = userEvent.setup()
  render(<App />)

  // Add items to cart
  const addButtons = screen.getAllByRole('button', { name: 'Add to Cart' })
  await user.click(addButtons[0])
  await user.click(addButtons[1])

  // Navigate to cart
  await user.click(screen.getByRole('link', { name: /cart \(2\)/i }))

  // Verify items in cart
  expect(screen.getByText('Item 1')).toBeInTheDocument()
  expect(screen.getByText('Item 2')).toBeInTheDocument()

  // Remove an item
  const removeButtons = screen.getAllByRole('button', { name: 'Remove' })
  await user.click(removeButtons[0])

  // Verify item removed
  expect(screen.queryByText('Item 1')).not.toBeInTheDocument()
  expect(screen.getByText('Item 2')).toBeInTheDocument()
})
```

## Snapshot Testing Pros and Cons

Snapshot testing captures the rendered output of a component and compares it against a stored reference.

```js
import { render } from '@testing-library/react'
import Button from './Button'

test('renders correctly', () => {
  const { container } = render(
    <Button variant='primary' size='large'>
      Click Me
    </Button>
  )
  expect(container).toMatchSnapshot()
})
```

### Pros

- **Quick to write**: One line captures the entire output
- **Catches unintended changes**: Any modification to output is flagged
- **Good for stable components**: Works well for components that rarely change

### Cons

- **Brittle**: Any change (even intentional ones) breaks the snapshot
- **Low signal-to-noise ratio**: Large snapshots make it hard to see what matters
- **Easy to blindly update**: Developers often run `--updateSnapshot` without reviewing
- **Does not test behavior**: Only checks what rendered, not how it responds to interaction
- **Merge conflicts**: Large snapshot files often conflict in team environments

### When to Use Snapshots

- Small, stable, presentational components
- Serialized data structures (not DOM trees)
- As a supplement to behavioral tests, not a replacement

### Better Alternative: Inline Snapshots

```js
test('renders the button text', () => {
  const { container } = render(<Button>Submit</Button>)
  expect(container.innerHTML).toMatchInlineSnapshot(
    `"<button class=\\"btn\\">Submit</button>"`
  )
})
```

## Test Organization Best Practices

### File Structure

```
src/
  components/
    Button/
      Button.jsx
      Button.test.jsx
      Button.module.css
    UserCard/
      UserCard.jsx
      UserCard.test.jsx
  hooks/
    useAuth.js
    useAuth.test.js
  utils/
    formatDate.js
    formatDate.test.js
  __tests__/
    integration/
      auth-flow.test.jsx
      checkout-flow.test.jsx
```

### Test Structure (Arrange, Act, Assert)

```js
test('adds item to cart when Add button is clicked', async () => {
  // Arrange
  const user = userEvent.setup()
  const onAdd = jest.fn()
  render(<ProductCard product={mockProduct} onAdd={onAdd} />)

  // Act
  await user.click(screen.getByRole('button', { name: 'Add to Cart' }))

  // Assert
  expect(onAdd).toHaveBeenCalledWith(mockProduct.id)
})
```

### Describe Blocks for Grouping

```js
describe('LoginForm', () => {
  describe('validation', () => {
    test('shows error when email is empty', async () => { /* ... */ })
    test('shows error when email is invalid', async () => { /* ... */ })
    test('shows error when password is too short', async () => { /* ... */ })
  })

  describe('submission', () => {
    test('calls onSubmit with credentials', async () => { /* ... */ })
    test('shows loading state during submission', async () => { /* ... */ })
    test('shows error on failed login', async () => { /* ... */ })
  })

  describe('accessibility', () => {
    test('all inputs have associated labels', () => { /* ... */ })
    test('error messages are linked to inputs', () => { /* ... */ })
  })
})
```

### General Guidelines

1. **One assertion per concept** (not necessarily one per test)
2. **Use descriptive test names** that explain the expected behavior
3. **Avoid test interdependence** - each test should work in isolation
4. **Use setup/teardown wisely** - shared setup in `beforeEach`, cleanup in `afterEach`
5. **Keep tests focused** - test one behavior at a time
6. **Prefer user-centric assertions** - `toBeInTheDocument()` over `toHaveLength(1)`
7. **Do not test implementation details** - test what the user sees and does

# Exercises

## Exercises: Level 1

1. Set up a React project with React Testing Library, `@testing-library/jest-dom`, and `@testing-library/user-event`.
2. Write a test for a `Greeting` component that displays "Hello, [name]!" when a name prop is passed.
3. Write a test that verifies a button click increments a displayed counter.
4. Explain the difference between `getByText`, `queryByText`, and `findByText`. When would you use each?
5. Write a test that verifies an element is NOT present in the document using `queryBy`.

## Exercises: Level 2

1. Write tests for a `LoginForm` component that: renders email and password inputs, validates required fields on submit, and calls an `onSubmit` handler with the form data.
2. Test a component that fetches data asynchronously. Mock the API call and verify that loading state, success state, and error state all render correctly.
3. Use `renderHook` to test a custom `useToggle` hook that returns a boolean value and a toggle function.
4. Set up MSW with at least two handlers and write tests that use them to mock API responses.
5. Write an integration test for a multi-step form wizard that navigates between steps and submits data at the end.

## Exercises: Level 3

1. Build a complete test suite for a TodoList application including: adding todos, marking them complete, deleting them, filtering by status, and persisting to localStorage. Use both unit and integration tests.
2. Create a custom render function that wraps components with all necessary providers (Router, Theme, Auth) and write tests using it for a protected route component.
3. Write tests for a real-time search component with debounce. Test that the API is called only after the user stops typing, verify loading and result states, and handle error scenarios.
4. Implement a test that verifies keyboard navigation (Tab order, Enter to submit, Escape to close) for a modal dialog component.

[<< Day 34](../34_Day_Error_Boundaries/34_error_boundaries.md) | [Day 36>>](../36_Day_Advanced_Custom_Hooks/36_advanced_custom_hooks.md)
