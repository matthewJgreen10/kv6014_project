const form = document.getElementById('forgotPasswordForm');

if (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();

        const email= document.getElementById('email').value;

        //Demo only: no recovery email is sent.
        sessionStorage.setItem('resetEmail', email);

        window.location.href = '/verify-code';
    });
}

// Three digit verifications for demo purposes only.
const verifyForm = document.getElementById('verifyCodeForm');

if (verifyForm) {
    const boxes = Array.from(document.querySelectorAll('.code-box'));
    const emailDisplay = document.getElementById('emailDisplay');
    const savedEmail = sessionStorage.getItem('resetEmail');

    if(emailDisplay && savedEmail) {
        emailDisplay.textContent = savedEmail;
    }

    boxes.forEach((box, index) => {
        box.addEventListener('input', () => {
            box.value = box.value.replace(/\D/g, '').slice(-1); 

            if (box.value && index < boxes.length - 1) {
                boxes[index + 1].focus();
            }
        });

        box.addEventListener('keydown', (event) => {
            if (event.key === 'Backspace' && !box.value && index > 0) {
                boxes[index - 1].focus();
            }
        });
    });

    verifyForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const code = boxes.map(box => box.value).join('');

        if (!/^\d{3}$/.test(code)) {
            alert('Please enter a valid 3-digit code.');
            return;
        }

        //Demonstration only: no actual verification is performed.
        window.location.href = '/reset-password';
    });
}


//Reset password form Demo
const resetForm = document.getElementById('resetPasswordForm');

if (resetForm) {
    resetForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const password = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

if (password.length < 8) {
    alert('Password must be at least 8 characters long.');
    return;
}

if (password !== confirmPassword) {
    alert('Passwords do not match.');
    return;
}

//Demonstration only: no password is reset
window.location.href = '/password-changed';
    });
}
