import {useState} from 'react';
import {useNavigate} from 'react-router-dom'

function ForgotPassword() {
    const [email, setEmail] = useState('')
    const navigate = useNavigate()

async function handleSubmit(e) {
    e.preventDefault()
    try {
        const response = await fetch('http://localhost:5000/api/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        })

        const data = await response.json()

        if (!response.ok) {
            alert(data.error || 'Something went wrong. Please try again later.')
            return
        }
        alert(data.message)

        navigate('/verify-code', {
            state: { email }
        })

    } catch (error) {
        alert('Could not connect to server.')
    }
        }
    
    

return (
    <div className="page-container">
        <buttoon
        type="button"
        className="back-btn"
        onClick={() => navigate('/')}
        >
        ←
        </buttoon>

        <h1 className="page-title">Forgot Password</h1>

        <p className="subtitle">
        Enter your email address and we will send you a code to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
        <label className="input-label">Email Address</label>

        <input
            type="email"
            className="input-field"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
        />

        <button type="submit" className="btn-primary">
            Send Reset Code
        </button>
        </form>
    </div>
)
}   

export default ForgotPassword