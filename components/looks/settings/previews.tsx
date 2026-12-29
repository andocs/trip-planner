"use client";

import type { ComponentType } from "react";
import { SectionNav } from "@/components/looks/settings/section-nav";
import { AccountSection } from "@/components/settings/account-section";
import { Appearance } from "@/components/settings/appearance";
import { CategoriesSection } from "@/components/settings/categories-section";
import { DestinationsSection } from "@/components/settings/destinations-section";
import { InviteSection } from "@/components/settings/invite-section";
import { ShareSection } from "@/components/settings/share-section";
import { TravelersSection } from "@/components/settings/travelers-section";
import { TripForm } from "@/components/settings/trip-form";
import { StartOver, TripTools } from "@/components/settings/trip-tools";

/** Previews are inert, so nothing here is ever called. */
const noop = () => {};

/** One preview per built part of this page: it draws that part, reading its pick with useLook("settings"). */
export const previews: Record<string, ComponentType> = {
  header: () => <SectionNav value="trip" onChange={noop} />,
  tripform: () => <TripForm />,
  dest: () => <DestinationsSection limit={3} />,
  budgetcats: () => <CategoriesSection limit={3} />,
  travelers: () => <TravelersSection limit={3} />,
  invite: () => <InviteSection />,
  viewonly: () => <ShareSection />,
  tools: () => <TripTools />,
  startover: () => <StartOver />,
  theme: () => <Appearance />,
  account: () => <AccountSection />,
};
