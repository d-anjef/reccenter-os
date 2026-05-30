import axiosInstance from '../../../services/axiosInstance'

export const getPaymentsApi = (params) =>
  axiosInstance.get('/payments', { params })

export const getPaymentApi = (id) =>
  axiosInstance.get('/payments/' + id)

export const initiateEsewaApi = (data) =>
  axiosInstance.post('/payments/esewa/initiate', data)

export const verifyEsewaApi = (data) =>
  axiosInstance.post('/payments/esewa/verify', data)

export const initiateKhaltiApi = (data) =>
  axiosInstance.post('/payments/khalti/initiate', data)

export const verifyKhaltiApi = (data) =>
  axiosInstance.post('/payments/khalti/verify', data)

export const confirmCashApi = (id, data) =>
  axiosInstance.patch('/payments/cash/' + id + '/confirm', data)

export const applyPromoApi = (data) =>
  axiosInstance.post('/payments/apply-promo', data)

export const markRefundedApi = (id) =>
  axiosInstance.patch('/payments/' + id + '/mark-refunded')