export const investigationExamples = [
  {
    name: 'Fictional · Bank OTP alert',
    kind: 'message',
    text: 'URGENT: Your bank account will be blocked today. Share your OTP immediately to complete KYC verification: https://secure-bank-verify.example.net',
  },
  {
    name: 'Fictional · Job fee',
    kind: 'message',
    text: 'Congratulations! You are selected for a remote data entry job with guaranteed ₹80,000/month. Pay a refundable processing fee today to reserve your position.',
  },
  {
    name: 'Fictional · Shortened offer',
    kind: 'url',
    text: 'https://bit.ly/claim-your-reward',
  },
  {
    name: 'Benign · Library notice',
    kind: 'message',
    text: 'Reminder: Your library book is due next Tuesday. Please return it at the front desk during opening hours. Thank you!',
  },
  {
    name: 'Fictional · Message sequence',
    kind: 'conversation',
    text: 'Caller: Your account will be frozen in 10 minutes.\nCaller: I can help you bypass the block. Send your OTP now.',
  },
  {
    name: 'Fictional · Email reply mismatch',
    kind: 'email',
    text: 'Your payment is on hold. Reply today to avoid account suspension.',
    emailData: {
      from: 'Account Support <alerts@trusted-bank.example>',
      replyTo: 'verify@unrelated-mail.example',
      returnPath: 'bounce@trusted-bank.example',
      headers: 'Subject: Payment verification required',
    },
  },
]
