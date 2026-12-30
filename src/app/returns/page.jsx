import React from "react";
import PolicyPageLayout from "@/components/legal/PolicyPageLayout";
import { RETURN_HIGHLIGHTS, RETURN_POLICY_SECTIONS } from "@/data/returnPolicyData";

export const metadata = {
  title: "Return Policy",
  description:
    "Learn about Orvella's 7-day return window, free size exchanges, damaged-item claims, refund timelines, and order cancellations.",
};

const ReturnPolicyPage = () => (
  <PolicyPageLayout
    activePath="/returns"
    badge="Returns & Exchanges"
    titlePrefix="Return"
    titleAccent="Policy"
    subtitle="Clear, straightforward guidelines for returns, free size exchanges, damaged items, refunds, and cancellations at Orvella."
    lastUpdated="December 2026"
    highlights={RETURN_HIGHLIGHTS}
    sections={RETURN_POLICY_SECTIONS}
  />
);

export default ReturnPolicyPage;
