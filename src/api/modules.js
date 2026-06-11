import api from "./api";

// Leads API
export const getLeads = () => api.get("/leads");
export const getLead = (id) => api.get(`/leads/${id}`);
export const createLead = (data) => api.post("/leads", data);
export const updateLead = (id, data) => api.put(`/leads/${id}`, data);
export const deleteLead = (id) => api.delete(`/leads/${id}`);

// Tickets API
export const getTickets = () => api.get("/tickets");
export const getTicket = (id) => api.get(`/tickets/${id}`);
export const createTicket = (data) => api.post("/tickets", data);
export const updateTicket = (id, data) => api.put(`/tickets/${id}`, data);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);

// Contacts API
export const getContacts = () => api.get("/contacts");
export const getContact = (id) => api.get(`/contacts/${id}`);
export const createContact = (data) => api.post("/contacts", data);
export const updateContact = (id, data) => api.put(`/contacts/${id}`, data);
export const deleteContact = (id) => api.delete(`/contacts/${id}`);

// Tasks API
export const getTasks = () => api.get("/tasks");
export const getTask = (id) => api.get(`/tasks/${id}`);
export const createTask = (data) => api.post("/tasks", data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// Payments API
export const getPayments = (params = {}) => api.get("/payments", { params });
export const getPayment = (id) => api.get(`/payments/${id}`);
export const createPayment = (data) => api.post("/payments", data);
export const syncPayment = (id) => api.post(`/payments/${id}/sync`);

// Users API
export const getUsers = () => api.get("/users");

// Notes API
export const getNotes = (related_type, related_id) => api.get(`/notes?related_type=${related_type}&related_id=${related_id}`);
export const createNote = (data) => api.post("/notes", data);
export const deleteNote = (id) => api.delete(`/notes/${id}`);
