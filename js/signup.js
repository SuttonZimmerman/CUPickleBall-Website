
//Hours spent on this: 
//  Sutton: 4 (building for the most part) + 3 (Getting Supabase to actually work) + 2 (figuring out triggers and more debugging)
//  Grey: 4 (helping Sutton)

// Use the publishable/anon key, never a secret or service-role key.
const SUPABASE_URL = "https://zrwqmsyhmsibghespsjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S";


// ==========================================
// signuup form elements
// ==========================================

const signupForm = document.getElementById("signup-form");
const signupFeedback = document.getElementById("signup-feedback");
const dobInput = document.getElementById("dob");
const loggedInUser = localStorage.getItem("supabase_user");
const accessToken = localStorage.getItem("supabase_access_token");
const newEventNav = document.getElementById("newEventNav");

if (newEventNav && (!loggedInUser || !accessToken)) {
    newEventNav.style.display = "none";
}

// prevent future birth date.
dobInput.max = new Date().toISOString().split("T")[0];


// ==========================================
// signup submission 
// ==========================================

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Retrieve password information.
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;



    if (password !== confirmPassword) {

        signupFeedback.textContent = "Passwords do not match.";
        signupFeedback.style.color = "#b00020";

        return;
    }


    // ==========================================
    // new account
    // ==========================================

    const accountData = {

        firstName: document.getElementById("first-name").value.trim(),
        lastName: document.getElementById("last-name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        dob: dobInput.value

    };


    // Disable submit button while processing.
    const submitButton = signupForm.querySelector("button[type='submit']");

    submitButton.disabled = true;

    signupFeedback.textContent = "Creating account...";
    signupFeedback.style.color = "#0C2950";


    // ==========================================
    // Supabase account creation
    // ==========================================

    try {

        

        signupFeedback.textContent = "Creating authentication account...";

        const authResponse = await fetch(
            SUPABASE_URL + "/auth/v1/signup",
            {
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
            }
        );


        
        const authResult = await authResponse.json();


        
        if (!authResponse.ok) {

            throw new Error(
                authResult.msg ||
                authResult.error_description ||
                authResult.message ||
                "Account creation failed."
            );

        }


        console.log("Account created successfully!");

        console.log(
            "Supabase Authentication User ID:",
            authResult.user?.id
        );


        // ==========================================
        // good sign that things are actually working
        // ==========================================

        signupFeedback.textContent = "Account created successfully!";
        signupFeedback.style.color = "#227a32";


        // Clear the signup form.
        signupForm.reset();


        // ==========================================
        // go back to home
        // ==========================================

        window.location.href = "index.html";


    } catch (error) {


        // ==========================================
        // sad events
        // ==========================================

        console.error("Signup error:", error);

        signupFeedback.textContent = "Signup failed: " + error.message;

        signupFeedback.style.color = "#b00020";


    } finally {


        // Re-enable submit button.
        submitButton.disabled = false;

    }

});

