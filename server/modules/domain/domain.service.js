// server/modules/domain/domain.service.js

import dns from "dns/promises";
import crypto from "crypto";
import Domain from "./domain.model.js";
import AuditLog from "../audit/audit.model.js";
import { getSubscription } from "../subscription/subscription.service.js";

export async function initiateDomainVerification(centerId, domain) {
  const sub = await getSubscription(centerId);
  if (!sub?.limits?.customDomain) {
    throw new Error("Custom domain requires Pro or Enterprise plan.");
  }

  const token = `rec-center-verify=${crypto.randomBytes(16).toString("hex")}`;

  const existing = await Domain.findOne({ centerId });
  if (existing) {
    existing.domain = domain.toLowerCase().trim();
    existing.verificationToken = token;
    existing.status = "pending";
    existing.verifiedAt = undefined;
    existing.failReason = undefined;
    await existing.save();
    return existing;
  }

  return Domain.create({
    centerId,
    domain: domain.toLowerCase().trim(),
    verificationToken: token,
    status: "pending",
  });
}

export async function checkDomainVerification(centerId) {
  const record = await Domain.findOne({ centerId });
  if (!record) throw new Error("No domain setup found for this center.");

  const now = new Date();
  record.lastCheckedAt = now;

  try {
    const txtRecords = await dns.resolveTxt(record.domain);
    const flat = txtRecords.flat().join(" ");

    if (flat.includes(record.verificationToken)) {
      record.status = "verified";
      record.verifiedAt = now;
      record.failReason = undefined;
      await record.save();

      await AuditLog.create({
        centerId,
        actor: { role: "system" },
        action: "DOMAIN_VERIFIED",
        target: "Domain",
        targetId: record._id,
        metadata: { domain: record.domain },
      });

      return { verified: true, record };
    } else {
      record.status = "failed";
      record.failReason = "TXT record found but token does not match.";
      await record.save();
      return { verified: false, record };
    }
  } catch (err) {
    record.status = "failed";
    record.failReason = `DNS lookup failed: ${err.message}`;
    await record.save();
    return { verified: false, record };
  }
}

export async function removeDomain(centerId, actorId) {
  const record = await Domain.findOne({ centerId });
  if (!record) throw new Error("No domain found.");

  await AuditLog.create({
    centerId,
    actor: { userId: actorId, role: "owner" },
    action: "DOMAIN_REMOVED",
    target: "Domain",
    targetId: record._id,
    metadata: { domain: record.domain },
  });

  await record.deleteOne();
}

export async function getDomainByHost(host) {
  return Domain.findOne({ domain: host, status: "verified" });
}

export async function getDomainForCenter(centerId) {
  return Domain.findOne({ centerId });
}