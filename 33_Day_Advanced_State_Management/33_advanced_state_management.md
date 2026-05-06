<div align="center">
  <h1> 30 Days Of React: Advanced State Management</h1>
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

[<< Day 32](../32_Day_Performance_Optimization/32_performance_optimization.md) | [Day 34>>](../34_Day_Error_Boundaries/34_error_boundaries.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_33.jpg)

- [Advanced State Management](#advanced-state-management)
  - [useReducer for Complex State Logic](#usereducer-for-complex-state-logic)
  - [Reducer Composition Patterns](#reducer-composition-patterns)
  - [State Machines with useReducer](#state-machines-with-usereducer)
  - [Comparing useState vs useReducer](#comparing-usestate-vs-usereducer)
  - [Immer for Immutable Updates](#immer-for-immutable-updates)
  - [Global State with useReducer and Context](#global-state-with-usereducer-and-context)
  - [Practical Example: Shopping Cart](#practical-example-shopping-cart)
  - [Practical Example: Multi-Step Form](#practical-example-multi-step-form)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Advanced State Management

As React applications grow in complexity, managing state becomes one of the biggest challenges. While `useState` works great for simple state, complex state logic with multiple sub-values or state transitions that depend on previous state benefit from more structured approaches. In this lesson, we will explore `useReducer`, state machines, immutable update patterns, and how to build global state without external libraries.

## useReducer for Complex State Logic

`useReducer` is an alternative to `useState` that is preferable when you have complex state logic involving multiple sub-values, or when the next state depends on the previous one. It follows the same pattern as Redux reducers.

### Basic Syntax

```js
const [state, dispatch] = useReducer(reducer, initialState)
```

- `reducer`: A function that takes the current state and an action, and returns the new state
- `initialState`: The initial state value
- `state`: The current state
- `dispatch`: A function to send actions to the reducer

### Counter Example with useReducer

```js
import React, { useReducer } from 'react'

const initialState = { count: 0 }

function counterReducer(state, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { count: state.count + 1 }
    case 'DECREMENT':
      return { count: state.count - 1 }
    case 'RESET':
      return initialState
    case 'SET':
      return { count: action.payload }
    default:
      throw new Error(`Unknown action type: ${action.type}`)
  }
}

function Counter() {
  const [state, dispatch] = useReducer(counterReducer, initialState)

  return (
    <div>
      <h2>Count: {state.count}</h2>
      <button onClick={() => dispatch({ type: 'INCREMENT' })}>+</button>
      <button onClick={() => dispatch({ type: 'DECREMENT' })}>-</button>
      <button onClick={() => dispatch({ type: 'RESET' })}>Reset</button>
      <button onClick={() => dispatch({ type: 'SET', payload: 100 })}>
        Set to 100
      </button>
    </div>
  )
}
```

### Todo List with useReducer

```js
import React, { useReducer, useState } from 'react'

const initialState = {
  todos: [],
  filter: 'all', // 'all', 'active', 'completed'
}

function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [
          ...state.todos,
          { id: Date.now(), text: action.payload, completed: false },
        ],
      }
    case 'TOGGLE_TODO':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo
        ),
      }
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload),
      }
    case 'SET_FILTER':
      return { ...state, filter: action.payload }
    case 'CLEAR_COMPLETED':
      return {
        ...state,
        todos: state.todos.filter((todo) => !todo.completed),
      }
    default:
      return state
  }
}

function TodoApp() {
  const [state, dispatch] = useReducer(todoReducer, initialState)
  const [input, setInput] = useState('')

  const filteredTodos = state.todos.filter((todo) => {
    if (state.filter === 'active') return !todo.completed
    if (state.filter === 'completed') return todo.completed
    return true
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      dispatch({ type: 'ADD_TODO', payload: input.trim() })
      setInput('')
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button type='submit'>Add</button>
      </form>
      <div>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'all' })}>
          All
        </button>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'active' })}>
          Active
        </button>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'completed' })}>
          Completed
        </button>
      </div>
      <ul>
        {filteredTodos.map((todo) => (
          <li key={todo.id}>
            <input
              type='checkbox'
              checked={todo.completed}
              onChange={() => dispatch({ type: 'TOGGLE_TODO', payload: todo.id })}
            />
            <span>{todo.text}</span>
            <button onClick={() => dispatch({ type: 'DELETE_TODO', payload: todo.id })}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <button onClick={() => dispatch({ type: 'CLEAR_COMPLETED' })}>
        Clear Completed
      </button>
    </div>
  )
}
```

## Reducer Composition Patterns

As your state grows, a single reducer can become very large. You can split it into smaller reducers that each manage a slice of the state.

### Splitting Reducers by Domain

```js
// Separate reducers for different concerns
function todosReducer(state, action) {
  switch (action.type) {
    case 'ADD_TODO':
      return [...state, { id: Date.now(), text: action.payload, completed: false }]
    case 'TOGGLE_TODO':
      return state.map((todo) =>
        todo.id === action.payload
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    case 'DELETE_TODO':
      return state.filter((todo) => todo.id !== action.payload)
    default:
      return state
  }
}

function filterReducer(state, action) {
  switch (action.type) {
    case 'SET_FILTER':
      return action.payload
    default:
      return state
  }
}

// Combine reducers into one
function combinedReducer(state, action) {
  return {
    todos: todosReducer(state.todos, action),
    filter: filterReducer(state.filter, action),
  }
}

function App() {
  const [state, dispatch] = useReducer(combinedReducer, {
    todos: [],
    filter: 'all',
  })

  // Both dispatches go to the same dispatch function
  // Each sub-reducer handles what it cares about
}
```

### Generic combineReducers Utility

```js
function combineReducers(reducers) {
  return function (state, action) {
    const newState = {}
    for (const key in reducers) {
      newState[key] = reducers[key](state[key], action)
    }
    return newState
  }
}

// Usage
const rootReducer = combineReducers({
  todos: todosReducer,
  filter: filterReducer,
  user: userReducer,
  notifications: notificationsReducer,
})

function App() {
  const [state, dispatch] = useReducer(rootReducer, {
    todos: [],
    filter: 'all',
    user: null,
    notifications: [],
  })
}
```

## State Machines with useReducer

State machines are a powerful way to model complex UI states. They make impossible states impossible by explicitly defining which transitions are allowed from each state.

### Login Form State Machine

```js
import React, { useReducer } from 'react'

// Possible states: idle, submitting, success, error
const initialState = {
  status: 'idle', // 'idle' | 'submitting' | 'success' | 'error'
  error: null,
  user: null,
}

function loginReducer(state, action) {
  // State machine: transitions depend on current state
  switch (state.status) {
    case 'idle':
      switch (action.type) {
        case 'SUBMIT':
          return { ...state, status: 'submitting', error: null }
        default:
          return state
      }
    case 'submitting':
      switch (action.type) {
        case 'SUCCESS':
          return { status: 'success', error: null, user: action.payload }
        case 'ERROR':
          return { ...state, status: 'error', error: action.payload }
        default:
          return state
      }
    case 'error':
      switch (action.type) {
        case 'SUBMIT':
          return { ...state, status: 'submitting', error: null }
        case 'RESET':
          return initialState
        default:
          return state
      }
    case 'success':
      switch (action.type) {
        case 'LOGOUT':
          return initialState
        default:
          return state
      }
    default:
      return state
  }
}

function LoginForm() {
  const [state, dispatch] = useReducer(loginReducer, initialState)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch({ type: 'SUBMIT' })

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) throw new Error('Invalid credentials')

      const user = await response.json()
      dispatch({ type: 'SUCCESS', payload: user })
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message })
    }
  }

  if (state.status === 'success') {
    return (
      <div>
        <h2>Welcome, {state.user.name}!</h2>
        <button onClick={() => dispatch({ type: 'LOGOUT' })}>Logout</button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type='email'
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={state.status === 'submitting'}
      />
      <input
        type='password'
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={state.status === 'submitting'}
      />
      {state.error && <p className='error'>{state.error}</p>}
      <button type='submit' disabled={state.status === 'submitting'}>
        {state.status === 'submitting' ? 'Logging in...' : 'Login'}
      </button>
    </form>
  )
}
```

The key advantage of the state machine approach is that you cannot accidentally dispatch SUCCESS when you are in the idle state, or SUBMIT when already submitting. Each state only responds to specific actions.

## Comparing useState vs useReducer

| Criteria | useState | useReducer |
| --- | --- | --- |
| Simple values (string, number, boolean) | Preferred | Overkill |
| Related state that updates together | Multiple useState calls get messy | Single dispatch updates all |
| Next state depends on previous | Possible with callback form | Natural pattern |
| Complex update logic | Inline logic clutters component | Logic lives in reducer |
| Testability | Test entire component | Test reducer in isolation |
| Shared across components | Pass setState down | Pass dispatch down |

### When to Choose useReducer

- State has more than 2-3 related values
- State transitions follow specific rules
- You find yourself writing complex setState callbacks
- Multiple event handlers update different parts of the same state
- You want to test state logic separately from the UI

## Immer for Immutable Updates

Writing immutable updates for deeply nested state can be verbose and error-prone. Immer lets you write "mutating" code that produces immutable updates behind the scenes.

### Without Immer (Verbose)

```js
function reducer(state, action) {
  switch (action.type) {
    case 'UPDATE_NESTED_FIELD':
      return {
        ...state,
        user: {
          ...state.user,
          address: {
            ...state.user.address,
            city: action.payload,
          },
        },
      }
    case 'ADD_ITEM_TO_NESTED_ARRAY':
      return {
        ...state,
        departments: state.departments.map((dept) =>
          dept.id === action.deptId
            ? { ...dept, employees: [...dept.employees, action.payload] }
            : dept
        ),
      }
    default:
      return state
  }
}
```

### With Immer (Clean)

```js
import { produce } from 'immer'

function reducer(state, action) {
  return produce(state, (draft) => {
    switch (action.type) {
      case 'UPDATE_NESTED_FIELD':
        draft.user.address.city = action.payload
        break
      case 'ADD_ITEM_TO_NESTED_ARRAY':
        const dept = draft.departments.find((d) => d.id === action.deptId)
        dept.employees.push(action.payload)
        break
    }
  })
}
```

### Using useImmerReducer

```js
import { useImmerReducer } from 'use-immer'

function reducer(draft, action) {
  switch (action.type) {
    case 'ADD_TODO':
      draft.todos.push({ id: Date.now(), text: action.payload, done: false })
      break
    case 'TOGGLE_TODO':
      const todo = draft.todos.find((t) => t.id === action.payload)
      todo.done = !todo.done
      break
    case 'DELETE_TODO':
      const index = draft.todos.findIndex((t) => t.id === action.payload)
      draft.todos.splice(index, 1)
      break
  }
}

function TodoApp() {
  const [state, dispatch] = useImmerReducer(reducer, { todos: [] })
  // Use exactly like useReducer
}
```

## Global State with useReducer and Context

You can build a Redux-like global state management solution using only `useReducer` and `Context`. This eliminates the need for external libraries for many applications.

### Building a Store Provider

```js
import React, { createContext, useContext, useReducer } from 'react'

// Define actions
const ACTIONS = {
  SET_USER: 'SET_USER',
  LOGOUT: 'LOGOUT',
  SET_THEME: 'SET_THEME',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
}

// Initial state
const initialState = {
  user: null,
  theme: 'light',
  notifications: [],
}

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_USER:
      return { ...state, user: action.payload }
    case ACTIONS.LOGOUT:
      return { ...state, user: null }
    case ACTIONS.SET_THEME:
      return { ...state, theme: action.payload }
    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [
          ...state.notifications,
          { id: Date.now(), ...action.payload },
        ],
      }
    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(
          (n) => n.id !== action.payload
        ),
      }
    default:
      return state
  }
}

// Create contexts (separate for state and dispatch to avoid unnecessary renders)
const StateContext = createContext()
const DispatchContext = createContext()

// Provider component
function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  )
}

// Custom hooks for consuming state and dispatch
function useAppState() {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useAppState must be used within AppProvider')
  }
  return context
}

function useAppDispatch() {
  const context = useContext(DispatchContext)
  if (context === undefined) {
    throw new Error('useAppDispatch must be used within AppProvider')
  }
  return context
}

// Action creators (optional but clean)
function useActions() {
  const dispatch = useAppDispatch()
  return {
    login: (user) => dispatch({ type: ACTIONS.SET_USER, payload: user }),
    logout: () => dispatch({ type: ACTIONS.LOGOUT }),
    setTheme: (theme) => dispatch({ type: ACTIONS.SET_THEME, payload: theme }),
    notify: (message, type = 'info') =>
      dispatch({ type: ACTIONS.ADD_NOTIFICATION, payload: { message, type } }),
    dismissNotification: (id) =>
      dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: id }),
  }
}

// Usage in components
function Navbar() {
  const { user, theme } = useAppState()
  const { logout, setTheme } = useActions()

  return (
    <nav>
      {user && <span>Hello, {user.name}</span>}
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
      {user && <button onClick={logout}>Logout</button>}
    </nav>
  )
}

// App setup
function App() {
  return (
    <AppProvider>
      <Navbar />
      <MainContent />
    </AppProvider>
  )
}
```

## Practical Example: Shopping Cart

Here is a complete shopping cart implementation using `useReducer` and Context:

```js
import React, { createContext, useContext, useReducer } from 'react'

// Cart reducer
const cartInitialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) => item.id === action.payload.id
      )

      let newItems
      if (existingIndex >= 0) {
        newItems = state.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        newItems = [...state.items, { ...action.payload, quantity: 1 }]
      }

      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
      }
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter((item) => item.id !== action.payload)
      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
      }
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map((item) =>
        item.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter((item) => item.quantity > 0)

      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
      }
    }

    case 'CLEAR_CART':
      return cartInitialState

    default:
      return state
  }
}

// Context and Provider
const CartContext = createContext()

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, cartInitialState)

  const addItem = (product) => dispatch({ type: 'ADD_ITEM', payload: product })
  const removeItem = (id) => dispatch({ type: 'REMOVE_ITEM', payload: id })
  const updateQuantity = (id, quantity) =>
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } })
  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  return (
    <CartContext.Provider
      value={{ ...state, addItem, removeItem, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

// Product component
function ProductCard({ product }) {
  const { addItem } = useCart()
  return (
    <div className='product-card'>
      <h3>{product.name}</h3>
      <p>${product.price.toFixed(2)}</p>
      <button onClick={() => addItem(product)}>Add to Cart</button>
    </div>
  )
}

// Cart component
function Cart() {
  const { items, totalItems, totalPrice, removeItem, updateQuantity, clearCart } =
    useCart()

  if (items.length === 0) return <p>Your cart is empty</p>

  return (
    <div className='cart'>
      <h2>Cart ({totalItems} items)</h2>
      {items.map((item) => (
        <div key={item.id} className='cart-item'>
          <span>{item.name}</span>
          <input
            type='number'
            value={item.quantity}
            min='0'
            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
          />
          <span>${(item.price * item.quantity).toFixed(2)}</span>
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <div className='cart-total'>
        <strong>Total: ${totalPrice.toFixed(2)}</strong>
      </div>
      <button onClick={clearCart}>Clear Cart</button>
    </div>
  )
}

// App
function App() {
  const products = [
    { id: 1, name: 'React Book', price: 29.99 },
    { id: 2, name: 'JavaScript Course', price: 49.99 },
    { id: 3, name: 'TypeScript Guide', price: 34.99 },
  ]

  return (
    <CartProvider>
      <div className='shop'>
        <h1>React Shop</h1>
        <div className='products'>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <Cart />
      </div>
    </CartProvider>
  )
}
```

## Practical Example: Multi-Step Form

A multi-step form is a great use case for `useReducer` because it involves complex state transitions between steps, validation states, and data that accumulates over time.

```js
import React, { useReducer, useState } from 'react'

const initialFormState = {
  currentStep: 1,
  totalSteps: 3,
  data: {
    // Step 1: Personal Info
    firstName: '',
    lastName: '',
    email: '',
    // Step 2: Address
    street: '',
    city: '',
    zipCode: '',
    country: '',
    // Step 3: Preferences
    newsletter: false,
    notifications: true,
    theme: 'light',
  },
  errors: {},
  isSubmitting: false,
  isComplete: false,
}

function formReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return {
        ...state,
        data: { ...state.data, [action.field]: action.value },
        errors: { ...state.errors, [action.field]: null },
      }

    case 'NEXT_STEP':
      return {
        ...state,
        currentStep: Math.min(state.currentStep + 1, state.totalSteps),
      }

    case 'PREV_STEP':
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 1),
      }

    case 'GO_TO_STEP':
      return {
        ...state,
        currentStep: action.payload,
      }

    case 'SET_ERRORS':
      return { ...state, errors: action.payload }

    case 'SUBMIT_START':
      return { ...state, isSubmitting: true }

    case 'SUBMIT_SUCCESS':
      return { ...state, isSubmitting: false, isComplete: true }

    case 'SUBMIT_ERROR':
      return {
        ...state,
        isSubmitting: false,
        errors: { submit: action.payload },
      }

    case 'RESET':
      return initialFormState

    default:
      return state
  }
}

// Validation functions per step
function validateStep(step, data) {
  const errors = {}
  switch (step) {
    case 1:
      if (!data.firstName.trim()) errors.firstName = 'First name is required'
      if (!data.lastName.trim()) errors.lastName = 'Last name is required'
      if (!data.email.trim()) errors.email = 'Email is required'
      else if (!/\S+@\S+\.\S+/.test(data.email))
        errors.email = 'Invalid email format'
      break
    case 2:
      if (!data.street.trim()) errors.street = 'Street is required'
      if (!data.city.trim()) errors.city = 'City is required'
      if (!data.zipCode.trim()) errors.zipCode = 'Zip code is required'
      if (!data.country.trim()) errors.country = 'Country is required'
      break
    case 3:
      // No validation needed for preferences
      break
  }
  return errors
}

function MultiStepForm() {
  const [state, dispatch] = useReducer(formReducer, initialFormState)

  const updateField = (field, value) => {
    dispatch({ type: 'UPDATE_FIELD', field, value })
  }

  const handleNext = () => {
    const errors = validateStep(state.currentStep, state.data)
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_ERRORS', payload: errors })
      return
    }
    dispatch({ type: 'NEXT_STEP' })
  }

  const handleSubmit = async () => {
    dispatch({ type: 'SUBMIT_START' })
    try {
      await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.data),
      })
      dispatch({ type: 'SUBMIT_SUCCESS' })
    } catch (err) {
      dispatch({ type: 'SUBMIT_ERROR', payload: err.message })
    }
  }

  if (state.isComplete) {
    return (
      <div>
        <h2>Registration Complete!</h2>
        <p>Thank you, {state.data.firstName}!</p>
        <button onClick={() => dispatch({ type: 'RESET' })}>
          Start Over
        </button>
      </div>
    )
  }

  return (
    <div className='multi-step-form'>
      {/* Progress indicator */}
      <div className='progress'>
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={`step ${step === state.currentStep ? 'active' : ''} ${
              step < state.currentStep ? 'completed' : ''
            }`}
          >
            {step}
          </div>
        ))}
      </div>

      {/* Step 1: Personal Info */}
      {state.currentStep === 1 && (
        <div>
          <h2>Personal Information</h2>
          <input
            placeholder='First Name'
            value={state.data.firstName}
            onChange={(e) => updateField('firstName', e.target.value)}
          />
          {state.errors.firstName && <span className='error'>{state.errors.firstName}</span>}

          <input
            placeholder='Last Name'
            value={state.data.lastName}
            onChange={(e) => updateField('lastName', e.target.value)}
          />
          {state.errors.lastName && <span className='error'>{state.errors.lastName}</span>}

          <input
            placeholder='Email'
            value={state.data.email}
            onChange={(e) => updateField('email', e.target.value)}
          />
          {state.errors.email && <span className='error'>{state.errors.email}</span>}
        </div>
      )}

      {/* Step 2: Address */}
      {state.currentStep === 2 && (
        <div>
          <h2>Address</h2>
          <input
            placeholder='Street'
            value={state.data.street}
            onChange={(e) => updateField('street', e.target.value)}
          />
          {state.errors.street && <span className='error'>{state.errors.street}</span>}

          <input
            placeholder='City'
            value={state.data.city}
            onChange={(e) => updateField('city', e.target.value)}
          />
          {state.errors.city && <span className='error'>{state.errors.city}</span>}

          <input
            placeholder='Zip Code'
            value={state.data.zipCode}
            onChange={(e) => updateField('zipCode', e.target.value)}
          />
          <input
            placeholder='Country'
            value={state.data.country}
            onChange={(e) => updateField('country', e.target.value)}
          />
        </div>
      )}

      {/* Step 3: Preferences */}
      {state.currentStep === 3 && (
        <div>
          <h2>Preferences</h2>
          <label>
            <input
              type='checkbox'
              checked={state.data.newsletter}
              onChange={(e) => updateField('newsletter', e.target.checked)}
            />
            Subscribe to newsletter
          </label>
          <label>
            <input
              type='checkbox'
              checked={state.data.notifications}
              onChange={(e) => updateField('notifications', e.target.checked)}
            />
            Enable notifications
          </label>
          <select
            value={state.data.theme}
            onChange={(e) => updateField('theme', e.target.value)}
          >
            <option value='light'>Light Theme</option>
            <option value='dark'>Dark Theme</option>
          </select>
        </div>
      )}

      {/* Navigation buttons */}
      <div className='form-navigation'>
        {state.currentStep > 1 && (
          <button onClick={() => dispatch({ type: 'PREV_STEP' })}>
            Previous
          </button>
        )}
        {state.currentStep < state.totalSteps ? (
          <button onClick={handleNext}>Next</button>
        ) : (
          <button onClick={handleSubmit} disabled={state.isSubmitting}>
            {state.isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        )}
      </div>
    </div>
  )
}
```

## Exercises

### Exercises: Level 1

1. Create a counter using `useReducer` that supports increment, decrement, reset, and multiply by 2 actions.
2. Implement a simple toggle component using `useReducer` instead of `useState`. The state should track whether the toggle is on or off.
3. Explain in your own words when you would choose `useReducer` over `useState` and give two specific examples.

### Exercises: Level 2

1. Build a todo list using `useReducer` that supports adding, toggling, deleting, editing todo text, and filtering (all/active/completed). Include a count of remaining active todos.
2. Create a form with `useReducer` that manages field values, validation errors, touched state, and submission status in a single state object. The form should have at least 5 fields with different validation rules.
3. Implement the `combineReducers` utility function shown in this lesson and use it to split a complex application state (user, products, cart, notifications) into separate reducers.

### Exercises: Level 3

1. Build a complete shopping cart application using `useReducer` + Context that includes: product listing, add/remove from cart, quantity adjustment, discount code application, shipping calculation, and order summary. The cart state should persist to localStorage.
2. Create a multi-step wizard form (at least 4 steps) using `useReducer` with a state machine approach. Each step should have validation, and the user should be able to navigate back and forth without losing data. Include a review step that shows all entered data before submission.
3. Build a Kanban board (like Trello) using `useReducer` + Context. Support creating boards, lists, and cards. Implement drag-and-drop card reordering between lists. Use Immer for the immutable state updates to keep the reducer clean.

🎉 CONGRATULATIONS ! 🎉

[<< Day 32](../32_Day_Performance_Optimization/32_performance_optimization.md) | [Day 34>>](../34_Day_Error_Boundaries/34_error_boundaries.md)
