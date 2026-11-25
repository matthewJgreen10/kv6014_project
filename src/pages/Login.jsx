import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // send login request to flask backend
    fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    })
      .then(function(res) { return res.json() })
      .then(function(data) {
        if (data.error) {
          setError(data.error)
        } else {
          // save token to localstorage
          localStorage.setItem('token', data.token)
          navigate('/home')
        }
      })
      .catch(function(err) {
        setError('Could not connect to server')
      })
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Login</h1>

      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label className="input-label">Email Address</label>
        <input
          type="email"
          placeholder="Enter your email Address"
          className="input-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label className="input-label">Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" className="btn-primary">
          Sign In
        </button>
      </form>

      <div className="divider">
        <hr />
        <span>or</span>
        <hr />
      </div>

      <button className="btn-google" onClick={() => alert('Google sign in not connected yet')}>
        <img
          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
          alt="Google"
          width="20"
          height="20"
        />
        Sign In With Google
      </button>

      <p className="bottom-links">
        <a href="#" onClick={() => navigate('/signup')}>Create new account</a>
        {' · '}
        <a href="#" onClick={(e) => e.preventDefault()}>Forgot password?</a>
      </p>
      
      <button type="button" className="btn-primary">
        Authentication
      </button>
    </div>
  )
}

export default Login
