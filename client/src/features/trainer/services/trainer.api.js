// features/trainer/services/trainer.api.js

import axiosInstance from '../../../services/axiosInstance'

// ─── Get all staff for this center ───────────────────────────────────────────
// Backend route: GET /api/users?role=staff
export const getTrainersApi = (params = {}) =>
  axiosInstance.get('/users', {
    params: {
      role : 'staff',   
      limit: 50,
      ...params,       
    },
  })

// ─── Get single staff member ──────────────────────────────────────────────────
export const getTrainerApi = (id) =>
  axiosInstance.get(`/users/${id}`)

// ─── Update staff profile / facilityScope ────────────────────────────────────
export const updateTrainerApi = (id, data) =>
  axiosInstance.patch(`/users/${id}`, data)

// ─── Assign facility scope ────────────────────────────────────────────────────
// Backend: PATCH /api/users/:id  with body { facilityScope: [...] }
export const assignTrainerApi = (id, facilityScope) =>
  axiosInstance.patch(`/users/${id}`, { facilityScope })

// ─── Deactivate staff ─────────────────────────────────────────────────────────
export const deactivateTrainerApi = (id) =>
  axiosInstance.patch(`/users/${id}/deactivate`)

// ─── Reactivate staff ─────────────────────────────────────────────────────────
export const reactivateTrainerApi = (id) =>
  axiosInstance.patch(`/users/${id}/reactivate`)

// ─── Get facilities for assignment dropdown ───────────────────────────────────
export const getFacilitiesForAssignmentApi = () =>
  axiosInstance.get('/facilities', { params: { limit: 100 } })