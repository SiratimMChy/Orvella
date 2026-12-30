import React from "react";
import PolicyPageLayout from "@/components/legal/PolicyPageLayout";
import { PRIVACY_POLICY_SECTIONS } from "@/data/privacyPolicyData";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Understand what personal information Orvella collects, how payments and accounts are protected, and how to manage your data.",
};

const PrivacyPolicyPage = () => (
  <PolicyPageLayout
    activePath="/privacy"
    badge="Data & Security"
    titlePrefix="Privacy"
    titleAccent="Policy"
    subtitle="How Orvella collects, protects, and uses your personal details across shopping, accounts, payments, and customer support."
    lastUpdated="December 2026"
    sections={PRIVACY_POLICY_SECTIONS}
  />
);

export default PrivacyPolicyPage;
