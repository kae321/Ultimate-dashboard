import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// System State
export const getSystemState = () => api.get('/system/state');
export const updateSystemMode = (mode) => api.put(`/system/mode/${mode}`);
export const updateDistressLevel = (level) => api.put(`/system/distress/${level}`);

// Dashboard
export const getDashboardOverview = () => api.get('/dashboard/overview');

// Webhooks
export const getWebhooks = () => api.get('/webhooks');
export const createWebhook = (data) => api.post('/webhooks', data);
export const updateWebhook = (id, data) => api.put(`/webhooks/${id}`, data);
export const deleteWebhook = (id) => api.delete(`/webhooks/${id}`);

// Finance
export const getFinanceEntries = () => api.get('/finance');
export const createFinanceEntry = (data) => api.post('/finance', data);
export const updateFinanceEntry = (id, data) => api.put(`/finance/${id}`, data);
export const deleteFinanceEntry = (id) => api.delete(`/finance/${id}`);

// Habits
export const getHabits = () => api.get('/habits');
export const createHabit = (data) => api.post('/habits', data);
export const updateHabit = (id, data) => api.put(`/habits/${id}`, data);
export const logHabitCompletion = (id, completed = true, notes = null) => 
  api.post(`/habits/${id}/log?completed=${completed}${notes ? `&notes=${notes}` : ''}`);
export const deleteHabit = (id) => api.delete(`/habits/${id}`);

// Startups
export const getStartups = () => api.get('/startups');
export const createStartup = (data) => api.post('/startups', data);
export const updateStartup = (id, data) => api.put(`/startups/${id}`, data);
export const updateStartupDecision = (id, decision) => api.put(`/startups/${id}/decision/${decision}`);
export const deleteStartup = (id) => api.delete(`/startups/${id}`);

// Work KPIs
export const getWorkKPIs = () => api.get('/work-kpis');
export const createWorkKPI = (data) => api.post('/work-kpis', data);
export const updateWorkKPI = (id, data) => api.put(`/work-kpis/${id}`, data);
export const deleteWorkKPI = (id) => api.delete(`/work-kpis/${id}`);

// Tasks
export const getTasks = () => api.get('/tasks');
export const createTask = (data) => api.post('/tasks', data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const updateTaskStatus = (id, status) => api.put(`/tasks/${id}/status/${status}`);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// Projects
export const getProjects = () => api.get('/projects');
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);

// Council Logs
export const getCouncilLogs = () => api.get('/council-logs');
export const createCouncilLog = (data) => api.post('/council-logs', null, { params: data });
export const updateCouncilDecision = (id, decision, userOverride = false) => 
  api.put(`/council-logs/${id}/decision/${decision}?user_override=${userOverride}`);

// Clones
export const getClones = () => api.get('/clones');
export const createClone = (data) => api.post('/clones', data);
export const toggleClone = (id) => api.put(`/clones/${id}/toggle`);
export const deleteClone = (id) => api.delete(`/clones/${id}`);

// Recommendations
export const getRecommendations = () => api.get('/recommendations');
export const createRecommendation = (data) => api.post('/recommendations', null, { params: data });
export const updateRecommendationStatus = (id, status) => api.put(`/recommendations/${id}/status/${status}`);

// Learning
export const getLearningItems = (category) => api.get('/learning', { params: category ? { category } : {} });
export const createLearningItem = (data) => api.post('/learning', data);
export const updateLearningItem = (id, data) => api.put(`/learning/${id}`, data);
export const deleteLearningItem = (id) => api.delete(`/learning/${id}`);
export const syncLearningFromSheets = (items) => api.post('/learning/sync', items);

// Startup Status
export const updateStartupStatus = (id, status) => api.put(`/startups/${id}/status/${status}`);

export default api;
