# Feature audit

Baseline: `cc514d0` (`v2.0.1`), audited 30 December 2026 with synthetic demo data.

`FEATURE_STATUS.md` marks everything "PUSHED", which only means it was committed. This audit records what has been checked.

## How the statuses were decided

- **implemented and verified**: opened in a real browser with demo data and seen to work. Given now only to features that are views of data; nothing had to be submitted.
- **implemented but unverified**: the page opens and its PHPUnit test passes, but the action itself (saving, sending, revoking) has not yet been carried out in a browser.
- **partial**: works in part. The note says what is absent.
- **demonstration-only**: works, but on data too limited for real use.
- **missing**: not found. No feature has this status.

## Evidence

- All seven demo accounts signed in. Every menu link of every role was opened, plus the public pages: 107 pages, no server errors, no script errors, no horizontal overflow at 390 or 1440px.
- 283 other links found on those pages were fetched while signed in as the role that saw them. None failed.
- PHPUnit: 332 tests, 1,748 assertions, all passing. JavaScript: 4 of 4. PHPStan, lint, runtime check and `composer audit`: clean.

## Features

| # | Feature | Route | Controller | Service | Tables | Test | Status | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Patient dashboard | `/patient` | PatientController | PatientPlatformService | patients, test_requests, appointments | PatientPlatformTest, UserJourneysTest | implemented and verified |  |
| 2 | Health passport | `/patient/passport` | PatientPortalController | PatientPlatformService | health_profiles, immunisations | PatientPlatformTest::testPassportValidatesAndSaves | implemented but unverified |  |
| 3 | Family profiles | `/patient/family`, `?for=` on every patient page | PatientPortalController | PatientPlatformService | patients | PatientPlatformTest::testFamilyProfilesAreScopedToTheirHolder | implemented but unverified |  |
| 4 | Appointments | `/patient/appointments`, `/admin/appointments` | PatientPortalController, AdminCareController | AppointmentService | appointments, facilities | PatientPlatformTest::testAppointmentBookingRulesAndCalendar, testCancellationNoticeAndStaffTransitions | implemented but unverified |  |
| 5 | Calendar | `/patient/appointments?view=calendar`, `/admin/appointments` | PatientPortalController | AppointmentService | appointments | PatientPlatformTest::testAppointmentBookingRulesAndCalendar | implemented but unverified |  |
| 6 | QR health ID (revocable) | `/patient/health-id`, public `/h/{token}` | PatientPortalController, HealthCardController | HealthIdService | health_id_tokens | PatientPlatformTest::testQrHealthIdOpensCardUntilRevoked | implemented but unverified |  |
| 7 | Encrypted document vault | `/patient/documents` | PatientPortalController | DocumentVaultService | patient_documents | PatientPlatformTest::testDocumentVaultEncryptsAndScopesFiles | implemented but unverified |  |
| 8 | Emergency contacts | `/patient/contacts` | PatientPortalController | PatientPlatformService | emergency_contacts | PatientPlatformTest::testEmergencyContactsKeepExactlyOnePrimary | implemented but unverified |  |
| 9 | Health timeline | `/patient/timeline` | PatientPortalController | PatientPlatformService | test_requests, appointments, immunisations | PatientPlatformTest::testTimelineFeedbackAndDashboard | implemented and verified |  |
| 10 | Feedback | `/patient/feedback`, `/admin/feedback` | PatientPortalController, AdminCareController | PatientPlatformService | patient_feedback | PatientPlatformTest::testTimelineFeedbackAndDashboard | implemented but unverified |  |
| 11 | Multi-test orders | `/lab/orders`, `/lab/orders/new`, `/lab/orders/{id}` | LabController | LaboratoryService | lab_orders, lab_order_items | LaboratoryTest::testOrderCreationThroughTheFormAndAnalytics, testCatalogueLoadsOnceAndBarcodesCarryACheckDigit | implemented but unverified |  |
| 12 | Inventory | `/lab/inventory`, `/lab/inventory/{id}` | LabController | LabResourcesService | lab_inventory_items, _lots, _movements | LaboratoryTest::testInventoryUsesEarliestExpiryAndNeverExpiredStock | implemented but unverified |  |
| 13 | Sample lifecycle | `/lab/samples`, `/lab/samples/{id}` | LabController | LaboratoryService | lab_samples, lab_sample_events | LaboratoryTest::testRejectionRecollectionAndNotReportable | implemented but unverified |  |
| 14 | Barcode scanning | `/lab/scan` (scanner, typed or camera), `/lab/samples/{id}/label` | LabController | LaboratoryService | lab_samples | LaboratoryTest::testCatalogueLoadsOnceAndBarcodesCarryACheckDigit, testLabRoutesEnforceRoleAndPermission | implemented but unverified |  |
| 15 | Equipment | `/lab/equipment`, `/lab/equipment/{id}` | LabController | LabResourcesService | lab_equipment, lab_equipment_logs | LaboratoryTest::testEquipmentCalibrationAndQcFailure | implemented but unverified |  |
| 16 | Result validation against reference ranges | `/lab/catalogue`, `/lab/catalogue/{id}` | LabController | LaboratoryService | lab_reference_ranges | LaboratoryTest::testRangeResolutionAndFlags, testRangeEditorValidatesLimits | implemented but unverified |  |
| 17 | Verification workflow | `/lab/verify`, `/lab/items/{id}/verify` | LabController | LaboratoryService | lab_order_items | LaboratoryTest::testFullWorkflowWithTwoPersonVerificationAndRelease | implemented but unverified |  |
| 18 | Rejections | sample rejection, send-back, not reportable | LabController | LaboratoryService | lab_samples, lab_order_items | LaboratoryTest::testRejectionRecollectionAndNotReportable, testNotReportableItemsSettleTheOrderAndReleaseNeedsAResult | implemented but unverified |  |
| 19 | Workload | `/lab` | LabController | LabAnalyticsService | lab_orders, lab_order_items | LaboratoryTest::testOrderCreationThroughTheFormAndAnalytics | implemented and verified |  |
| 20 | Performance analytics | `/lab/performance` | LabController | LabAnalyticsService | lab_orders, lab_samples | LaboratoryTest::testOrderCreationThroughTheFormAndAnalytics | implemented and verified |  |
| 21 | Surveillance | `/surveillance` | SurveillanceController | SurveillanceService | surveillance_records, test_results, lab_order_items | SurveillanceTest::testCountsCombineWorkflowLaboratoryAndImports | implemented and verified |  |
| 22 | Geographic mapping | `/surveillance/map` (state tile map) | SurveillanceController | SurveillanceService | states, surveillance_records | SurveillanceTest::testCountsCombineWorkflowLaboratoryAndImports | implemented and verified |  |
| 23 | Outbreak threshold alerts | `/surveillance/alerts`, `bin/surveillance-check.php` | SurveillanceController | OutbreakService | surveillance_thresholds, outbreak_alerts | SurveillanceTest::testOutbreakRulesRaiseOnceAndNeedANoteToClose | implemented but unverified |  |
| 24 | Trend estimates with uncertainty | `/surveillance/trends` | SurveillanceController | SurveillanceService, Support\Stats | surveillance_records | SurveillanceTest::testStatisticsHelpers | implemented and verified |  |
| 25 | Demographics | `/surveillance/demographics` | SurveillanceController | SurveillanceService | patients, surveillance_records | SurveillanceTest::testCountsCombineWorkflowLaboratoryAndImports, testScreensExportsAndAccess | implemented and verified |  |
| 26 | Seasonal analysis | `/surveillance/trends` (monthly table) | SurveillanceController | SurveillanceService | surveillance_records | SurveillanceTest::testScreensExportsAndAccess | implemented and verified |  |
| 27 | Facility comparison | `/surveillance/facilities` | SurveillanceController | SurveillanceService | facilities, surveillance_records | SurveillanceTest::testScreensExportsAndAccess | implemented and verified |  |
| 28 | CSV/JSON importer | `/surveillance/imports` | SurveillanceController | SurveillanceImportService | surveillance_imports, surveillance_records | SurveillanceTest::testImporterValidatesPreviewsCommitsReplacesAndRollsBack, testFilesThatAreNotTabularAreRefused | implemented but unverified |  |
| 29 | PDF/CSV reports | `/surveillance/reports`, `/surveillance/reports/export` | SurveillanceController | SurveillanceService, Support\PdfDocument | surveillance_records | SurveillanceTest::testScreensExportsAndAccess, testPdfEscapesTextAndPaginates | implemented but unverified |  |
| 30 | Data quality | `/surveillance/quality` | SurveillanceController | SurveillanceService | surveillance_imports, surveillance_records | SurveillanceTest::testScreensExportsAndAccess | implemented and verified |  |
| 31 | Email | `MAIL_DRIVER=smtp`, `bin/notify-worker.php` | AccountController | DeliveryService, SmtpTransport | notification_deliveries | NotificationChannelsTest::testNothingLeavesTheAppUntilTheUserOptsIn, testSmtpMessageIsSafeAndEncoded | partial | Works with the local outbox. Live SMTP has never been tried: no credentials. |
| 32 | SMS | `SMS_DRIVER=twilio` | AccountController | DeliveryService, Channels | notification_deliveries | NotificationChannelsTest::testTwilioSmsAndWhatsAppWithRetries | partial | Needs a Twilio account; nothing has been sent live. |
| 33 | WhatsApp | `WHATSAPP_DRIVER=twilio` | AccountController | DeliveryService, Channels | notification_deliveries | NotificationChannelsTest::testTwilioSmsAndWhatsAppWithRetries | partial | Needs a Twilio WhatsApp sender; nothing has been sent live. |
| 34 | Real-time updates (SSE or polling) | `/api/notifications/stream` (SSE), `/api/notifications` (polling fallback) | NotificationController | NotificationService | notifications | NotificationChannelsTest::testEventStreamReportsUnreadAndNewSinceLastId | implemented but unverified |  |
| 35 | Preferences | `/account/preferences` | AccountController | DeliveryService | notification_preferences | NotificationChannelsTest::testNothingLeavesTheAppUntilTheUserOptsIn | implemented but unverified |  |
| 36 | Reminders | `bin/notify-worker.php` | bin/notify-worker.php | DeliveryService, AppointmentService | appointments, notifications | PatientPlatformTest::testAppointmentBookingRulesAndCalendar | implemented but unverified |  |
| 37 | Broadcast | `/admin/broadcasts` | AdminBroadcastController | BroadcastService | broadcasts, notifications | NotificationChannelsTest::testBroadcastReachesItsAudienceOnly | implemented but unverified |  |
| 38 | EN/HI/MR translations | `/locale`, `/account/preferences` | PublicController, AccountController | Support\Lang | users.locale, lang/*.php | NotificationChannelsTest::testLanguageAndAccessibilityPreferences | partial | Covers the shell, navigation, patient overview and preferences only. |
| 39 | Granular RBAC | `/admin/roles`, `/admin/users/{id}/permissions`, `perm:` middleware | AdminGovernanceController | GovernanceService, Auth\Permissions | role_permissions, user_permissions | AdministrationTest::testRoleMatrixAndUserOverridesChangeAccess, NavigationAndPermissionsTest | implemented but unverified |  |
| 40 | Multi-facility | `/admin/facilities`, `/admin/facilities/{id}` | AdminGovernanceController | GovernanceService | facilities, user_facilities | AdministrationTest::testFacilitiesStaffAndLabOrdersFollowTheHomeFacility | implemented but unverified |  |
| 41 | Audit analytics | `/admin/audit/analytics` | AdminGovernanceController | AuditLog | audit_events | AdministrationTest::testSystemHealthSearchAndAuditAnalytics | implemented and verified |  |
| 42 | Staff scheduling | `/admin/schedule`, `/staff/schedule` | WorkspaceController | ScheduleService | staff_shifts | AdministrationTest::testShiftsRefuseOverlapsAndSpanMidnight | implemented but unverified |  |
| 43 | Backups | `/admin/backups`, `bin/backup.php`, `bin/backup-restore.php` | AdminGovernanceController | BackupService | backups | AdministrationTest::testBackupsAreEncryptedVerifiedAndRestorable | implemented but unverified |  |
| 44 | Health monitoring | `/admin/system`, public `/api/health` | AdminGovernanceController | SystemHealthService | schema_migrations, notification_deliveries | AdministrationTest::testSystemHealthSearchAndAuditAnalytics | implemented and verified |  |
| 45 | Search | `/search` | WorkspaceController | SearchService | patients, test_requests, lab_samples and others | AdministrationTest::testSystemHealthSearchAndAuditAnalytics | implemented but unverified |  |
| 46 | TOTP two-factor authentication | `/account/security`, `/login/verify` | SecurityController, AuthController | AccountSecurityService, Auth\Totp | user_two_factor | SecurityFeaturesTest::testTotpMatchesRfc6238, testTwoStepSignInWithReplayProtectionAndRecoveryCodes | implemented but unverified |  |
| 47 | Session dashboard | `/account/security` (sessions) | SecurityController | AccountSecurityService | user_sessions | SecurityFeaturesTest::testSessionsCanBeEndedRemotelyAndNewDevicesRaiseAnAlert | implemented but unverified |  |
| 48 | Encrypted storage | vault files, TOTP secrets, backups (`src/Support/Crypto.php`) | (library) | Support\Crypto | patient_documents, user_two_factor, backups | SecurityFeaturesTest::testEncryptionIsBoundToItsPurposeAndDetectsTampering, PatientPlatformTest, AdministrationTest | implemented but unverified |  |
| 49 | Retention and deletion | `/admin/retention`, `/account/security` (deletion), `bin/retention.php` | SecurityController | RetentionService | app_settings, deletion_requests | SecurityFeaturesTest::testRetentionPurgesOperationalRecordsOnly, testDeletionRemovesPersonalContentAndKeepsClinicalRecords | implemented but unverified |  |
| 50 | Security alerts | notifications of type `security` | AuthController | AccountSecurityService, NotificationService | user_sessions, notifications | SecurityFeaturesTest::testSessionsCanBeEndedRemotelyAndNewDevicesRaiseAnAlert, testRepeatedFailedSignInsWarnTheAccountOwner | implemented but unverified |  |
| 51 | AI assistant (configurable provider) | `/patient/assistant` | CareToolsController | AssistantService | assistant_messages | AdvancedFeaturesTest::testAssistantScreensEmergenciesAndUsesTheConfiguredProvider, testAssistantProviderFailureAndRefusalAreHandled | partial | Emergency screening works; answers need a provider and key. |
| 52 | Drug interaction reference | `/patient/medicines` | CareToolsController | ClinicalReferenceService | (reference list in code) | AdvancedFeaturesTest::testMedicineCheckerAndTriageRules | demonstration-only | A short built-in list, not a clinical interaction database. |
| 53 | Teleconsultation | teleconsultation appointments with private Jitsi rooms (`TELECONSULT_BASE_URL`) | PatientPortalController | AppointmentService | appointments | PatientPlatformTest::testAppointmentBookingRulesAndCalendar | implemented but unverified |  |
| 54 | Triage questionnaire | `/patient/triage` | CareToolsController | ClinicalReferenceService | triage_assessments | AdvancedFeaturesTest::testMedicineCheckerAndTriageRules | implemented but unverified |  |
| 55 | Alert engine | `/admin/alert-rules` | PlatformController | AlertEngine | alert_rules, alert_rule_hits | AdvancedFeaturesTest::testAlertRulesFireOnMatchingEventsOnly | implemented but unverified |  |
| 56 | Report verification tokens | `/verify`, `/verify/{code}`, codes on printed reports | PlatformController | ReportVerificationService | report_verifications | AdvancedFeaturesTest::testReportVerificationCodes | implemented but unverified |  |
| 57 | FHIR resources | `/fhir/r4/metadata`, `Patient`, `Observation`, `DiagnosticReport` | OpenApiController | FhirService | patients, lab_orders, test_results | AdvancedFeaturesTest::testApiKeysScopesAndFhirResources | implemented but unverified |  |
| 58 | Offline portal | `/sw.js`, `/manifest.webmanifest`, `/offline` | PlatformController | public/assets/js/sw.js | (browser cache) | AdvancedFeaturesTest::testOfflinePortalFilesAndAdminScreens | implemented but unverified |  |
| 59 | Accessibility mode | `/account/preferences` | AccountController | PatientService | users.accessibility_mode | NotificationChannelsTest::testLanguageAndAccessibilityPreferences | implemented but unverified |  |
| 60 | Public versioned API | `/api/v1/*`, `/admin/api-keys`, `/developers` | OpenApiController, PlatformController | ApiKeyService | api_keys | AdvancedFeaturesTest::testApiKeysScopesAndFhirResources | implemented but unverified |  |

## Totals

- implemented and verified: 13
- implemented but unverified: 41
- partial: 5
- demonstration-only: 1
- missing: 0

## 3D component

None exists in the repository at `cc514d0`, in its branches or stashes, or in the other local copies searched. The sample tube now being built for the landing page is the first.
