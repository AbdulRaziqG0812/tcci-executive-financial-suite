const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:5000/api";

const TOKEN_KEY = "tcci_access_token";

/**
 * Get the currently stored access token.
 */
export function getAccessToken() {
    return localStorage.getItem(
        TOKEN_KEY
    );
}

/**
 * Store the access token.
 */
export function setAccessToken(token) {
    if (token) {
        localStorage.setItem(
            TOKEN_KEY,
            token
        );
    }
}

/**
 * Remove the access token.
 */
export function clearAccessToken() {
    localStorage.removeItem(
        TOKEN_KEY
    );
}

/**
 * Parse the API response.
 */
async function parseResponse(response) {
    const contentType =
        response.headers.get(
            "content-type"
        ) || "";

    let data;

    if (
        contentType.includes(
            "application/json"
        )
    ) {
        data = await response.json();
    } else {
        const text =
            await response.text();

        data = {
            success: response.ok,
            message:
                text ||
                "Unexpected server response.",
        };
    }

    if (!response.ok) {
        const error = new Error(
            data?.message ||
                `Request failed with status ${response.status}.`
        );

        error.status =
            response.status;

        error.data = data;

        throw error;
    }

    return data;
}

/**
 * Generic API request helper.
 */
export async function apiRequest(
    endpoint,
    options = {}
) {
    const {
        method = "GET",
        body,
        headers = {},
        ...rest
    } = options;

    const token =
        getAccessToken();

    const requestHeaders = {
        Accept:
            "application/json",
        ...headers,
    };

    if (
        body !== undefined &&
        body !== null
    ) {
        requestHeaders[
            "Content-Type"
        ] = "application/json";
    }

    if (token) {
        requestHeaders.Authorization =
            `Bearer ${token}`;
    }

    const response =
        await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method,
                headers:
                    requestHeaders,
                body:
                    body !== undefined &&
                    body !== null
                        ? JSON.stringify(
                              body
                          )
                        : undefined,
                ...rest,
            }
        );

    return parseResponse(
        response
    );
}

/**
 * GET request.
 */
export async function apiGet(
    endpoint,
    options = {}
) {
    return apiRequest(
        endpoint,
        {
            ...options,
            method: "GET",
        }
    );
}

/**
 * POST request.
 */
export async function apiPost(
    endpoint,
    body,
    options = {}
) {
    return apiRequest(
        endpoint,
        {
            ...options,
            method: "POST",
            body,
        }
    );
}

/**
 * PATCH request.
 */
export async function apiPatch(
    endpoint,
    body,
    options = {}
) {
    return apiRequest(
        endpoint,
        {
            ...options,
            method: "PATCH",
            body,
        }
    );
}

/**
 * PUT request.
 */
export async function apiPut(
    endpoint,
    body,
    options = {}
) {
    return apiRequest(
        endpoint,
        {
            ...options,
            method: "PUT",
            body,
        }
    );
}

/**
 * DELETE request.
 */
export async function apiDelete(
    endpoint,
    options = {}
) {
    return apiRequest(
        endpoint,
        {
            ...options,
            method: "DELETE",
        }
    );
}

export {
    API_BASE_URL,
    TOKEN_KEY,
};