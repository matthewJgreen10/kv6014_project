import {useState} from 'react'
import {useNavigate} from 'react-router-dom'

function ResetPassword() {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const navigate = useNavigate()

    function handleSubmit(e) {
        e.preventDefault()

        if (password !== confirmPassword) {
            alert('Passwords do not match.')
            return
        }

        if (password.length < 8) {
            alert('Password must be at least 8 characters long.')
            return
        }
// for demonstration purposes, no password is changed.
navigate('/password-changed')
    }

    return (
        <div className="page-container">
            <button
                type="button"
                className="back-btn"
                onClick={() => navigate('/verify-code')}
            >
                ←
            </button>   

            <h1 className="page-title">Reset Password</h1>
            <p className="subtitle">Set a new password for your account.</p>
            <form onSubmit={handleSubmit}>
                <label className="input-label">New Password</label>
                <input
                    type="password"
                    className="input-field"
                    placeholder="Enter your new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <label className="input-label">Confirm New Password</label>
                <input
                    type="password"
                    className="input-field"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />
                <button type="submit" className="btn-primary">
                    Save Password
                </button>
            </form>
        </div>
    )
}

export default ResetPassword