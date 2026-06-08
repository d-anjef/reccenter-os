// server/modules/domain/domain.controller.js

import * as domainService from "./domain.service.js";

export async function initiate(req, res, next) {
  try {
    const { domain } = req.body;
    if (!domain) return res.status(400).json({ success: false, message: "Domain is required." });

    const record = await domainService.initiateDomainVerification(
      req.centerId,
      domain
    );
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const result = await domainService.checkDomainVerification(req.centerId);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await domainService.removeDomain(req.centerId, req.user.userId);
    res.json({ success: true, message: "Domain removed." });
  } catch (err) {
    next(err);
  }
}

export async function getStatus(req, res, next) {
  try {
    const record = await domainService.getDomainForCenter(req.centerId);
    res.json({ success: true, data: record || null });
  } catch (err) {
    next(err);
  }
}