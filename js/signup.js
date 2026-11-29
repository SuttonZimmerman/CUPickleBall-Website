// Supabase configuration
// Use the publishable/anon key, never a secret or service-role key.
const SUPABASE_URL = "https://zrwqmsyhmsibghespsjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S";

const signupForm = document.getElementById("signup-form");
const signupFeedback = document.getElementById("signup-feedback");
const dobInput = document.getElementById("dob");

// Prevent selecting a future birth date.
dobInput.max = new Date().toISOString().split("T")[0];

async function sha256(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(byte => byte.toString(16).padStart(2, "0")).join("");
}

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) {
        signupFeedback.textContent = "Passwords do not match.";
        signupFeedback.style.color = "#b00020";
        return;
    }

    const accountData = {
        firstName: document.getElementById("first-name").value.trim(),
        lastName: document.getElementById("last-name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        dob: dobInput.value,
    };

    const submitButton = signupForm.querySelector("button[type='submit']");
    submitButton.disabled = true;
    signupFeedback.textContent = "Creating account...";
    signupFeedback.style.color = "#0C2950";

    // Retrieve the logged-in user's numeric UserID from the Users table
    const userResponse = await fetch(
        SUPABASE_URL + "/rest/v1/Users?select=UserID&Email=eq." +
        encodeURIComponent(user.email),
        {
            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": "Bearer " + accessToken
            }
        }
    );

    try {
        if (SUPABASE_URL.includes("YOUR_SUPABASE") || SUPABASE_ANON_KEY.includes("YOUR_SUPABASE")) {
            signupFeedback.textContent = "Account form is ready. Add your Supabase URL and anon key to enable signup.";
            signupFeedback.style.color = "#b00020";
            return;
        }

        //supabase auth api call to create a new user
        const authResponse = await fetch(SUPABASE_URL + "/auth/v1/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                email: accountData.email,
                password: password,
                data: {
                    first_name: accountData.firstName,
                    last_name: accountData.lastName,
                    phone: accountData.phone,
                    dob: accountData.dob,
                    role: 0
                }
            })
        });

        const authResult = await authResponse.json();

        if (!authResponse.ok) {
            throw new Error(authResult.msg || authResult.error_description || "Account creation failed.");
        }

        const passwordHash = await sha256(password);

        //insert user data into the "Users" table
        const usersResponse = await fetch(SUPABASE_URL + "/rest/v1/Users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": "Bearer " + (authResult.access_token || SUPABASE_ANON_KEY),
                "Prefer": "return=minimal"
            },
            body: JSON.stringify({
                FirstName: accountData.firstName,
                LastName: accountData.lastName,
                Email: accountData.email,
                PhoneNum: accountData.phone,
                DOB: accountData.dob,
                Role: 0,
                Password: passwordHash
            })
        });

        if (!usersResponse.ok) {
            const usersError = await usersResponse.text();
            throw new Error("Users insert failed (HTTP " + usersResponse.status + "): " + usersError);
        }

        signupFeedback.textContent = "Account created successfully.";
        signupFeedback.style.color = "#227a32";
        signupForm.reset();

        // Redirect to homepage after successful signup
        window.location.href = "index.html";
    } catch (error) {
        signupFeedback.textContent = "Signup failed: " + error.message;
        signupFeedback.style.color = "#b00020";
    } finally {
        submitButton.disabled = false;
    }
});
