import type { Metadata } from "next";
import LeaveFlow from "./LeaveFlow";

export const metadata: Metadata = { title: "Leave Something Behind" };

export default function LeavePage() {
  return <LeaveFlow />;
}
