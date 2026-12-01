
 // Supabase configuration
const SUPABASE_URL = "https://zrwqmsyhmsibghespsjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S";
const SUPABASE_TABLE = "EventRequest";

// Live name preview
let nameInput = document.getElementById("name");
let namePreview = document.getElementById("namePreview");

nameInput.addEventListener("input", function () {
    if (nameInput.value.trim() === "") {
        if (namePreview) namePreview.textContent = "Name: (not entered)";
    } else {
        if (namePreview) namePreview.textContent = "Name: " + nameInput.value;
    }
});

// Form submission
let requestForm = document.getElementById("request-form");
let formFeedback = document.getElementById("formFeedback");

requestForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    let name = nameInput.value.trim();

    if (name === "") {
        formFeedback.textContent = "Please enter your name.";
        formFeedback.classList.add("error");
        formFeedback.classList.remove("success");
        return;
    }

    let phone = document.getElementById("phone").value.trim();
    let skillLevel = Number(document.getElementById("skill").value);
    let peopleNeeded = Number(document.getElementById("peopleNeeded").value);
    let date = document.getElementById("date").value;
    let time = document.getElementById("time").value;
    let session = document.getElementById("session").value;
    let comments = document.getElementById("comments").value.trim();

    let submitButton = requestForm.querySelector("button[type='submit']");
    submitButton.disabled = true;

    formFeedback.textContent = "Submitting your request...";
    formFeedback.classList.remove("error", "success");

    try {
        // Get saved login tokens
        let accessToken = localStorage.getItem("supabase_access_token") || "";
        let refreshToken = localStorage.getItem("supabase_refresh_token") || "";

        if (!accessToken || !refreshToken) {
            throw new Error("You must be logged in to submit an event request.");
        }

        // Verify the access token and retrieve the authenticated user
        let sessionCheck = await fetch(
            SUPABASE_URL + "/auth/v1/user",
            {
                headers: {
                    "apikey": SUPABASE_ANON_KEY,
                    "Authorization": "Bearer " + accessToken
                }
            }
        );

        let user;

        // Refresh expired access token
        if (!sessionCheck.ok) {
            let refreshResponse = await fetch(
                SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "apikey": SUPABASE_ANON_KEY
                    },
                    body: JSON.stringify({
                        refresh_token: refreshToken
                    })
                }
            );

            let refreshedSession = await refreshResponse.json();

            if (!refreshResponse.ok) {
                localStorage.removeItem("supabase_access_token");
                localStorage.removeItem("supabase_refresh_token");
                localStorage.removeItem("supabase_user");

                throw new Error("Your login session expired. Please log in again.");
            }

            // Save refreshed session
            accessToken = refreshedSession.access_token;
            refreshToken = refreshedSession.refresh_token;
            user = refreshedSession.user;

            localStorage.setItem("supabase_access_token", accessToken);
            localStorage.setItem("supabase_refresh_token", refreshToken);
            localStorage.setItem("supabase_user", JSON.stringify(user));

        } else {
            // Get the current authenticated user
            user = await sessionCheck.json();

            localStorage.setItem("supabase_user", JSON.stringify(user));
        }

        if (!user || !user.email) {
            throw new Error("Could not identify your logged-in account.");
        }

        // Retrieve the numeric UserID from the Users table using email
        let userResponse = await fetch(
            SUPABASE_URL + "/rest/v1/Users?select=UserId&Email=eq." +
            encodeURIComponent(user.email),
            {
                headers: {
                    "apikey": SUPABASE_ANON_KEY,
                    "Authorization": "Bearer " + accessToken
                }
            }
        );

        if (!userResponse.ok) {
            let userError = await userResponse.text();
            throw new Error("Could not retrieve your database UserID: " + userError);
        }

        let userRecords = await userResponse.json();

        if (!userRecords || userRecords.length === 0) {
            throw new Error("Your account was not found in the Users table.");
        }

        // This is the numeric UserID generated by your Users table
        let numericUserID = userRecords[0].UserId;

        if (numericUserID === null || numericUserID === undefined) {
            throw new Error("Your numeric UserID is missing from your Users record.");
        }

        // Create the event request including numeric UserID
        let requestData = {
            UserID: numericUserID,
            Name: name,
            PhoneNumber: phone,
            SkillLevel: String(skillLevel),
            PeopleNeeded: peopleNeeded,
            Time: time,
            Location: session,
            Description: comments,
            Date: date
        };

        // Submit the event request to Supabase
        let response = await fetch(
            SUPABASE_URL + "/rest/v1/" + SUPABASE_TABLE,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": SUPABASE_ANON_KEY,
                    "Authorization": "Bearer " + accessToken,
                    "Prefer": "return=minimal"
                },
                body: JSON.stringify(requestData)
            }
        );

        if (!response.ok) {
            let errorText = await response.text();
            throw new Error("HTTP " + response.status + " - " + errorText);
        }

        // Submission successful
        formFeedback.textContent = "Thank you, " + name +
            "! Your request for " + session + " was submitted successfully.";
        formFeedback.classList.add("success");
        formFeedback.classList.remove("error");

        // Add request to the visible page list
        let requestList = document.getElementById("requestList");

        let newRequest = document.createElement("li");
        newRequest.textContent = name + " - " + date + ", " + time + ", " + session;
        requestList.appendChild(newRequest);

        // Add remove button
        let removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.classList.add("remove-button");
        newRequest.appendChild(removeButton);

        // Update request count
        let requestCount = document.getElementById("requestCount");
        requestCount.textContent = requestList.children.length;

        // Reset form
        requestForm.reset();

        if (namePreview) {
            namePreview.textContent = "Name: (not entered)";
        }

    } catch (error) {
        formFeedback.textContent = "Submission failed: " + error.message;
        formFeedback.classList.add("error");
        formFeedback.classList.remove("success");

    } finally {
        submitButton.disabled = false;
    }
});

// Remove individual requests from the visible list
let requestList = document.getElementById("requestList");

requestList.addEventListener("click", function (event) {
    if (event.target.tagName === "BUTTON") {
        event.target.parentElement.remove();

        let requestCount = document.getElementById("requestCount");
        requestCount.textContent = requestList.children.length;
    }
});

// Clear all visible requests
let clearRequests = document.getElementById("clearRequests");

clearRequests.addEventListener("click", function () {
    requestList.textContent = "";

    let requestCount = document.getElementById("requestCount");
    requestCount.textContent = "0";
});

// Hide and show details
let toggleDetails = document.getElementById("toggleDetails");
let details = document.getElementById("details");

toggleDetails.addEventListener("click", function () {
    details.classList.toggle("hidden");

    if (details.classList.contains("hidden")) {
        toggleDetails.textContent = "Show Details";
    } else {
        toggleDetails.textContent = "Hide Details";
    }
});

function updateNavigationForSession() {
    const loginLink = document.querySelector(".navigation .join-button");
    const storedUser = localStorage.getItem("supabase_user");
    const accessToken = localStorage.getItem("supabase_access_token");

    if (!loginLink) {
        return;
    }

    if (!storedUser || !accessToken) {
        loginLink.textContent = "Login";
        loginLink.href = "login.html";
        loginLink.removeAttribute("aria-label");
        return;
    }

    async function logOut(event) {
        event.preventDefault();

        if (!window.confirm("Do you want to log out?")) {
            return;
        }

        try {
            await fetch("https://zrwqmsyhmsibghespsjd.supabase.co/auth/v1/logout", {
                method: "POST",
                headers: {
                    "apikey": "sb_publishable_3_z-UQLt9SY7cRlUpZyd-w_FDqAdH8S",
                    "Authorization": "Bearer " + accessToken
                }
            });
        } catch (error) {
            // Clear the local session even if the server cannot be reached.
        }

        localStorage.removeItem("supabase_access_token");
        localStorage.removeItem("supabase_refresh_token");
        localStorage.removeItem("supabase_user");
        window.location.href = "login.html";
    }

    loginLink.href = "#";
    loginLink.setAttribute("aria-label", "Log out");
    loginLink.addEventListener("click", logOut);

    try {
        const user = JSON.parse(storedUser);
        const metadata = user.user_metadata || {};
        const firstName = metadata.first_name;
        const lastName = metadata.last_name;
        const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

        loginLink.textContent = (fullName || user.email || "Account") + " — Logout";
    } catch (error) {
        loginLink.textContent = "Account — Logout";
    }
}

updateNavigationForSession();
