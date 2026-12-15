// The underlying rule does not depend on the employer. The player applies it
// to the selected organisation's decision, retaining exact identifiers.
export const enquiries={
 law:[
 'Our director deferred a cyber resilience purchase in good faith, for a proper purpose and without a material personal interest. Counsel needs the remaining elements of the business judgment rule.',
 'A director relied solely on a cyber committee report. In these proceedings we need the facts that support the statutory presumption of reasonable reliance.',
 'A security lead holds valid delegated purchasing powers. Evidence of fabricated checks now puts their reliability in doubt. We need to test the director’s statutory exception.',
 'A public company director has disclosed a material interest in a security supplier. Excluding that director leaves no quorum. The board needs a lawful way forward.',
 'On Friday we had reasonable grounds to suspect an eligible data breach, without grounds for belief. We need to establish our first federal duty as an APP entity.',
 'Our eligible breach affected nine thousand people. We can reach all one hundred and twenty at risk, but only some of the rest. We need a notification plan.',
 'After an unauthorised disclosure, we prevented likely serious harm to forty eight people in time. Two still face likely serious harm. We need to decide whom to notify.',
 'Customers cannot enforce the comparable overseas law protecting data we plan to disclose to an independent processor. We want to rely on the consent exception.',
 'We hold two expired sets of identity checks with no remaining permitted purpose. A court order covers just one set. Our private organisation needs to apply APP eleven.',
 'It is the twelfth of December twenty twenty six. Our automated score substantially and directly informs lending decisions. A person signs every refusal. We are updating our APP privacy policy.',
 'At eight on Friday morning we learned of a significant availability impact on a covered asset. Our oral report went in at ten that morning. I need both outer deadlines.',
 'At nine on Monday morning we learned of an imminent incident likely to have a relevant confidentiality impact. We plan to report orally under Part two B.',
 'Another entity paid an extortion demand on Monday for our small operator, which is responsible for a covered asset under Part two B. We learned of the payment at two on Wednesday afternoon.',
 'Our bank notified a foreign regulator within an hour of discovering an information security incident. We ruled out actual and potential material impact. We need to apply CPS two thirty four.',
 'We have discovered a material information security control weakness at our bank. We already expect a delayed fix. I need the APRA deadline for this weakness.',
 'Equipment failed and our bank’s payment service exceeded its disruption tolerance at four on Tuesday afternoon. We need the specific disruption notice.',
 'Our bank plans a material arrangement with an Australian supplier. All services will be performed overseas. We need to determine when to notify APRA.',
 'We materially changed an agreement supporting a critical operation. The supplier is incorporated abroad, but the work stays in Australia. I need the agreement notification rule under CPS two thirty.'
 ],
 cloud:[
 'Compare the two launches in the evidence. The first has regional token enforcement disabled. The second enables enforcement. I need the result for each.',
 'We enabled bucket keys for new encrypted objects. The key policy review needs the encryption context for new objects and untouched older files.',
 'A service control policy at the root explicitly denies an action. The reviewer needs to know which of the three callers it restricts.',
 'Our evidence trail must capture object reads on a standard bucket without adding object writes. I need the event category and resource type for Get Object.',
 'A reporting role and a customer managed key share an account. The role’s identity policy allows decryption. I need to check effective permission.',
 'Counsel wants to know whether this exact version can be permanently deleted today or just after its governance retention period ends.',
 'Three integrations have valid unexpired signatures for reading a blob. The account now disallows shared key access. Which reads survive is in dispute.',
 'The same contributor can change configuration on two vaults. We need to know where that permission creates a risk of granting oneself secret access.',
 'Our second generation data lake client can read blobs but cannot manage directory permissions. We need private connectivity for both operations and redirects.',
 'The resource group has a deletion lock. One caller tries to delete a blob through the data interface and another tries to delete the storage account through Resource Manager.',
 'We removed a network allow rule during a controlled change. An existing connection survived. I need to compare that flow with a new connection.',
 'The two jobs use different workload identities. We need to know how Conditional Access can actually target them in this licensed tenant.',
 'An analyst has a project allow and an exception to an organisation deny rule. A separate folder denial covers her group. The team disputes the effective permission.',
 'Our legacy application needs object access lists. Uniform bucket access has been active for ninety one consecutive days. The team wants to switch back.',
 'Public access prevention is now enforced on a bucket. We need to evaluate both earlier grants and a signed link, assuming no other restrictions.',
 'The project shows only data writes for storage. I need the effective data access logging categories for ordinary users and the service identity.',
 'A client always runs in perimeter A and copies records both ways between buckets in A and B. We need the minimum rules for the documented two perimeter example.',
 'A build job needs only short lived Open I D Connect identity tokens for one service account. I need the narrowest predefined role on that account.'
 ]
}
// Each entry completes a finding in the player's own decision record.
const law=[
 'the director must be informed to the extent reasonably believed appropriate and rationally believe the decision benefits the corporation|independent technical certification and actual shareholder benefit are necessary|the committee must recommend the objectively best option in writing|a majority vote and belief in equal access to information suffice',
 'the director was outside the committee and reliance is at issue|the director chaired it and left drafting to the secretariat|the director served on it but abstained from endorsement|the director belonged to it but missed the relevant meeting',
 'the warning requires proper inquiry, justified trust in competence and reliability, and continuing belief in compliance|documented delegation and an initial skills check suffice despite later warnings|a written promise to observe spending limits resolves the warning|the board can cure the problem by retrospectively confirming commercial need',
 'the interested director may call a general meeting to decide|the interested director can stay for quorum without voting|a minute of disclosure entitles that director to vote|only directors without the interest may call a meeting after ASIC approval',
 'a prompt, reasonable assessment starts now, with all reasonable steps to finish within 30 days of Friday’s awareness|the committee has 30 business days after referral to decide whether to investigate|suspicion starts a 72-hour Commissioner notice and a 30-day individual notice period|the 30 days start once every affected record is identified',
 'the Commissioner receives the statement and reasonable steps must be taken promptly to notify the 120 at risk|the Commissioner and website publication suffice because some others cannot be reached|the 120 get direct notice but the Commissioner waits for harm|the Commissioner must approve contact with the 120 first',
 'the breach remains reportable and both people still at risk need direct notice|protecting the majority removes eligibility entirely|the remedy has no effect, so all 50 need notice|only the Commissioner needs notice until someone suffers proven harm',
 'consent must follow an explicit explanation that APP 8.1 will cease to apply to the disclosure|the explanation may follow transfer if general consent came first|independent certification and a signature suffice|similar legislation alone removes the need for consent',
 'the ordered records need protection and the other set requires reasonable technical and organisational disposal or de-identification steps|both sets may stay indefinitely if encrypted|both sets must be de-identified despite the order|one verification process extends the retention order to both sets',
 'the policy must identify kinds of personal information used and kinds of decisions assisted|disclosure starts only with fully automated decisions|the policy needs individual scores and exact model thresholds|only the input categories matter while humans sign decisions',
 'initial notice falls due Friday 20:00 and written follow-up Monday 22:00|initial notice falls due Friday 20:00 and written follow-up Monday 20:00|initial notice falls due Friday 20:00 and written follow-up Sunday 10:00|initial notice falls due Monday 08:00 and written follow-up Sunday 10:00',
 'notice is due as soon as practicable by Thursday 09:00, with writing within 48 hours of the oral report|Monday 21:00 is the first limit and the oral report starts an 84-hour follow-up period|the 72 hours start only once confidentiality is actually lost|Thursday 09:00 is the first limit but writing is due within 48 hours of awareness',
 'awareness of the third-party payment sets a Saturday 14:00 limit|Thursday at the payment time is the limit regardless of awareness|three business days from awareness gives Monday 14:00|low turnover removes the operator’s reporting duty',
 'APRA needs notice as soon as possible within 72 hours of incident awareness|the 72 hours wait for a material financial impact|absence of loss permits a ten-business-day window|the foreign notification needs only an internal record',
 'notice is due as soon as possible within ten business days of awareness|risk acceptance starts a 72-hour clock|committee review starts a ten-calendar-day clock|the ten business days start on missing the planned fix date',
 'disruption, impact, action and likely recovery must be reported as soon as possible by Wednesday 16:00|a material loss forecast triggers a Friday 16:00 notice with a recovery plan|service restoration starts a 24-hour period to submit final figures|a delayed replacement gives ten business days to notify',
 'the overseas work requires notice before commitment|signing starts a 20-business-day window instead|notice may follow signing if it precedes live transfer|domestic incorporation permits annual reporting alone',
 'the change requires notice as soon as possible within 20 business days|the supplier’s incorporation triggers notice before signing|the first changed invoice starts 20 calendar days|prior reporting makes an annual register update sufficient'
]
const cloud=[
 'optional tokens work first and enforcement then rejects the launch|both launches succeed with tokens required|enforcement silently upgrades optional tokens to required|both launches fail due to the image setting',
 'new objects use the bucket ARN while existing ones keep object ARNs|the next read switches every object to the bucket ARN|the unchanged key keeps every object ARN in use|new objects use a prefix ARN and old ones the bucket ARN',
 'the denial reaches only the ordinary delegated member administrator|both administrators are covered, with the service-linked role exempt|the member administrator and service-linked role are both covered|delegation exempts all three callers',
 'AWS::S3::Object read data events capture the evidence prefix|AWS::S3::Bucket management reads capture it by bucket ARN|the prefix needs AWS::S3Express::Object read data events|the path requires AWS::S3ObjectLambda::AccessPoint data reads',
 'decryption fails because the key policy neither grants access nor enables IAM delegation|same-account IAM permission permits decryption|the administrator grant automatically enables the IAM permission|decryption fails because both policies always require a separate grant',
 'the hold prevents deletion on both dates|governance bypass permits deletion despite the hold|the hold lapses at the retention deadline|only a compliance-mode bucket default could block deletion',
 'only the user delegation SAS survives|service and user delegation signatures survive|account and service signatures survive to expiry|all three fail because all are signed links',
 'only access-policy vault write can confer secret access through policy changes|only RBAC management inherits secret permissions|both grant direct secret access through vault write|neither allows changes without subscription ownership',
 'both blob and dfs need private endpoints with corresponding DNS|one dfs endpoint should receive both names|the blob endpoint should receive both names|a file endpoint should join blob for directory traffic',
 'ARM deletion is blocked but the blob call proceeds|inheritance blocks both deletions|only blob deletion is blocked|the earlier grants permit both deletions',
 'the old connection can survive while the new one fails|rule refresh immediately terminates both flows|the original session allows both flows until it closes|only a reverse allow rule preserves the original session',
 'direct targeting covers the service principal but this policy excludes managed identities|the group covers the principal and direct targeting covers the managed identity|direct enterprise application IDs cover both workloads|group membership covers both licensed workloads',
 'the folder still denies access despite the organisation exception|the higher exception overrides the folder denial|the project grant defeats inherited denials|access fails because the exception also removes the project grant',
 'the irreversible threshold has passed and the application needs a different access model|removing conditional bindings renews the rollback window|the 90 days exclude weekends so rollback remains open|absence of an organisation constraint permits rollback',
 'the authorised signed URL survives while both broad grants are ineffective|allAuthenticatedUsers and the signed URL survive|anonymous presentation invalidates even the signed URL|all earlier permissions survive until the next edit',
 'the service identity logs DATA_WRITE only and others log both categories|the project confines everyone to DATA_WRITE|others log both and the service identity logs neither|the project removes the exemption and everyone logs both',
 'A permits egress to b, B permits egress to a and B admits the client|A permits egress to b and B admits the client without B egress|both perimeters admit the client without allowing egress|each permits egress to the other bucket and A admits the client',
 'roles/iam.serviceAccountOpenIdTokenCreator meets the requirement with least privilege|roles/iam.serviceAccountTokenCreator is the narrowest grant|roles/iam.serviceAccountUser alone is the minimum grant|roles/iam.workloadIdentityUser gives the narrowest permission'
]
// The same statutory conclusion or service behaviour drives a different
// decision in each organisation. Keep dates and protocol identifiers intact.
const decisions={
 law:['the investment rationale','the committee advice','the delegation','the quorum issue',
  'the breach assessment','the notification list','the residual harm','the overseas disclosure',
  'the retention schedule','the privacy notice','the reporting timetable','the imminent incident',
  'the payment report','the foreign notification','the control weakness','the disruption notice',
  'the offshore arrangement','the contract change'],
 cloud:['the launch policy','the key policy','the account restrictions','the audit trail',
  'the decryption request','the retention test','the signed access links','the vault configuration',
  'the network design','the deletion test','the active connections','the identity policy',
  'the inherited restrictions','the rollback plan','the published links','the audit coverage',
  'the transfer rules','the token grant']
}
export function researchChoices(c,track,n){
 const legal=track==='law', subject=decisions[track][n]
 const claims=(legal?law:cloud)[n].split('|')
 return claims.map(claim=>{
  const actions={
   csf:()=>legal?`Map ${subject} to Govern on the basis that ${claim}.`:
    `Update the Current Profile for ${subject} once we verify that ${claim}.`,
   iso:()=>legal?`Have the ISMS owner document that ${claim}. Use this to review ${subject}.`:
    `Plan treatment for ${subject} with the risk owner on the assumption that ${claim}.`,
   rmf:()=>legal?`Advise the authorising official that ${claim}. Address ${subject} separately from system authorisation.`:
    `Test whether ${claim}. Give the RMF assessor the results for ${subject}.`,
   aims:()=>legal?`Refer ${subject} for legal review outside the AI management system on the basis that ${claim}.`:
    `Ask the service owner to confirm that ${claim}. Evaluate ${subject} independently of the AI review.`,
   eight:()=>legal?`Report that ${claim}. Track ${subject} separately from the maturity assessment.`:
    `Supplement the eight mitigations with a check of ${subject} to verify that ${claim}.`,
   ism:()=>legal?`Brief the authorising officer on ${subject} using the legal conclusion that ${claim}.`:
    `Record in the system security plan that ${claim}. Check ${subject} against that behaviour.`,
   base:()=>legal?`Our legal position is that ${claim}.`:`The expected result is that ${claim}.`
  }
  return actions[c.key||'base']()
 })
}
