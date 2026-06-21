// === ACCENIFY IAM — DATA LAYER (localStorage) ===
// Honest, realistic small-business case studies for a startup consultancy.

const CASE_KEY     = 'accenify_cases';
const SETTINGS_KEY = 'accenify_settings';

const DEFAULT_CASES = [
  {
    id: 'case-001',
    title: 'Regional CPA Firm Locks Down Client Data with MFA & Conditional Access',
    partner: 'Regional Accounting Firm (anonymized)',
    industry: 'Financial Services',
    platform: 'Microsoft Entra ID',
    summary: 'A 120-person CPA firm had zero MFA enforcement and shared credentials across client portals. Accenify IAM deployed Conditional Access and phishing-resistant MFA in four weeks.',
    challenge: 'The firm was storing sensitive client financial data across shared mailboxes and a legacy portal with no MFA. A phishing incident had already compromised one partner account. Their cyber insurer was threatening a premium increase unless controls improved within 60 days.',
    approach: 'Accenify IAM conducted a rapid access audit, cleaned up stale accounts in Active Directory, deployed Microsoft Entra ID Conditional Access policies, and rolled out Microsoft Authenticator to all 120 staff with same-day helpdesk support. Legacy shared accounts were eliminated and replaced with service principals.',
    outcome: 'MFA live for all 120 staff in 4 weeks',
    outcomes: [
      'MFA enforced across all 120 users within 4 weeks',
      'Cyber insurance renewal passed — premium held flat',
      'All shared credentials eliminated and replaced',
      'Conditional Access blocking sign-ins from outside approved locations',
      'Zero phishing-related incidents in the 6 months following deployment'
    ],
    services: ['MFA', 'Microsoft Entra', 'Conditional Access', 'SSO']
  },
  {
    id: 'case-002',
    title: 'Healthcare Staffing Company Achieves HIPAA-Ready Access Controls',
    partner: 'Healthcare Staffing Company (anonymized)',
    industry: 'Healthcare',
    platform: 'Okta Workforce Identity',
    summary: 'A 200-person healthcare staffing firm needed HIPAA-compliant access controls before onboarding a major hospital network client. Accenify IAM delivered an Okta SSO and automated provisioning rollout in six weeks.',
    challenge: 'The company was manually provisioning access to 14 healthcare applications via spreadsheet. Staff turnover was high, offboarding was inconsistent, and a HIPAA compliance gap assessment had flagged excessive access as a material risk. A key contract with a hospital network was contingent on demonstrating access controls.',
    approach: 'We implemented Okta as the identity provider, integrated their HRIS for automated provisioning and deprovisioning, and built role-based access groups aligned to job function. Access certification workflows were configured to run quarterly. The engagement also included documentation for their HIPAA compliance evidence pack.',
    outcome: 'HIPAA audit passed, hospital contract secured',
    outcomes: [
      'Okta SSO deployed across all 14 healthcare applications in 6 weeks',
      'Automated provisioning reduced new-hire access time from 3 days to 2 hours',
      'HIPAA access control audit passed — hospital network contract secured',
      'Quarterly access reviews automated end-to-end',
      'Offboarding process now completes in under 15 minutes'
    ],
    services: ['SSO', 'Okta', 'HIPAA', 'IGA', 'Automated Provisioning']
  },
  {
    id: 'case-003',
    title: 'SaaS Startup Builds Zero Trust Foundation Before Series A',
    partner: 'B2B SaaS Company (anonymized)',
    industry: 'Technology',
    platform: 'Okta + AWS IAM',
    summary: 'A 35-person SaaS startup needed a credible security posture ahead of a Series A fundraise. Accenify IAM built their identity and access foundation in three weeks — including SSO, MFA, and AWS IAM least privilege.',
    challenge: 'The founding team had been sharing AWS root credentials and using personal Google accounts to access production systems. A Series A investor due diligence checklist flagged identity and access controls as a requirement before closing. They had three weeks.',
    approach: 'Accenify IAM implemented Okta for workforce SSO and MFA, replaced the shared AWS root access with role-based IAM policies enforcing least privilege, and configured AWS SSO for developer access. We also drafted their access control policy documentation to satisfy investor due diligence.',
    outcome: 'Series A due diligence passed on identity',
    outcomes: [
      'AWS root credentials eliminated — all access via IAM roles within 3 weeks',
      'Okta SSO and MFA live for all 35 employees',
      'Least privilege enforced across all AWS accounts',
      'Investor due diligence on access controls: passed',
      'Access control policy documentation delivered for SOC 2 Type I roadmap'
    ],
    services: ['Zero Trust', 'Okta', 'AWS IAM', 'SSO', 'MFA', 'SOC 2']
  },
  {
    id: 'case-004',
    title: 'Law Firm Eliminates Shared Admin Passwords with CyberArk',
    partner: 'Mid-size Law Firm (anonymized)',
    industry: 'Financial Services',
    platform: 'CyberArk Privilege Cloud',
    summary: 'A 300-attorney law firm was sharing a single local admin password across all workstations. Accenify IAM deployed CyberArk Privilege Cloud and eliminated shared credentials across their entire estate.',
    challenge: 'The IT team of 6 was managing 350 endpoints with one shared local admin password — unchanged for over three years. An ABA cybersecurity assessment flagged this as a critical risk. Client confidentiality obligations made a breach potentially catastrophic.',
    approach: 'We deployed CyberArk Privilege Cloud, vaulted and rotated the local admin credentials across all endpoints via the Discovery & Audit module, and implemented Just-in-Time access for IT staff. Session recording was activated for all privileged sessions. The project ran over 8 weeks with zero disruption to attorneys.',
    outcome: 'All shared admin credentials eliminated',
    outcomes: [
      'Shared local admin password eliminated across all 350 endpoints',
      'CyberArk Privilege Cloud live in 8 weeks',
      'Just-in-Time privileged access for all 6 IT staff',
      '100% of privileged sessions recorded and auditable',
      'ABA cybersecurity assessment: remediation complete'
    ],
    services: ['PAM', 'CyberArk', 'JIT Access', 'Privilege Cloud']
  },
  {
    id: 'case-005',
    title: 'Manufacturing SMB Passes Cyber Insurance Audit with IAM Overhaul',
    partner: 'Industrial Manufacturer (anonymized)',
    industry: 'Manufacturing',
    platform: 'Microsoft Entra ID + Intune',
    summary: 'A 180-person manufacturer was at risk of losing cyber insurance coverage due to poor access controls. Accenify IAM delivered an MFA and device compliance rollout that satisfied their insurer in five weeks.',
    challenge: 'The manufacturer received a letter from their cyber insurer requiring evidence of MFA on all remote access and device compliance within 90 days or face cancellation. Their IT team had no IAM experience and needed a partner fast.',
    approach: 'Accenify IAM deployed Microsoft Entra ID MFA and Conditional Access for all 180 users, integrated Intune for device compliance policies, and configured VPN-less remote access via Entra Application Proxy. We produced the insurer evidence pack including policy screenshots, user enrollment reports, and Conditional Access logs.',
    outcome: 'Cyber insurance retained',
    outcomes: [
      'MFA deployed to all 180 users in 5 weeks',
      'Device compliance enforced via Intune across all corporate devices',
      'Cyber insurance retained — insurer requirements fully satisfied',
      'VPN eliminated for remote workers — replaced with Entra Application Proxy',
      'Evidence pack delivered: ready for annual insurer renewal'
    ],
    services: ['MFA', 'Microsoft Entra', 'Intune', 'Conditional Access', 'Cyber Insurance']
  }
];

const DEFAULT_SETTINGS = {
  companyName: 'Accenify IAM',
  email: 'hello@accenify.com',
  hero1: 'Secure the right access.',
  hero2: 'For the right people.',
  adminPassword: 'accenify2025'
};

const DATA_VERSION = 'v3'; // bump this to force-refresh seed data in browsers

function initData() {
  // Clear old data if version changed
  if (localStorage.getItem('accenify_data_version') !== DATA_VERSION) {
    localStorage.removeItem(CASE_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.setItem('accenify_data_version', DATA_VERSION);
  }
  if (!localStorage.getItem(CASE_KEY)) {
    localStorage.setItem(CASE_KEY, JSON.stringify(DEFAULT_CASES));
  }
  if (!localStorage.getItem(SETTINGS_KEY)) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  }
}

function getCaseStudies() {
  initData();
  try { return JSON.parse(localStorage.getItem(CASE_KEY)) || DEFAULT_CASES; }
  catch(e) { return DEFAULT_CASES; }
}

function saveCaseStudies(cases) { localStorage.setItem(CASE_KEY, JSON.stringify(cases)); }
function getSettings() {
  initData();
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || DEFAULT_SETTINGS; }
  catch(e) { return DEFAULT_SETTINGS; }
}
function saveSettings(settings) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
function generateId() { return 'case-' + Date.now().toString(36); }

initData();
