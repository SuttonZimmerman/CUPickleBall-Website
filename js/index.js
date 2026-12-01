const joinNowButton = document.getElementById("join-now-button");
const loggedInUser = localStorage.getItem("supabase_user");
const accessToken = localStorage.getItem("supabase_access_token");
const newEventNav = document.getElementById("newEventNav");

if (newEventNav && (!loggedInUser || !accessToken)) {
    newEventNav.style.display = "none";
}

if (joinNowButton && loggedInUser && accessToken) {
    joinNowButton.style.display = "none";
}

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
