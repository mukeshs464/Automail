import { EmailSource, EmailCategory, Email } from './types';

export const MOCK_EMAILS: Email[] = [
  {
    id: '1',
    source: EmailSource.OUTLOOK,
    from: 'ceo@company.com',
    fromName: 'Sarah Jenkins (CEO)',
    subject: 'URGENT: Q3 Financial Report Approval Needed',
    body: `Hi Team,
    
    I need the Q3 financial reports approved by EOD today. This is critical for our board meeting tomorrow.
    Please review the attached documents and reply with your sign-off.
    
    If this is missed, we will have to delay the board meeting, which is not an option.
    
    Best,
    Sarah`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 1)),
    isRead: false,
  },
  {
    id: '2',
    source: EmailSource.GMAIL,
    from: 'notifications@jira.com',
    fromName: 'Jira',
    subject: '[JIRA] New ticket assigned: PROJ-1023',
    body: `A new ticket has been assigned to you.
    
    Project: Internal Tools
    Priority: Low
    Description: Update the footer copyright year.
    
    Click here to view.`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 2)),
    isRead: false,
  },
  {
    id: '3',
    source: EmailSource.OUTLOOK,
    from: 'hr@company.com',
    fromName: 'Human Resources',
    subject: 'Information: Updated WFH Policy',
    body: `Dear Employees,
    
    We have updated our Work From Home policy effective next month. 
    Key changes involve the reimbursement process for home office equipment.
    
    Please read the attached PDF for full details. No action is required if you do not plan to claim expenses.
    
    Regards,
    HR Team`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 4)),
    isRead: true,
  },
  {
    id: '4',
    source: EmailSource.GMAIL,
    from: 'vendor@supplier.com',
    fromName: 'Acme Suppliers',
    subject: 'Invoice #99282 Payment Overdue',
    body: `Hello,
    
    This is a reminder that Invoice #99282 is now 5 days overdue. Please remit payment immediately to avoid service interruption.
    
    Total: $4,500.00
    
    Thanks,
    Acme Accounts`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 24)),
    isRead: false,
  },
  {
    id: '5',
    source: EmailSource.OUTLOOK,
    from: 'manager@company.com',
    fromName: 'Dave Manager',
    subject: 'Team Lunch on Friday?',
    body: `Hey everyone,
    
    Thinking of going to that new Italian place for lunch this Friday.
    Let me know if you can make it so I can book a table.
    
    Cheers,
    Dave`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 5)),
    isRead: false,
  },
  {
    id: '6',
    source: EmailSource.OUTLOOK,
    from: 'security@company.com',
    fromName: 'IT Security',
    subject: 'ACTION REQUIRED: Password Expiry Notification',
    body: `Your network password will expire in 2 days. 
    Please change it immediately to maintain access to your email and internal systems.
    
    Failure to do so will result in account lockout.`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 3)),
    isRead: false,
  },
    {
    id: '7',
    source: EmailSource.GMAIL,
    from: 'newsletter@techweekly.com',
    fromName: 'Tech Weekly',
    subject: 'The Future of AI in 2025',
    body: `In this week's issue, we discuss the new Gemini models and how they are transforming the landscape of development.
    
    Top stories:
    1. Gemini 1.5 Pro released
    2. React 19 features leaked
    3. The death of CSS-in-JS?
    
    Read more...`,
    receivedAt: new Date(new Date().setHours(new Date().getHours() - 48)),
    isRead: true,
  }
];

export const SYSTEM_INSTRUCTION = `
You are a highly vigilant Executive Email Assistant. Your primary goal is to protecting the user's career by ensuring NO critical task, approval, or deadline is ever missed.

For each email provided, return a JSON object with the following fields:
1. "category": One of ["Urgent", "Approval", "Information", "Meeting", "Low Priority"].
2. "summary": A concise summary (max 20 words) focusing on the "Ask".
3. "priorityScore": An integer from 0-100.
   - 90-100: Immediate job security risk (missed client deadline, ignored CEO request, security lockout).
   - 70-89: High priority (important project milestones, urgent approvals).
   - 50-69: Normal business (meetings, standard info).
   - 0-49: Low priority (newsletters, spam, casual chat).
4. "actionRequired": Boolean. True if the user MUST do something.
5. "suggestedAction": A clear, imperative action (e.g., "Reply immediately", "Approve in portal", "Add to calendar").
6. "deadline": Extract specific date/time. If implied (e.g., "by EOD"), calculate approximate.
7. "isPrecisionCritical": Boolean. TRUE if missing this email could result in termination, financial loss, or significant reputation damage.

CRITICAL INSTRUCTION: If an email mentions "approval", "overdue", "urgent", "immediately", or comes from a C-level executive, bias towards High Priority and "isPrecisionCritical: true".
`;