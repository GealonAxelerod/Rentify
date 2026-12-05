import { useState, useRef, useEffect } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, UserRound, UserPlus, LogIn } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../contexts/AppContext'
import AuthLayout from '../../components/AuthLayout'

// ~500ms dissolve: 250ms out + 250ms in, cubic-bezier ease. Opacity/transform
// transitions live in Auth.css (.auth-pane); JS only eases the container height.
const OUT_MS = 250
const IN_MS = 250
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
const measure = (node) => Math.max(1, Math.ceil(node.getBoundingClientRect().height))

export default function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login, register } = useApp()

  // The URL is the source of truth: /register -> sign up, otherwise sign in.
  const isSignUp = location.pathname === '/register'

  // Shared fields (both forms share an email/password value)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Animation plumbing
  const containerRef = useRef(null)
  const signInRef = useRef(null)
  const signUpRef = useRef(null)
  const mountedRef = useRef(false)
  const timersRef = useRef([])

  // Handle sign in
  const handleSignIn = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password, remember })
      navigate('/home', { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'Unable to sign in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle sign up — success navigates back to /login so the banner shows on
  // the (dissolving into) sign-in pane.
  const handleSignUp = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (submitError) {
      setError(submitError.message || 'Unable to create your account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Dissolve transition: fires when the active pane flips AFTER the component
  // is already mounted (i.e. /login <-> /register navigation). First mount
  // renders the correct pane with no animation.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }

    // No-op under reduced motion: pane styles still flip (CSS transition is
    // disabled there), so the swap is instant — that is the intended fallback.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const container = containerRef.current
    const outgoing = isSignUp ? signInRef.current : signUpRef.current
    const incoming = isSignUp ? signUpRef.current : signInRef.current
    if (!container || !outgoing || !incoming) return

    // 1. Lock the container to the outgoing pane's height, and hold it there
    //    across the whole 500ms so the card (and the footer below it) do not
    //    jump. The panes are absolutely stacked, so this height is the only
    //    thing that sizes the card.
    container.style.transition = 'none'
    container.style.height = `${measure(outgoing)}px`

    // 2. Let the browser commit the lock (opacity/transform transitions start
    //    from the current values on the next style flip).
    void container.offsetHeight

    // 3. Flip the panes. The .auth-pane CSS transition tweens the fade; JS
    //    only eases the container's own height in step with it.
    const t1 = setTimeout(() => {
      container.style.transition = `height ${OUT_MS}ms ${EASE}`
      container.style.height = `${measure(incoming)}px`
    }, OUT_MS)

    const t2 = setTimeout(() => {
      // 4. Release the height lock. From here the panes are back in flow.
      container.style.transition = ''
      container.style.height = ''
    }, OUT_MS + IN_MS + 50)

    timersRef.current.push(t1, t2)
  }, [isSignUp])

  // Clear any pending animation timers on unmount.
  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  const activeTitle = isSignUp ? 'Create your account' : 'Welcome back'
  const activeDescription = isSignUp
    ? 'Join Rentify to rent the things you need, when you need them.'
    : 'Sign in to find your next great rental.'
  const activeFooter = isSignUp
    ? <>Already have an account? <Link to="/login">Sign in</Link></>
    : <>New to Rentify? <Link to="/register">Create an account</Link></>

  // Base pane style: the active pane sits in flow and carries the card's
  // height; the hidden one is stacked absolutely on top of it so the measured
  // height swap (in the effect above) is the only source of layout motion.
  // Opacity/transform tween via the .auth-pane CSS transition when these flip.
  const paneStyle = (active) => active
    ? { opacity: 1, transform: 'translateY(0)', position: 'static' }
    : { opacity: 0, transform: 'translateY(12px)', position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' }

  return (
    <AuthLayout
      variant="register"
      title={activeTitle}
      description={activeDescription}
      footer={activeFooter}
    >
      <div className="auth-dissolve" ref={containerRef}>
        <div ref={signInRef} className="auth-pane" style={paneStyle(!isSignUp)} aria-hidden={isSignUp}>
          <form className="auth-form" onSubmit={handleSignIn} inert={isSignUp || undefined}>
            {location.state?.registered && !error && (
              <div className="auth-success" role="status">Account created. Please sign in.</div>
            )}
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <div className="auth-input-wrap">
                <Mail aria-hidden="true" />
                <input
                  className="auth-input"
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setError('') }}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  className="auth-input"
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError('') }}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="auth-options">
              <label className="auth-checkbox">
                <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && <div className="auth-error" role="alert">{error}</div>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              <LogIn size={17} aria-hidden="true" />
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>

            <p className="auth-terms">By signing in, you agree to Rentify&apos;s terms and privacy policy.</p>
          </form>
        </div>

        <div ref={signUpRef} className="auth-pane" style={paneStyle(isSignUp)} aria-hidden={!isSignUp}>
          <form className="auth-form" onSubmit={handleSignUp} inert={!isSignUp || undefined}>
            <div className="auth-field">
              <label htmlFor="register-name">Full name</label>
              <div className="auth-input-wrap">
                <UserRound aria-hidden="true" />
                <input
                  className="auth-input"
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => { setName(event.target.value); setError('') }}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email address</label>
              <div className="auth-input-wrap">
                <Mail aria-hidden="true" />
                <input
                  className="auth-input"
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setError('') }}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Password</label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  className="auth-input"
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError('') }}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <label className="auth-checkbox">
              <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} required />
              <span>I agree to Rentify&apos;s terms of service and privacy policy.</span>
            </label>

            {error && <div className="auth-error" role="alert">{error}</div>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              <UserPlus size={17} aria-hidden="true" />
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </AuthLayout>
  )
}