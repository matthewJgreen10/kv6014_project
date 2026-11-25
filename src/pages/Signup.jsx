import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const [error, setError] = useState('')

  // handle create account, send to flask api
  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    fetch('http://localhost:5000/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, email: email, password: password })
    })
      .then(function(res) { return res.json() })
      .then(function(data) {
        if (data.error) {
          setError(data.error)
        } else {
          alert('Account created! Please login.')
          navigate('/')
        }
      })
      .catch(function(err) {
        setError('Could not connect to server')
      })
  }

  return (
    <div className="page-container">
      <button className="back-btn" onClick={() => navigate('/')}>
        ←
      </button>

      <h1 className="page-title">Create your account</h1>
      <p className="subtitle">Track what's in your fridge and waste less food</p>

      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label className="input-label">Name</label>
        <input
          type="text"
          placeholder="Enter your name"
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label className="input-label">Email Adress</label>
        <input
          type="email"
          placeholder="Enter your email adress"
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
          Create account
        </button>
      </form>

      <button className="btn-google" onClick={() => alert('Google sign in not connected yet')}>
        <img
          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
          alt="Google"
          width="20"
          height="20"
        />
        Continue with Google
      </button>

      <p className="bottom-links">
        Already have an account?{' '}
        <a href="#" onClick={() => navigate('/')}>Sign in</a>
      </p>
      <button type="button" className="btn-primary">
        Authentication
      </button>
    </div>
  )
}

export default Signup
