<div align="center">
  <h1> 30 Days Of React: Accessibility (a11y) Best Practices</h1>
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

[<< Day 38](../38_Day_TypeScript_With_React/38_typescript_with_react.md) | [Day 40>>](../40_Day_Production_Ready_React/40_production_ready_react.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_39.jpg)

- [Accessibility (a11y) Best Practices](#accessibility-a11y-best-practices)
  - [Why Accessibility Matters](#why-accessibility-matters)
  - [ARIA Roles and Attributes in React](#aria-roles-and-attributes-in-react)
  - [Semantic HTML in JSX](#semantic-html-in-jsx)
  - [Keyboard Navigation and Tab Order](#keyboard-navigation-and-tab-order)
  - [Focus Management with Refs](#focus-management-with-refs)
  - [Accessible Forms](#accessible-forms)
  - [Color Contrast and Visual Design](#color-contrast-and-visual-design)
  - [Screen Reader Testing Basics](#screen-reader-testing-basics)
  - [Building Accessible Modals and Dialogs](#building-accessible-modals-and-dialogs)
  - [Accessible Routing](#accessible-routing)
  - [eslint-plugin-jsx-a11y](#eslint-plugin-jsx-a11y)
  - [Automated Testing with axe-core and jest-axe](#automated-testing-with-axe-core-and-jest-axe)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Accessibility (a11y) Best Practices

Accessibility means making your web applications usable by everyone, including people with disabilities who use assistive technologies like screen readers, keyboard navigation, and voice control. Building accessible React applications is not just good practice - it is a legal requirement in many jurisdictions and benefits all users.

## Why Accessibility Matters

### Legal Obligations

Many countries have laws requiring digital accessibility:
- **ADA (Americans with Disabilities Act)** in the United States
- **EAA (European Accessibility Act)** in the European Union
- **AODA** in Ontario, Canada

Non-compliance can result in lawsuits and significant fines.

### Ethical Responsibility

Approximately 15% of the world's population lives with some form of disability. Building inaccessible applications excludes these users from participating in the digital world.

### Business Benefits

- **Larger audience**: Accessible sites reach more users
- **Better SEO**: Semantic HTML and ARIA improve search engine understanding
- **Improved UX for everyone**: Accessibility improvements (like good contrast and keyboard navigation) benefit all users
- **Legal protection**: Proactive accessibility reduces legal risk

## ARIA Roles and Attributes in React

ARIA (Accessible Rich Internet Applications) provides attributes that convey meaning to assistive technologies when native HTML semantics are insufficient.

```js
// aria-label: provides an accessible name
function SearchButton() {
  return (
    <button aria-label="Search the site">
      <SearchIcon />
    </button>
  )
}

// aria-describedby: links an element to its description
function PasswordInput() {
  return (
    <div>
      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        aria-describedby="password-help"
      />
      <p id="password-help">
        Must be at least 8 characters with one uppercase letter.
      </p>
    </div>
  )
}

// role: defines the purpose of an element
function Navigation() {
  return (
    <div role="navigation" aria-label="Main navigation">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
    </div>
  )
}

// aria-live: announces dynamic content changes
function StatusMessage({ message }) {
  return (
    <div aria-live="polite" aria-atomic="true">
      {message}
    </div>
  )
}

// aria-expanded: indicates expandable content state
function Accordion({ title, children }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <button
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {title}
      </button>
      {isOpen && <div role="region">{children}</div>}
    </div>
  )
}
```

### Important ARIA Rules

1. **Do not use ARIA if native HTML works**: A `<button>` is better than `<div role="button">`
2. **Do not change native semantics**: Do not add `role="heading"` to a `<button>`
3. **All interactive ARIA elements must be keyboard accessible**
4. **Do not use `role="presentation"` or `aria-hidden="true"` on visible focusable elements**

## Semantic HTML in JSX

Using the correct HTML elements is the foundation of accessibility. Semantic elements communicate meaning and behavior to assistive technologies automatically.

```js
// BAD: divs and spans with no semantic meaning
function BadNavigation() {
  return (
    <div className="nav">
      <div className="nav-item" onClick={handleClick}>Home</div>
      <div className="nav-item" onClick={handleClick}>About</div>
    </div>
  )
}

// GOOD: semantic HTML elements
function GoodNavigation() {
  return (
    <nav aria-label="Main">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/about">About</a></li>
      </ul>
    </nav>
  )
}

// BAD: div used as a button
function BadButton() {
  return (
    <div className="button" onClick={handleSubmit}>
      Submit
    </div>
  )
}

// GOOD: actual button element
function GoodButton() {
  return (
    <button type="submit" onClick={handleSubmit}>
      Submit
    </button>
  )
}

// Use proper heading hierarchy
function PageContent() {
  return (
    <main>
      <h1>Page Title</h1>
      <section>
        <h2>Section Title</h2>
        <p>Content paragraph.</p>
        <h3>Subsection Title</h3>
        <p>More content.</p>
      </section>
      <aside aria-label="Related articles">
        <h2>Related</h2>
        <ul>
          <li><a href="/article-1">Article 1</a></li>
        </ul>
      </aside>
    </main>
  )
}
```

## Keyboard Navigation and Tab Order

All interactive elements must be reachable and operable via keyboard.

```js
// Natural tab order follows DOM order
function Toolbar() {
  return (
    <div role="toolbar" aria-label="Text formatting">
      <button>Bold</button>       {/* Tab stop 1 */}
      <button>Italic</button>     {/* Tab stop 2 */}
      <button>Underline</button>  {/* Tab stop 3 */}
    </div>
  )
}

// tabIndex controls tab order
// tabIndex="0" - includes element in natural tab order
// tabIndex="-1" - focusable programmatically but not via tab
// Avoid positive tabIndex values

function CustomWidget() {
  return (
    <div>
      {/* This div is not normally focusable, tabIndex makes it so */}
      <div tabIndex={0} role="button" onKeyDown={handleKeyDown} onClick={handleClick}>
        Custom Interactive Element
      </div>

      {/* This can be focused via JavaScript but not by tabbing */}
      <div tabIndex={-1} ref={skipLinkTarget}>
        Content area
      </div>
    </div>
  )
}

// Keyboard event handling for custom components
function DropdownMenu({ items, onSelect }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  const handleKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIndex(prev => Math.min(prev + 1, items.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIndex(prev => Math.max(prev - 1, 0))
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        onSelect(items[activeIndex])
        setIsOpen(false)
        break
      case 'Escape':
        setIsOpen(false)
        break
    }
  }

  return (
    <div onKeyDown={handleKeyDown}>
      <button
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        Select Option
      </button>
      {isOpen && (
        <ul role="listbox">
          {items.map((item, index) => (
            <li
              key={item.id}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => onSelect(item)}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

## Focus Management with Refs

Managing focus is critical for single-page applications where content changes without full page loads.

```js
import { useRef, useEffect } from 'react'

// Focus on new content after navigation
function SearchResults({ results, hasSearched }) {
  const headingRef = useRef(null)

  useEffect(() => {
    if (hasSearched && headingRef.current) {
      headingRef.current.focus()
    }
  }, [hasSearched])

  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1}>
        {results.length} results found
      </h2>
      <ul>
        {results.map(result => (
          <li key={result.id}>{result.title}</li>
        ))}
      </ul>
    </div>
  )
}

// Skip link for keyboard users
function SkipLink() {
  return (
    <a
      href="#main-content"
      className="skip-link"
      style={{
        position: 'absolute',
        top: '-40px',
        left: 0,
        background: '#000',
        color: '#fff',
        padding: '8px',
        zIndex: 100
      }}
      onFocus={(e) => { e.target.style.top = '0' }}
      onBlur={(e) => { e.target.style.top = '-40px' }}
    >
      Skip to main content
    </a>
  )
}

// Focus trap for modals
function useFocusTrap(ref) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    function handleKeyDown(e) {
      if (e.key !== 'Tab') return

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    element.addEventListener('keydown', handleKeyDown)
    firstElement?.focus()

    return () => element.removeEventListener('keydown', handleKeyDown)
  }, [ref])
}
```

## Accessible Forms

Forms are one of the most common sources of accessibility issues. Proper labeling and error handling are essential.

```js
// Accessible form with labels, errors, and required fields
function RegistrationForm() {
  const [errors, setErrors] = useState({})

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Registration form">
      {/* Properly associated label */}
      <div className="form-group">
        <label htmlFor="fullname">
          Full Name <span aria-hidden="true">*</span>
          <span className="sr-only">(required)</span>
        </label>
        <input
          id="fullname"
          type="text"
          required
          aria-required="true"
          aria-invalid={errors.fullname ? 'true' : 'false'}
          aria-describedby={errors.fullname ? 'fullname-error' : undefined}
        />
        {errors.fullname && (
          <p id="fullname-error" className="error" role="alert">
            {errors.fullname}
          </p>
        )}
      </div>

      {/* Email with description */}
      <div className="form-group">
        <label htmlFor="email">
          Email <span aria-hidden="true">*</span>
          <span className="sr-only">(required)</span>
        </label>
        <input
          id="email"
          type="email"
          required
          aria-required="true"
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby="email-help email-error"
        />
        <p id="email-help" className="help-text">
          We will never share your email with anyone.
        </p>
        {errors.email && (
          <p id="email-error" className="error" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      {/* Fieldset for related inputs */}
      <fieldset>
        <legend>Communication Preferences</legend>
        <div>
          <input type="checkbox" id="newsletter" />
          <label htmlFor="newsletter">Subscribe to newsletter</label>
        </div>
        <div>
          <input type="checkbox" id="updates" />
          <label htmlFor="updates">Receive product updates</label>
        </div>
      </fieldset>

      <button type="submit">Register</button>
    </form>
  )
}
```

### Error Summary Pattern

```js
function FormWithErrorSummary() {
  const [errors, setErrors] = useState({})
  const errorSummaryRef = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validate(formData)
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      // Focus the error summary for screen readers
      errorSummaryRef.current?.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {Object.keys(errors).length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-label="Form errors"
          className="error-summary"
        >
          <h2>Please fix the following errors:</h2>
          <ul>
            {Object.entries(errors).map(([field, message]) => (
              <li key={field}>
                <a href={`#${field}`}>{message}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Form fields */}
    </form>
  )
}
```

## Color Contrast and Visual Design

Ensuring sufficient color contrast makes content readable for users with low vision or color blindness.

### WCAG Contrast Requirements

- **AA (minimum)**: 4.5:1 for normal text, 3:1 for large text
- **AAA (enhanced)**: 7:1 for normal text, 4.5:1 for large text

```js
// Do not rely on color alone to convey information
// BAD: only color indicates status
function BadStatus({ status }) {
  return (
    <span style={{ color: status === 'error' ? 'red' : 'green' }}>
      {status}
    </span>
  )
}

// GOOD: icon and text supplement color
function GoodStatus({ status }) {
  return (
    <span
      className={`status status-${status}`}
      role="status"
    >
      {status === 'error' ? '✗ ' : '✓ '}
      {status === 'error' ? 'Error' : 'Success'}
    </span>
  )
}

// Provide visible focus indicators
// CSS example (include in your stylesheet):
// button:focus-visible {
//   outline: 3px solid #4A90D9;
//   outline-offset: 2px;
// }

// Respect user preferences for reduced motion
function AnimatedComponent() {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  return (
    <div
      className={prefersReducedMotion ? 'no-animation' : 'animated'}
    >
      Content
    </div>
  )
}
```

## Screen Reader Testing Basics

Testing with screen readers helps verify that your application is truly accessible.

### Common Screen Readers

- **NVDA** (free, Windows)
- **VoiceOver** (built-in, macOS/iOS)
- **JAWS** (paid, Windows)
- **TalkBack** (built-in, Android)

### What to Test

```js
// Verify these elements are announced correctly:

// 1. Page landmarks are identified
function PageLayout() {
  return (
    <div>
      <header>...</header>          {/* Announced as "banner" */}
      <nav>...</nav>                {/* Announced as "navigation" */}
      <main>...</main>              {/* Announced as "main" */}
      <aside>...</aside>            {/* Announced as "complementary" */}
      <footer>...</footer>          {/* Announced as "contentinfo" */}
    </div>
  )
}

// 2. Images have alt text
function ImageGallery({ images }) {
  return (
    <div>
      {images.map(img => (
        <img
          key={img.id}
          src={img.url}
          alt={img.description}   // Descriptive alt text
        />
      ))}
      {/* Decorative images use empty alt */}
      <img src="/decorative-border.png" alt="" />
    </div>
  )
}

// 3. Dynamic content is announced via aria-live
function NotificationArea() {
  const [notifications, setNotifications] = useState([])

  return (
    <div aria-live="polite" aria-label="Notifications">
      {notifications.map(n => (
        <p key={n.id}>{n.message}</p>
      ))}
    </div>
  )
}
```

## Building Accessible Modals and Dialogs

Modals require careful attention to focus management, keyboard interaction, and screen reader announcements.

```js
import { useRef, useEffect, useCallback } from 'react'

function AccessibleModal({ isOpen, onClose, title, children }) {
  const modalRef = useRef(null)
  const previousFocusRef = useRef(null)

  // Store the element that triggered the modal
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement
    }
  }, [isOpen])

  // Focus trap and keyboard handling
  useEffect(() => {
    if (!isOpen) return

    const modal = modalRef.current
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    // Focus first element
    firstElement?.focus()

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
        return
      }

      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    modal.addEventListener('keydown', handleKeyDown)
    return () => modal.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Return focus when modal closes
  useEffect(() => {
    if (!isOpen && previousFocusRef.current) {
      previousFocusRef.current.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="modal-backdrop" onClick={onClose} aria-hidden="true" />

      {/* Modal dialog */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="modal"
      >
        <h2 id="modal-title">{title}</h2>
        <div className="modal-body">
          {children}
        </div>
        <button onClick={onClose} aria-label="Close dialog">
          Close
        </button>
      </div>
    </>
  )
}

// Usage
function App() {
  const [showModal, setShowModal] = useState(false)

  return (
    <div>
      <button onClick={() => setShowModal(true)}>
        Open Settings
      </button>

      <AccessibleModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Settings"
      >
        <p>Modal content here...</p>
      </AccessibleModal>
    </div>
  )
}
```

## Accessible Routing

Single-page applications need special handling to announce route changes to screen readers.

```js
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

// Announce route changes to screen readers
function RouteAnnouncer() {
  const location = useLocation()
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    // Get the page title or generate one from the path
    const pageTitle = document.title || location.pathname.slice(1)
    setAnnouncement(`Navigated to ${pageTitle}`)
  }, [location])

  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="sr-only"
      style={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)'
      }}
    >
      {announcement}
    </div>
  )
}

// Focus management on route change
function FocusOnRouteChange() {
  const location = useLocation()
  const mainRef = useRef(null)

  useEffect(() => {
    // Focus the main content area on route change
    if (mainRef.current) {
      mainRef.current.focus()
    }
  }, [location.pathname])

  return (
    <main ref={mainRef} tabIndex={-1} id="main-content">
      {/* Route content */}
    </main>
  )
}

// Complete accessible routing setup
function App() {
  return (
    <BrowserRouter>
      <SkipLink />
      <RouteAnnouncer />
      <Header />
      <FocusOnRouteChange />
      <Footer />
    </BrowserRouter>
  )
}
```

## eslint-plugin-jsx-a11y

The `eslint-plugin-jsx-a11y` package provides linting rules that catch accessibility issues during development.

### Setup

```bash
npm install --save-dev eslint-plugin-jsx-a11y
```

### Configuration

```json
{
  "plugins": ["jsx-a11y"],
  "extends": ["plugin:jsx-a11y/recommended"],
  "rules": {
    "jsx-a11y/anchor-is-valid": "error",
    "jsx-a11y/click-events-have-key-events": "error",
    "jsx-a11y/no-static-element-interactions": "error",
    "jsx-a11y/img-redundant-alt": "error",
    "jsx-a11y/label-has-associated-control": "error"
  }
}
```

### Common Rules and Fixes

```js
// Rule: jsx-a11y/click-events-have-key-events
// BAD: click handler without keyboard equivalent
<div onClick={handleClick}>Click me</div>

// GOOD: add keyboard event and role
<div onClick={handleClick} onKeyDown={handleKeyDown} role="button" tabIndex={0}>
  Click me
</div>

// BETTER: just use a button
<button onClick={handleClick}>Click me</button>

// Rule: jsx-a11y/img-redundant-alt
// BAD: alt text contains "image" or "picture"
<img src="dog.jpg" alt="Image of a dog" />

// GOOD: descriptive alt without redundant words
<img src="dog.jpg" alt="Golden retriever playing in the park" />

// Rule: jsx-a11y/anchor-is-valid
// BAD: anchor without valid href
<a onClick={handleClick}>Click here</a>

// GOOD: use button for actions, anchor for navigation
<button onClick={handleClick}>Click here</button>
<a href="/page">Go to page</a>
```

## Automated Testing with axe-core and jest-axe

Automated testing catches many accessibility issues before they reach production.

### Using jest-axe

```bash
npm install --save-dev jest-axe @testing-library/react
```

```js
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

describe('Button component', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(
      <button onClick={() => {}}>Click me</button>
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

describe('Form component', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(
      <form aria-label="Contact form">
        <label htmlFor="name">Name</label>
        <input id="name" type="text" required />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required />
        <button type="submit">Send</button>
      </form>
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('should detect missing labels', async () => {
    const { container } = render(
      <form>
        <input type="text" />  {/* Missing label! */}
      </form>
    )
    const results = await axe(container)
    expect(results.violations.length).toBeGreaterThan(0)
  })
})
```

### Using axe-core in the Browser

```js
// Add to your development setup (not production!)
import React, { useEffect } from 'react'

function AxeDevTool() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      import('@axe-core/react').then(axe => {
        axe.default(React, ReactDOM, 1000)
      })
    }
  }, [])

  return null
}

// Add to your App component in development
function App() {
  return (
    <>
      {process.env.NODE_ENV === 'development' && <AxeDevTool />}
      <MainApp />
    </>
  )
}
```

# Exercises

## Exercises: Level 1

1. Audit a simple form and add proper `<label>` elements, `aria-required`, and `aria-invalid` attributes to all input fields.
2. Create a navigation component using semantic HTML (`<nav>`, `<ul>`, `<li>`, `<a>`) instead of divs and spans.
3. Add a skip link to a page layout that allows keyboard users to skip directly to the main content.
4. Set up `eslint-plugin-jsx-a11y` in a React project and fix all warnings it reports.
5. Write an accessible image component that requires alt text and supports decorative images (empty alt).

## Exercises: Level 2

1. Build an accessible dropdown menu with full keyboard navigation (Arrow keys, Enter, Escape, Home, End).
2. Create an accessible modal component with focus trapping, Escape to close, and focus restoration when closed.
3. Implement a form with an error summary pattern that focuses the error list on submit and links each error to its respective field.
4. Build a tab component that follows the WAI-ARIA Tabs pattern with proper roles, arrow key navigation, and `aria-selected` state.
5. Write jest-axe tests for five different components. Verify that each test correctly identifies violations when accessibility features are removed.

## Exercises: Level 3

1. Build a fully accessible data table with sortable columns, keyboard navigation between cells, and proper ARIA attributes (`role="grid"`, `aria-sort`, `aria-colindex`).
2. Create an accessible rich text editor with toolbar buttons that are keyboard navigable and announce formatting changes via `aria-live`.
3. Implement an accessible drag-and-drop list that provides a keyboard-only alternative and announces item position changes to screen readers.
4. Build a multi-step form wizard that manages focus between steps, provides progress announcements, and allows keyboard-only completion.
5. Create a comprehensive accessibility testing suite that combines jest-axe unit tests, Cypress with axe-core integration tests, and a custom accessibility audit report generator.

[<< Day 38](../38_Day_TypeScript_With_React/38_typescript_with_react.md) | [Day 40>>](../40_Day_Production_Ready_React/40_production_ready_react.md)
