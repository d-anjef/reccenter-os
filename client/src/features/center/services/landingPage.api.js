// client/src/features/center/services/landingPage.api.js
// API client for landing page editor

import axiosInstance from '../../../services/axiosInstance'

// ─── Section updates ─────────────────────────────────────────────────────────
export const updateLandingFullApi = (data) =>
  axiosInstance.patch('/centers/current/landing-page', data)

export const updateLandingSectionApi = (section, data) =>
  axiosInstance.patch(`/centers/current/landing-page/${section}`, data)

export const updateVisibilityApi = (visibility) =>
  axiosInstance.patch('/centers/current/landing-page/visibility', visibility)

export const updateSectionOrderApi = (sectionOrder) =>
  axiosInstance.patch('/centers/current/landing-page/order', { sectionOrder })

// ─── Image uploads ───────────────────────────────────────────────────────────
export const uploadLandingImageApi = (folder, file) => {
  const formData = new FormData()
  formData.append('image',  file)
  formData.append('folder', folder)

  return axiosInstance.post('/centers/current/landing-page/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const uploadGalleryImagesApi = (files) => {
  const formData = new FormData()
  files.forEach((file) => formData.append('images', file))

  return axiosInstance.post('/centers/current/landing-page/gallery', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteGalleryImageApi = (index) =>
  axiosInstance.delete(`/centers/current/landing-page/gallery/${index}`)

// ─── Reset ───────────────────────────────────────────────────────────────────
export const resetLandingPageApi = () =>
  axiosInstance.post('/centers/current/landing-page/reset')

// ─── Read current center (for editor initial values) ─────────────────────────
export const getCurrentCenterApi = () =>
  axiosInstance.get('/centers/current')