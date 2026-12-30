import React from "react";
import PolicyPageLayout from "@/components/legal/PolicyPageLayout";
import { TERMS_SECTIONS } from "@/data/termsData";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Read the terms governing accounts, pricing, shipping, discounts, payments, returns, and website use on Orvella.",
};

const TermsPage = () => (
  <PolicyPageLayout
    activePath="/terms"
    badge="Legal Terms"
    titlePrefix="Terms &"
    titleAccent="Conditions"
    subtitle="The essential terms covering accounts, pricing, shipping, payments, intellectual property, and responsible use of Orvella."
    lastUpdated="December 2026"
    sections={TERMS_SECTIONS}
  />
);

export default TermsPage;
