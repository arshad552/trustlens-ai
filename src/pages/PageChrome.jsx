import { ArrowRight } from 'lucide-react'

export function PageIntro({ eyebrow, title, description, actions }) {
  return (
    <header className="page-intro">
      <p className="eyebrow">{eyebrow}</p>
      <div className="page-intro-row">
        <div>
          <h1>{title}</h1>
          <p className="page-lede">{description}</p>
        </div>
        {actions}
      </div>
    </header>
  )
}

export function InternalLink({ to, navigate, children, className = '', ...attributes }) {
  return (
    <a
      href={to}
      className={className}
      {...attributes}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}

export function ActionLink({ to, navigate, children, variant = 'primary' }) {
  return (
    <InternalLink to={to} navigate={navigate} className={`action-link action-link-${variant}`}>
      {children}<ArrowRight size={17} aria-hidden="true" />
    </InternalLink>
  )
}
