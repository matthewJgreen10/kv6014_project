import {useState, useRef } from 'react';
import {useNavigate, useLocation} from 'react-router-dom';

function VerifyCode() {
    const [digits, setDigits] = useState(['', '', ''])
    const inputs = useRef([])
    const navigate = useNavigate()
    const location = useLocation()

    const email = location.state?.email || ''

    function handleDigitChange(index, value) {
        const number = value.replace(/\D/g, '').slice(-1)

        const updated = [...digits]
        updated[index] = number
        setDigits(updated)

        if (number && index < 2) {
            inputs.current[index + 1]?.focus()
        }
    }
    function handleKeyDown(index, e) {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            inputs.current[index - 1]?.focus()
        }
    }
    
    function handleSubmit(e) {
        e.preventDefault()
        const code = digits.join('')
        if (code.length !== 3) {
            alert('Please enter your 3-digit code.')
            return
        }
        navigate('/reset-password')
    }

    return (
        <div className="page-container">
            <button
                type="button"
                className="back-btn"
                onClick={() => navigate('/forgot-password')}
            >
                ←
            </button>

            <h1 className="page-title">Check Your Email</h1>

            <p className="subtitle">
                We have sent a verification code to{' '}
                <strong>{email|| 'your email address'}</strong>.
                Enter the code below to reset your password.
            </p>

            <form onSubmit={handleSubmit}>
                <label className="input-label">
                    Verification Code
                </label>

                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '18px',
                    margin: '35px 0',
                }}>
                {digits.map((digit, index) => (
                <input
                key={index}
                ref={(element)=> {
                    inputs.current[index] = element
                }}
                type="text"
                inputMode="numeric"
                

                maxLength={1}
                value={digit}
                onChange={(e) =>
                     handleDigitChange(index, e.target.value)
                     }
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={'Code digit ${index + 1}'}
                required
                style={{
                    width: '65px',
                    height: '70px',
                    textAlign: 'center',
                    fontSize: '32px',
                    fontWeight: 'bold',
                    border: '1px solid #ddd',
                    borderRadius: '12px',
                    outlineColor: '#237b61',
                }}
                />
                ))}
                </div>
                
                <button type="submit" className="btn-primary">
                    Verify 
                </button>
            </form>
        </div>
    )
}
export default VerifyCode


            
        
