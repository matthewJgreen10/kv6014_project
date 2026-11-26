import {useNavigate} from 'react-router-dom'

function PasswordChanged() {
    const navigate = useNavigate()

    return (
        <div
            className="page-container"
            style={{
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minHeight: '600px',
            }}
        >
            <div
                style={{
                    marginTop: '100px',
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    backgroundColor: '#e1f3e9',
                    color: '#237b61',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: '50px',
                }}
            >
                ✓
            </div>  

            <h1
            className="page-title"
            style={{marginTop: '35px'}}
            >
                Password Changed
            </h1>

            <p className="subtitle">
                Sign in with your new password
                and start saving food.
            </p>

            <button
            type="button"
            className="btn-primary"
            style={{marginTop: 'auto'}}
            onClick={() => navigate('/')}
            >
                Back to Sign In
            </button>
        </div>
   )
}

export default PasswordChanged