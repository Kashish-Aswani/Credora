
const API_BASE_URL = "https://credora-backend-qrzp.onrender.com/api";

async function apiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("credoraToken");

    const response = await fetch(
        API_BASE_URL + endpoint,
        {
            ...options,

            headers: {
                "Content-Type": "application/json",

                ...(token
                    ? { "Authorization": `Bearer ${token}` }
                    : {}),

                ...(options.headers || {})
            }
        }
    );

    const contentType =
        response.headers.get("content-type");

    let data;

    if (contentType &&
        contentType.includes("application/json")) {

        data = await response.json();

    } else {

        data = await response.text();

    }

    if (!response.ok) {

        throw new Error(
            typeof data === "string"
                ? data
                : "Something went wrong"
        );

    }

    return data;
}
