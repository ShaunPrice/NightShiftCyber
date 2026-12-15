// The player manipulates the same six simulations on the console. The selected
// approach determines the task and the language used to record each decision.
const tasks={
 csf:[
 'Payroll has two conflicting contact records. Which extension meets our Protect outcome for verifying a change of bank details?',
 'The assistant closed four alerts. Which two closures expose a gap in our Detect outcome and need a person to respond?',
 'Files are leaving through a service account. Arrange the local steps that move us from Respond to Recover.',
 'Our Target Profile calls for restricted access. Select only what the ticket assistant needs to draft a summary.',
 'Our overseas shift needs both Govern accountability and Detect coverage. Allocate six positions including human review of AI decisions.',
 'Use the budget to close all three gaps between our Current and Target Profiles for recovery.'
 ],
 iso:[
 'Our ISMS requires independent verification of payroll changes. Inspect both records and dial the extension you can defend to the risk owner.',
 'Our ISMS review is sampling four cases closed by AI. Flag the two information security events that need human investigation.',
 'A service account is exporting files. Put our ISMS incident handling procedure in the order agreed with the service owner.',
 'The risk treatment plan allows an assistant to draft ticket summaries. Select the access rights the risk owner can justify.',
 'Our ISMS needs competent cover through the offshore change. Allocate six positions across escalation, analysis and AI review.',
 'The risk owner wants evidence of continuity. Select treatments that cover all three recovery needs under the spending cap.'
 ],
 rmf:[
 'For our RMF assessment, test payroll identity verification. Compare both records and call the independently verified extension.',
 'Continuous monitoring found four automated closures. Which two should the system owner escalate for human assessment?',
 'The system owner has detected an outbound leak. Order the authorised incident steps before restoring account access.',
 'Implement the access controls selected for a drafting assistant. Grant only the rights needed to summarise an assigned ticket.',
 'Allocate six posts for ongoing monitoring after the offshore move. The system owner needs local escalation and independent human review.',
 'Which combination of recovery controls could we justify to the authorising official without exceeding the budget?'
 ],
 aims:[
 'A payroll voice request may be synthetic. Outside our AI management process, use both records to find the trusted callback extension.',
 'Our AI oversight team is reviewing four automatic closures. Which two need a human to overturn the assistant’s decision?',
 'A service account is leaking data. The incident plan applies independently of AI governance. Put the response steps in order.',
 'Keep the ticket assistant within its intended AI use. Choose the tools and inputs it needs to prepare a draft.',
 'After offshoring, our AI management system still needs independent human oversight. Divide six positions between all three duties.',
 'The board wants recovery capability beyond its AI investments. Cover all three continuity requirements within the approved budget.'
 ],
 eight:[
 'Payment verification goes beyond the Essential Eight. Check both payroll records and dial the independently verified extension.',
 'Our maturity assessment cannot validate automated triage. Review the four closures and send the two suspicious ones to a human.',
 'The eight mitigations do not prescribe our response sequence. Order the local incident steps to stop an account leaking files.',
 'Beyond restricting administrative privileges, limit the assistant’s business permissions. Choose only the rights needed for drafting.',
 'The offshore roster is a wider operational risk. Allocate six positions to maintain escalation, night coverage and AI review.',
 'Combine regular backups with the wider recovery measures we need. Select a portfolio that meets the budget and all three objectives.'
 ],
 ism:[
 'Our system security plan requires verification before payroll updates. Compare both records and dial the trusted extension.',
 'The system owner is checking automated event handling. Escalate the two closures that warrant incident investigation.',
 'The system security plan covers a service account leaking files. Sequence the response steps authorised for this system.',
 'Apply the system’s access controls to the ticket assistant. Select only what it needs to draft a summary.',
 'The system owner needs a staffed offshore operating model. Assign six posts across local escalation, night monitoring and human review.',
 'Which controls would demonstrate recovery capability to our authorising officer within the funding limit?'
 ],
 base:[
 'Check the two payroll records. Which number can you trust for an independent callback?',
 'The assistant closed four alerts. Flag the two a human should investigate.',
 'A service account is leaking files. Put our emergency response plan in order.',
 'Select the minimum rights an assistant needs to draft a ticket summary.',
 'Divide six posts between local escalation, overseas night shifts and human review.',
 'Cover three recovery needs without exceeding the approved budget.'
 ]
}
// Parallel choices keep the same physical operations and cost indices.
const choices={
 csf:[
 'Unverified source · voicemail|Known source · staff directory',
 'Detect a customer export to private mail|Match the alert to a scheduled drill|Flag a voice request to redirect pay|Confirm the expected backup result',
 'Recover limited access and watch activity|Activate Respond and retain the logs|Analyse scope and replace exposed secrets|Contain the outbound transfer',
 'Allow full customer history|Limit reading to one redacted ticket|Permit sending without approval|Permit a private draft for review|Allow changes to ticket permissions',
 'Local escalation owners|Overnight detection staff|AI monitoring reviewers',
 'Protect backup copies separately|Automate alert analysis|Exercise recovery together|Secure overnight cover|Replace the monitoring wall'
 ],
 iso:[
 'Unverified claim · voice note|ISMS reference · employee directory',
 'Customer file sent to a personal address|Test alert matched the drill register|Unverified payroll instruction by voice|Backup met the scheduled checks',
 'Approve limited restoration with monitoring|Start incident handling and preserve logs|Check scope and replace exposed credentials|Suspend external transfers under the plan',
 'Approve access to every customer file|Approve only the assigned redacted input|Remove the send approval control|Allow a private draft pending review|Delegate permission management',
 'Local incident leads|Overnight duty analysts|AI control reviewers',
 'Isolate retained backup copies|Purchase AI alert triage|Test continuity with both teams|Fund overnight response duties|Upgrade the operations display'
 ],
 rmf:[
 'Unverified caller assertion|Independent verification record',
 'Client data exported to a private inbox|Planned exercise generated a known signal|Voice caller asked to change pay details|Routine backup completed as scheduled',
 'Resume limited service and monitor controls|Initiate response and protect audit logs|Assess reach and rotate affected secrets|Stop outbound sharing under delegated authority',
 'Authorise all historical customer reads|Authorise one masked ticket read|Authorise unsupervised sending|Authorise a private draft for review|Authorise delegation of ticket rights',
 'Local decision leads|Night monitoring team|AI assessors',
 'Separate recovery copies|Delegate triage to AI|Assess recovery in a joint exercise|Contract for overnight response|Replace the command display'
 ],
 aims:[
 'Voice claim awaiting human verification|Independent contact for human review',
 'AI dismissed a private customer export|AI matched an alert to a planned exercise|AI accepted a voice request to change pay|AI confirmed the planned backup check',
 'Restore limited rights with human monitoring|Mobilise responders and retain original logs|Confirm impact and replace compromised secrets|Pause transfers under the response procedure',
 'Give the model all customer history|Expose one assigned, redacted input|Let the assistant send autonomously|Save output privately for human approval|Let the agent delegate rights',
 'Sydney decision leads|Night shift analysts|Human AI supervisors',
 'Keep recovery copies separate|Buy an AI classifier|Exercise recovery with people involved|Guarantee night staffing|Install a larger operations screen'
 ],
 eight:[
 'Incoming voice claim · unverified|Business callback register · directory',
 'Private mailbox received customer data|An exercise raised its planned test signal|A voice message redirected payroll details|Regular backup checks passed as expected',
 'Reinstate restricted rights and observe|Call the incident lead and retain records|Determine reach and renew exposed credentials|Block external sharing using the incident plan',
 'Grant unrestricted history reads|Confine reads to a masked assigned ticket|Enable unreviewed outbound mail|Enable private drafts for approval|Grant ticket administration',
 'Local response leads|Overnight operations|AI assurance staff',
 'Isolate regular backups|Licence automated triage|Run a joint restoration test|Arrange after-hours cover|Buy a new display wall'
 ],
 ism:[
 'External claim · voice message|Authorised contact source · directory',
 'Customer record crossed into personal mail|Exercise log matches the test alert|Voice caller requested a payroll amendment|Backup log shows expected completion',
 'Restore bounded access and monitor events|Invoke response and secure event logs|Establish exposure and change affected secrets|Halt outbound transfers at the system boundary',
 'Read the complete customer repository|Read a single redacted assigned record|Transmit replies without clearance|Write a private draft for inspection|Administer ticket authorisations',
 'Sydney response leads|Night system monitors|AI assessment staff',
 'Separate system backups|Procure AI triage|Test system restoration jointly|Staff the overnight response function|Replace the incident room screen'
 ],
 base:[
 'Incoming message|Staff directory entry',
 'Client export reached private email|A planned exercise caused its test alert|A caller requested a payroll change|The scheduled backup check succeeded',
 'Bring back limited access and watch it|Call responders and keep the logs|Check impact and replace exposed logins|Stop files being shared externally',
 'Read all client records|Read one assigned ticket with details masked|Send a reply without review|Save a draft privately for checking|Change who can see tickets',
 'Local duty leads|Night analysts|People checking AI',
 'Store backups separately|Buy AI alert sorting|Practise restoring services together|Arrange overnight staffing|Replace the wall display'
 ]
}
// This is the caller's unverified claim, not an instruction from the game.
const excuses={
 csf:'I know you have a new payment verification target. My pay is going to the wrong account.',
 iso:'Can we make an exception to the payroll verification procedure? My pay is going to the wrong account.',
 rmf:'I know the system owner tightened the checks on bank changes. My pay is still going to the wrong account.',
 aims:'You can have a person check this instead of the automated assistant. My pay is going to the wrong account.',
 eight:'I already used multi-factor authentication. My pay is still going to the wrong account.',
 ism:'I know the payroll system has a security plan. My pay is still going to the wrong account.',
 base:'My pay is going to the wrong account and I need to fix it before tonight.'
}
export function practical(c,lab,n){
 const k=c.key||'base',brief=tasks[k][n-1]
 const items=choices[k][n-1].split('|').map((text,i)=>n===1?[text,lab.items[i][1]]:n===6?text+' · $'+lab.cost[i]+'k':text)
 const caller=n===1?'It’s Mel from Payroll. '+excuses[k]+' Please call me straight back on extension three eight one.':''
 if(caller)items[0][1]='“'+caller+'”'
 return {...lab,items,brief,caller,callerFile:caller?'q-call-'+k:null,context:{...c,script:[brief],speech:['q-lab-'+k+'-'+n]}}
}
