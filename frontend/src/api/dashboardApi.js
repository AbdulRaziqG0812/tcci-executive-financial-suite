import { apiGet } from "./client";

export async function getDashboardOverview(
  filters = {}
) {
  const params = new URLSearchParams();

  if (filters.start_date) {
    params.set(
      "start_date",
      filters.start_date
    );
  }

  if (filters.end_date) {
    params.set(
      "end_date",
      filters.end_date
    );
  }

  if (
    filters.department_id !== undefined &&
    filters.department_id !== null &&
    filters.department_id !== ""
  ) {
    params.set(
      "department_id",
      filters.department_id
    );
  }

  if (
    filters.project_id !== undefined &&
    filters.project_id !== null &&
    filters.project_id !== ""
  ) {
    params.set(
      "project_id",
      filters.project_id
    );
  }

  const queryString = params.toString();

  const endpoint = queryString
    ? `/dashboard/overview?${queryString}`
    : "/dashboard/overview";

  return apiGet(endpoint);
}