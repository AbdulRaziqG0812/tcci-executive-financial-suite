import {
    apiGet,
    apiPost,
    apiPatch,
} from "./client";

/**
 * Get all transactions
 */
export async function getTransactions() {
    return apiGet("/transactions");
}

/**
 * Create transaction
 */
export async function createTransaction(payload) {
    return apiPost("/transactions", payload);
}

/**
 * Update transaction
 */
export async function updateTransaction(
    transactionId,
    payload
) {
    return apiPatch(
        `/transactions/${transactionId}`,
        payload
    );
}

/**
 * Void transaction
 *
 * Financial records are not physically deleted.
 * Backend keeps the audit history and changes
 * approval_status to VOID.
 */
export async function voidTransaction(transactionId) {
    return apiPost(
        `/transactions/${transactionId}/void`,
        {}
    );
}