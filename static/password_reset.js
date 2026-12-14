const form = document.getElementById('forgotPasswordForm');

if (form) {
    form.addEventListener('submit',async function (event) {
        event.preventDefault();

        const email= document.getElementById('email').value.trim();

        try {
            const response = await fetch('/api/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: email })
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.error || 'Something went wrong.');
                return;
            }
            sessionStorage.setItem('resetEmail', email);
            window.location.href = '/verify-code';
        } catch (error) {
            alert('Could not connect to the server.');
        }
    });
}

const resetForm = document.getElementById('resetPasswordForm');

if(resetForm) {
    const supabaseClient = window.supabase.createClient(
        'https://rbbbhqucabdvshbiaqak.supabase.co',
        'sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL'
    );
let recoveryVerified = false;

const saveButton = resetForm.querySelector('button[type="submit"]');
saveButton.disabled = true;

//check that the user has opened the right recovery link 
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY' && session) {
        recoveryVerified = true;
        saveButton.disabled = false;
    }
});

resetForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!recoveryVerified) {
        alert('Please open a valid password recovery link from your email.');
        return;
    }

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

    saveButton.disabled = true;


    try {
    //Save the new password in Supabase
    const { error } = await supabaseClient.auth.updateUser({
        password: password
    });

    if (error) {
        alert('Error updating password: ' + error.message);
        saveButton.disabled = false;
        return;
    }

    recoveryVerified = false;
    await supabaseClient.auth.signOut();

    window.location.href = '/password-changed';

    } catch (error) {
        alert('Could not connect to Supabase. Please try again');
        saveButton.disabled = false;
    }
});
}



