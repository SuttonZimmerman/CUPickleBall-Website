// Supabase configuration
// Use the publishable/anon key, never a secret or service-role key.
const SUPABASE_URL = "https://zrwqmsyhmsibghespsjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S";

const loginForm = document.getElementById("login-form");
const loginFeedback = document.getElementById("login-feedback");
const loggedInUser = localStorage.getItem("supabase_user");
const accessToken = localStorage.getItem("supabase_access_token");
const newEventNav = document.getElementById("newEventNav");

if (newEventNav && (!loggedInUser || !accessToken)) {
    newEventNav.style.display = "none";
}


loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const submitButton = loginForm.querySelector("button[type='submit']");

    submitButton.disabled = true;
    loginFeedback.textContent = "Logging in...";
    loginFeedback.style.color = "#0C2950";


    try {
        const authResponse = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const authResult = await authResponse.json();

        if (!authResponse.ok) {
            throw new Error(
                authResult.msg ||
                authResult.error_description ||
                authResult.error ||
                "Login failed."
            );
        }

        // Keep the Supabase session available for other pages and requests.
        localStorage.setItem("supabase_access_token", authResult.access_token);
        localStorage.setItem("supabase_refresh_token", authResult.refresh_token);

        localStorage.setItem("supabase_user", JSON.stringify(authResult.user));

        loginFeedback.textContent = "Login successful.";
        loginFeedback.style.color = "#227a32";

        window.location.href = "index.html";
        
    } catch (error) {
        loginFeedback.textContent = "Login failed: " + error.message;
        loginFeedback.style.color = "#b00020";
    } finally {
        submitButton.disabled = false;
    }
});
