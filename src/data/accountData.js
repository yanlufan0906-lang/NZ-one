export const kycSummary = {
  level: 'Level 2',
  progress: 75
};

export const kycItems = [
  {
    id: 'personal',
    title: 'Personal Profile',
    description: 'Basic information verified',
    status: 'Completed',
    action: 'View details',
    tone: 'success'
  },
  {
    id: 'address',
    title: 'Address Proof',
    description: 'Utility bill verified',
    status: 'Completed',
    action: 'View details',
    tone: 'success'
  },
  {
    id: 'selfie',
    title: 'Selfie Verification',
    description: 'Under review by our team',
    status: 'In Review',
    action: 'View status',
    tone: 'warning'
  },
  {
    id: 'document',
    title: 'ID Document',
    description: "Upload passport or driver's license",
    status: 'Required',
    action: 'Start upload',
    tone: 'info'
  }
];

export const securitySettings = [
  { id: '2fa', title: 'Two-factor authentication', description: 'Add an extra layer of security', action: 'Manage' },
  { id: 'password', title: 'Password', description: 'Change your password', action: 'Update' },
  { id: 'history', title: 'Login history', description: 'View recent login activity', action: 'View' }
];
