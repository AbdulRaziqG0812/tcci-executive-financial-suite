import {
    apiGet,
    apiPost,
    apiPatch,
} from "./client";

/**
 * Get all active departments.
 */
export async function getDepartments() {
    return apiGet("/departments");
}

/**
 * Get a single department.
 */
export async function getDepartment(
    departmentId
) {
    return apiGet(
        `/departments/${departmentId}`
    );
}

/**
 * Create a department.
 */
export async function createDepartment(
    payload
) {
    return apiPost(
        "/departments",
        payload
    );
}

/**
 * Update a department.
 */
export async function updateDepartment(
    departmentId,
    payload
) {
    return apiPatch(
        `/departments/${departmentId}`,
        payload
    );
}

/**
 * Activate a department.
 */
export async function activateDepartment(
    departmentId
) {
    return apiPost(
        `/departments/${departmentId}/activate`,
        {}
    );
}

/**
 * Deactivate a department.
 */
export async function deactivateDepartment(
    departmentId
) {
    return apiPost(
        `/departments/${departmentId}/deactivate`,
        {}
    );
}