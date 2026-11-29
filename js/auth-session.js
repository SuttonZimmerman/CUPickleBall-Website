function updateNavigationForSession() {
    const loginLink = document.querySelector(".navigation .join-button");
    const storedUser = localStorage.getItem("supabase_user");
    const accessToken = localStorage.getItem("supabase_access_token");

    if (!loginLink || !storedUser || !accessToken) {
        return;
    }

    try {
        const user = JSON.parse(storedUser);
        const metadata = user.user_metadata || {};
        const firstName = metadata.first_name;
        const lastName = metadata.last_name;
        const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

        loginLink.textContent = fullName || user.email || "Account";
    } catch (error) {
        loginLink.textContent = "Account";
    }
}

updateNavigationForSession();
