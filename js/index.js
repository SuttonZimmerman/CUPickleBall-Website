const joinNowButton = document.getElementById("join-now-button");
const loggedInUser = localStorage.getItem("supabase_user");
const accessToken = localStorage.getItem("supabase_access_token");

if (joinNowButton && loggedInUser && accessToken) {
    joinNowButton.style.display = "none";
}
