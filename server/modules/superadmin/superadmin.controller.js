// server/modules/superadmin/superadmin.controller.js

import * as superadminService from "./superadmin.service.js";
import * as subscriptionService from "../subscription/subscription.service.js";

export async function getPlatformOverview(req, res, next) {
  try {
    const data = await superadminService.getPlatformOverview();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getAllCenters(req, res, next) {
  try {
    const { page, limit, status, plan, search } = req.query;
    const data = await superadminService.getAllCenters({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      status,
      plan,
      search,
    });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function getCenterDetail(req, res, next) {
  try {
    const data = await superadminService.getCenterDetail(req.params.centerId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function suspendCenter(req, res, next) {
  try {
    const sub = await subscriptionService.suspendCenter(
      req.params.centerId,
      req.user.userId
    );
    res.json({ success: true, data: sub });
  } catch (err) {
    next(err);
  }
}

export async function reactivateCenter(req, res, next) {
  try {
    const sub = await subscriptionService.reactivateCenter(
      req.params.centerId,
      req.user.userId
    );
    res.json({ success: true, data: sub });
  } catch (err) {
    next(err);
  }
}

export async function changeCenterPlan(req, res, next) {
  try {
    const { plan } = req.body;
    const sub = await subscriptionService.changePlan(
      req.params.centerId,
      plan,
      req.user.userId,
      "superadmin"
    );
    res.json({ success: true, data: sub });
  } catch (err) {
    next(err);
  }
}

export async function impersonateOwner(req, res, next) {
  try {
    const data = await superadminService.generateImpersonationToken(
      req.params.centerId,
      req.user.userId
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const { centerId, page, limit, action } = req.query;
    const data = await superadminService.getAuditLogs({
      centerId,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 50,
      action,
    });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}