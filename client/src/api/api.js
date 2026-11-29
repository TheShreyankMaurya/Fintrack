// All calls to the Express backend go through this file using fetch.
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    let data = null;
    try {
        data = await response.json();
    } catch {
        // Response had no JSON body.
    }

    if (!response.ok) {
        throw new Error(data?.message || `Request failed (${response.status})`);
    }
    return data;
}

const toQuery = (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "")
            query.set(key, value);
    });
    const text = query.toString();
    return text ? `?${text}` : "";
};

export const getDashboard = (month) =>
    request(`/dashboard${toQuery({ month })}`);

export const getExpenses = (params) => request(`/expenses${toQuery(params)}`);
export const getExpense = (id) => request(`/expenses/${id}`);
export const createExpense = (body) =>
    request("/expenses", { method: "POST", body: JSON.stringify(body) });
export const updateExpense = (id, body) =>
    request(`/expenses/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteExpense = (id) =>
    request(`/expenses/${id}`, { method: "DELETE" });

export const getBudgets = (month) => request(`/budgets${toQuery({ month })}`);
export const saveBudget = (category, limit) =>
    request(`/budgets/${category}`, {
        method: "PUT",
        body: JSON.stringify({ limit }),
    });
export const removeBudget = (category) =>
    request(`/budgets/${category}`, { method: "DELETE" });
