export const simulationScenarios = [
  {
    id: 'banking',
    category: 'Banking impersonation',
    title: 'The account alert',
    prompt: 'A fictional text says your bank account will be paused today and asks you to verify a code through a link.',
    options: [
      { label: 'Open the bank app yourself and check for an alert.', safe: true },
      { label: 'Use the message link before the deadline.', safe: false },
      { label: 'Reply with the code so support can verify you.', safe: false },
    ],
    feedback: 'A deadline plus a request for a code is a warning sign. A text cannot prove it came from your bank. Check only in the app or channel you open independently, and never share an OTP.',
  },
  {
    id: 'job',
    category: 'Fake job offer',
    title: 'The onboarding payment',
    prompt: 'A fictional recruiter offers a remote position without an interview and requests a refundable setup fee by personal transfer.',
    options: [
      { label: 'Pay the fee so the position is reserved.', safe: false },
      { label: 'Verify the vacancy and recruiter through the employer’s official careers page.', safe: true },
      { label: 'Send identity documents to the new contact immediately.', safe: false },
    ],
    feedback: 'An advance fee, an unverified recruiter, and pressure to reserve a job all deserve independent checks. Do not send money or identity documents until the employer and process are verified.',
  },
  {
    id: 'shopping',
    category: 'Suspicious shopping message',
    title: 'The limited-time deal',
    prompt: 'A fictional social-media shop advertises a very low price and says direct transfer is the only way to buy before the offer disappears.',
    options: [
      { label: 'Pause and verify the seller, terms, and protected payment options.', safe: true },
      { label: 'Transfer directly because the countdown is nearly over.', safe: false },
      { label: 'Share card details in a reply to reserve the item.', safe: false },
    ],
    feedback: 'Urgency, unusually attractive pricing, and a personal transfer reduce your chance to verify or dispute a payment. Look for an independently verifiable seller and safer payment terms.',
  },
  {
    id: 'upi',
    category: 'UPI payment request',
    title: 'The “incoming refund”',
    prompt: 'A fictional caller says a refund is ready and asks you to approve a UPI request and enter your PIN to receive it.',
    options: [
      { label: 'Approve it; the PIN confirms the refund.', safe: false },
      { label: 'Decline and contact the merchant using its official app.', safe: true },
      { label: 'Send the caller a screenshot of your payment app.', safe: false },
    ],
    feedback: 'A UPI PIN authorizes a payment; it is not needed to receive money. Decline unexpected requests and verify refunds in the merchant’s official app.',
  },
  {
    id: 'investment',
    category: 'Fake investment offer',
    title: 'The guaranteed return',
    prompt: 'A fictional group claims its investment has guaranteed returns and says you must pay a release charge to withdraw displayed gains.',
    options: [
      { label: 'Pay the release charge to recover the displayed balance.', safe: false },
      { label: 'Stop payments and independently check the entity and offer.', safe: true },
      { label: 'Invite friends so the group can confirm the returns.', safe: false },
    ],
    feedback: 'Guaranteed returns and extra fees to release funds are serious warning signs. Do not send more money to recover a displayed balance; verify through official regulatory sources.',
  },
  {
    id: 'account',
    category: 'Account security impersonation',
    title: 'The misplaced login code',
    prompt: 'A fictional contact says a login code was sent to you by mistake and asks you to forward it to complete their recovery.',
    options: [
      { label: 'Forward the code because the contact says it is theirs.', safe: false },
      { label: 'Keep the code private and check account activity through the official app.', safe: true },
      { label: 'Share your password instead so they can fix it.', safe: false },
    ],
    feedback: 'A login or recovery code is a credential. Never forward it. If you receive an unexpected code, use the service’s official account page to review activity and secure your account.',
  },
]
