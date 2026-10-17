import { T } from "@/features/i18n/translated-text"
import { lazy, Suspense, type ReactNode } from "react"
import { createBrowserRouter, Navigate, useParams } from "react-router-dom"
import { AppShell } from "@/components/layout/app-shell"
import { PublicLayout } from "@/components/layout/public-layout"
import { RouteError } from "@/components/feedback/route-error"
import { AnonymousOnly, RequireAuth, RequirePlatformAdmin } from "@/features/auth/components/route-guards"

/* eslint-disable react-refresh/only-export-components -- router modules intentionally compose lazy page components */
const FoundationPage = lazy(() => import("@/pages/foundation-page").then((module) => ({ default: module.FoundationPage })))
const LoginPage = lazy(() => import("@/features/auth/pages/login-page").then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import("@/features/auth/pages/register-page").then((module) => ({ default: module.RegisterPage })))
const RegistrationChoicePage = lazy(() => import("@/features/auth/pages/registration-choice-page").then((module) => ({ default: module.RegistrationChoicePage })))
const VerifyEmailPage = lazy(() => import("@/features/auth/pages/verify-email-page").then((module) => ({ default: module.VerifyEmailPage })))
const DashboardPage = lazy(() => import("@/features/dashboard/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })))
const ProfilePage = lazy(() => import("@/features/profile/pages/profile-page").then((module) => ({ default: module.ProfilePage })))
const ApplicationsPage = lazy(() => import("@/features/applications/pages/applications-page").then((module) => ({ default: module.ApplicationsPage })))
const ApplicationDetailPage = lazy(() => import("@/features/applications/pages/application-detail-page").then((module) => ({ default: module.ApplicationDetailPage })))
const ApplicationWizardPage = lazy(() => import("@/features/applications/pages/application-wizard-page").then((module) => ({ default: module.ApplicationWizardPage })))
const PlatformDashboardPage = lazy(() => import("@/features/platform/pages/platform-dashboard-page").then((module) => ({ default: module.PlatformDashboardPage })))
const PlatformApplicationsPage = lazy(() => import("@/features/platform/pages/platform-applications-page").then((module) => ({ default: module.PlatformApplicationsPage })))
const PlatformApplicationReviewPage = lazy(() => import("@/features/platform/pages/platform-application-review-page").then((module) => ({ default: module.PlatformApplicationReviewPage })))
const PlatformOrganizationsPage = lazy(() => import("@/features/platform/pages/platform-organizations-page").then((module) => ({ default: module.PlatformOrganizationsPage })))
const OrganizationsPage = lazy(() => import("@/features/organizations/pages/organizations-page").then((module) => ({ default: module.OrganizationsPage })))
const OrganizationWorkspaceLayout = lazy(() => import("@/features/organizations/components/organization-workspace-layout").then((module) => ({ default: module.OrganizationWorkspaceLayout })))
const OrganizationOverviewPage = lazy(() => import("@/features/organizations/pages/organization-overview-page").then((module) => ({ default: module.OrganizationOverviewPage })))
const OrganizationSettingsPage = lazy(() => import("@/features/organizations/pages/organization-settings-page").then((module) => ({ default: module.OrganizationSettingsPage })))
const OrganizationMembersPage = lazy(() => import("@/features/organizations/pages/organization-members-page").then((module) => ({ default: module.OrganizationMembersPage })))
const OrganizationInvitationsPage = lazy(() => import("@/features/organizations/pages/organization-invitations-page").then((module) => ({ default: module.OrganizationInvitationsPage })))
const OrganizationAuditPage = lazy(() => import("@/features/organizations/pages/organization-audit-page").then((module) => ({ default: module.OrganizationAuditPage })))
const InvitationAcceptancePage = lazy(() => import("@/features/organizations/pages/invitation-acceptance-page").then((module) => ({ default: module.InvitationAcceptancePage })))
const NotificationsPage = lazy(() => import("@/features/notifications/pages/notifications-page").then((module) => ({ default: module.NotificationsPage })))
const CompetitionsPage = lazy(() => import("@/features/competitions/pages/competitions-page").then((module) => ({ default: module.CompetitionsPage })))
const CompetitionFormPage = lazy(() => import("@/features/competitions/pages/competition-form-page").then((module) => ({ default: module.CompetitionFormPage })))
const CompetitionDetailPage = lazy(() => import("@/features/competitions/pages/competition-detail-page").then((module) => ({ default: module.CompetitionDetailPage })))
const MyParticipantsPage = lazy(() => import("@/features/participants/pages/my-participants-page").then((module) => ({ default: module.MyParticipantsPage })))
const ParticipantRegistrationPage = lazy(() => import("@/features/participants/pages/participant-registration-page").then((module) => ({ default: module.ParticipantRegistrationPage })))
const ParticipantDetailPage = lazy(() => import("@/features/participants/pages/participant-detail-page").then((module) => ({ default: module.ParticipantDetailPage })))
const OrganizationResourcesPage = lazy(() => import("@/features/resources/pages/organization-resources-page").then((module) => ({ default: module.OrganizationResourcesPage })))
const PublicCompetitionsPage = lazy(() => import("@/features/public-competitions/pages/public-competitions-page").then((module) => ({ default: module.PublicCompetitionsPage })))
const PublicCompetitionDetailPage = lazy(() => import("@/features/public-competitions/pages/public-competition-detail-page").then((module) => ({ default: module.PublicCompetitionDetailPage })))
const GuestRegistrationPage = lazy(() => import("@/features/public-competitions/pages/guest-registration-page").then((module) => ({ default: module.GuestRegistrationPage })))
const GuestRegistrationStatusPage = lazy(() => import("@/features/public-competitions/pages/guest-registration-status-page").then((module) => ({ default: module.GuestRegistrationStatusPage })))

function deferred(element: ReactNode) {
  return <Suspense fallback={<div className="p-8 text-sm text-muted-foreground" role="status"><T>Loading page…</T></div>}>{element}</Suspense>
}

function LegacyInvitationRedirect() {
  const { token = "" } = useParams()
  return <Navigate replace to={`/invitations/accept?token=${encodeURIComponent(token)}`} />
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: deferred(<FoundationPage />) },
      { path: "competitions", element: deferred(<PublicCompetitionsPage />) },
      { path: "competitions/:slug", element: deferred(<PublicCompetitionDetailPage />) },
      { path: "competitions/:slug/apply", element: deferred(<GuestRegistrationPage />) },
      { path: "competitions/:slug/guest-registration", element: deferred(<GuestRegistrationStatusPage />) },
      { path: "invitations/accept", element: deferred(<InvitationAcceptancePage />) },
      { path: "invite/:token", element: <LegacyInvitationRedirect /> },
      {
        element: <AnonymousOnly />,
        children: [
          { path: "login", element: deferred(<LoginPage />) },
          { path: "register", element: deferred(<RegistrationChoicePage />) },
          { path: "register/individual", element: deferred(<RegisterPage />) },
          { path: "register/organization", element: deferred(<RegisterPage organizationIntent />) },
          { path: "verify-email", element: deferred(<VerifyEmailPage />) },
        ],
      },
    ],
  },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [{
      element: <AppShell />,
      children: [
        { path: "dashboard", element: deferred(<DashboardPage />) },
        { path: "profile", element: deferred(<ProfilePage />) },
        { path: "applications", element: deferred(<ApplicationsPage />) },
        { path: "applications/new", element: deferred(<ApplicationWizardPage />) },
        { path: "applications/:id", element: deferred(<ApplicationDetailPage />) },
        { path: "applications/:id/edit", element: deferred(<ApplicationWizardPage />) },
        { path: "organizations", element: deferred(<OrganizationsPage />) },
        { path: "organizations/:organizationId", element: deferred(<OrganizationWorkspaceLayout />), children: [
          { index: true, element: deferred(<OrganizationOverviewPage />) },
          { path: "competitions", element: deferred(<CompetitionsPage />) },
          { path: "competitions/new", element: deferred(<CompetitionFormPage />) },
          { path: "competitions/:competitionId", element: deferred(<CompetitionDetailPage />) },
          { path: "competitions/:competitionId/edit", element: deferred(<CompetitionFormPage />) },
          { path: "resources", element: deferred(<OrganizationResourcesPage />) },
          { path: "settings", element: deferred(<OrganizationSettingsPage />) },
          { path: "members", element: deferred(<OrganizationMembersPage />) },
          { path: "invitations", element: deferred(<OrganizationInvitationsPage />) },
          { path: "audit", element: deferred(<OrganizationAuditPage />) },
        ] },
        { path: "notifications", element: deferred(<NotificationsPage />) },
        { path: "participants", element: deferred(<MyParticipantsPage />) },
        { path: "competitions/:competitionId/register", element: deferred(<ParticipantRegistrationPage />) },
        { path: "competitions/:competitionId/participants/:participantId", element: deferred(<ParticipantDetailPage />) },
        {
          element: <RequirePlatformAdmin />,
          children: [
            { path: "platform", element: deferred(<PlatformDashboardPage />) },
            { path: "platform/applications", element: deferred(<PlatformApplicationsPage />) },
            { path: "platform/applications/:id", element: deferred(<PlatformApplicationReviewPage />) },
            { path: "platform/organizations", element: deferred(<PlatformOrganizationsPage />) },
          ],
        },
      ],
    }],
  },
  { path: "*", element: <RouteError /> },
])
