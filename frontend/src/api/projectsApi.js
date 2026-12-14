import {
    apiGet,
    apiPost,
    apiPatch,
    apiDelete,
} from "./client";

/**
 * Get all projects.
 */
export async function getProjects() {
    return apiGet("/projects");
}

/**
 * Get a single project by ID.
 */
export async function getProject(projectId) {
    return apiGet(`/projects/${projectId}`);
}

/**
 * Create a new project.
 */
export async function createProject(payload) {
    return apiPost(
        "/projects",
        payload
    );
}

/**
 * Update an existing project.
 */
export async function updateProject(
    projectId,
    payload
) {
    return apiPatch(
        `/projects/${projectId}`,
        payload
    );
}

/**
 * Activate a project.
 */
export async function activateProject(
    projectId
) {
    return apiPost(
        `/projects/${projectId}/activate`,
        {}
    );
}

/**
 * Deactivate a project.
 */
export async function deactivateProject(
    projectId
) {
    return apiPost(
        `/projects/${projectId}/deactivate`,
        {}
    );
}

/**
 * Change project status.
 */
export async function changeProjectStatus(
    projectId,
    status
) {
    return apiPost(
        `/projects/${projectId}/status`,
        {
            status,
        }
    );
}

/**
 * Delete a project permanently.
 */
export async function deleteProject(
    projectId
) {
    return apiDelete(
        `/projects/${projectId}`
    );
}