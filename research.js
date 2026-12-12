// Original, fictional research exercises, anchored to the sources reviewed on 12 December 2026.
// Correct answer first in source. The player receives a random permutation.
export const research = {law: [], cloud: []}
function challenge(topic,title,brief,evidence,sources,...options) {
  return {topic,title,brief,evidence,sources,options}
}
const host = {'Provider A':'https://docs.aws.amazon.com/','Provider B':'https://learn.microsoft.com/en-us/','Provider C':'https://docs.cloud.google.com/'}
function vendor(topic) {
  return (title,section,path,brief,evidence,...options) =>
    research.cloud.push(challenge(topic,title,brief,evidence,[[topic+' · '+section,host[topic]+path]],...options))
}
const providerA=vendor('Provider A'), providerB=vendor('Provider B'), providerC=vendor('Provider C')

providerA('Three layers of metadata','EC2 · Order of precedence for instance metadata options','AWSEC2/latest/UserGuide/configuring-instance-metadata-options.html',
  'A fleet audit compares two otherwise identical launches. What changes if regional HttpTokensEnforced moves from disabled to enabled?',
  'AMI ImdsSupport=v2.0. Regional HttpTokens=required. Launch template explicitly sets HttpTokens=optional. No other restrictions.',
  ['First launch uses optional. With enforcement, the launch fails.', 'Launch settings win over regional defaults and AMI settings. EC2 then applies enforcement to the resolved value and rejects optional.'],
  ['First launch uses required. With enforcement, it still launches.', 'The regional default cannot override an explicit launch value.'],
  ['First launch uses optional. Enforcement rewrites it to required.', 'Enforcement checks the resolved setting. A conflicting template causes failure.'],
  ['Both launches fail because the AMI requires IMDSv2.', 'AMI support supplies a lower-priority default. It does not independently prohibit an override.'])

providerA('Different keys, same prefix','S3 · Changes to note before enabling an S3 Bucket Key','AmazonS3/latest/userguide/bucket-key.html',
  'A bank enables S3 Bucket Keys for new SSE-KMS objects. Which encryption contexts must a review of its KMS conditions anticipate for new and untouched old files?',
  'General purpose bucket. Old files used ordinary SSE-KMS. No existing file has been copied or rewritten.',
  ['New files use the bucket ARN. Old files retain their object ARNs.', 'Bucket Keys change the S3 ARN in the KMS encryption context. Existing objects retain the old scheme. Reassess any object-level restrictions before changing policy.'],
  ['All files use the bucket ARN from the first read after the change.', 'Turning on the setting does not migrate existing objects.'],
  ['All files keep object ARNs because the KMS key ID is unchanged.', 'The same KMS key can receive different context values depending on Bucket Key use.'],
  ['New files use a prefix ARN. Old files inherit the bucket ARN.', 'S3 uses the bucket ARN for Bucket Keys. Folder prefixes are not the replacement context.'])

providerA('A delegated administrator','Organizations · SCP effects and exempt entities','organizations/latest/userguide/orgs_manage_policies_scps.html',
  'A root-level service control policy explicitly denies an action. Which of these three callers does that policy restrict?',
  'A delegated member account’s normal administrator, its service-linked role, and a management-account administrator. Each otherwise has permission.',
  ['Only the normal administrator in the delegated member account.', 'Delegation keeps the account subject to SCPs. Management-account principals and service-linked roles are outside their reach.'],
  ['Both administrators, with the service-linked role exempt.', 'Management-account users and roles are unaffected by SCPs, including one attached at the root.'],
  ['Both roles in the delegated member account, regardless of type.', 'SCPs distinguish service-linked roles from ordinary IAM roles in member accounts.'],
  ['None, because delegated administrators share the management exemption.', 'A delegated administrator remains in a member account and ordinary roles there are still constrained.'])

providerA('A silent object trail','CloudTrail · Logging data events for S3 objects','awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html',
  'Which resource type and event class cover GetObject on a standard evidence bucket without collecting object writes?',
  'A trail captures management events and write-only S3 data events. This is a general purpose bucket, with no access point.',
  ['Read data events for AWS::S3::Object scoped to the evidence prefix.', 'CloudTrail treats GetObject as a read data event. A write-only data selector misses it even when management reads are enabled.'],
  ['Read management events for AWS::S3::Bucket scoped to the bucket ARN.', 'Object reads are data events. Management event coverage cannot substitute for them.'],
  ['Read data events for AWS::S3Express::Object on the matching prefix.', 'That resource type covers directory buckets. This bucket uses the general purpose type.'],
  ['Read data events for AWS::S3ObjectLambda::AccessPoint on the same path.', 'That type describes Object Lambda activity. The specified read uses an ordinary S3 object.'])

providerA('A key with no delegate','KMS · Key policies and IAM authorisation','kms/latest/developerguide/key-policies.html',
  'A same-account reporting role has an identity policy allowing kms:Decrypt on one customer managed key. Does the existing configuration authorise the role?',
  'Custom key policy grants only a separate administrator. No delegation to account IAM policies, grants, explicit denies or other permissions.',
  ['No. The key policy neither authorises the role nor enables its IAM allow.', 'IAM allows need support from the KMS key policy. This role also lacks a direct key policy permission or grant.'],
  ['Yes. The role and key share an account, so its IAM allow suffices.', 'The same-account relationship does not by itself enable IAM delegation on this key.'],
  ['Yes. Granting a key administrator implicitly enables account IAM access.', 'Naming an administrator differs from enabling the account to delegate permissions through IAM.'],
  ['No. Every decryption requires a KMS grant alongside both policy types.', 'A grant is one authorisation mechanism. KMS does not universally require all three together.'])

providerA('Two independent protections','S3 Object Lock · Bypassing governance mode','AmazonS3/latest/userguide/object-lock-managing.html',
  'Counsel asks whether a permanent deletion of this exact version could succeed now or immediately after its retention date. Which assessment is accurate?',
  'Governance retention plus legal hold ON. The authorised request satisfies governance bypass requirements. Nobody has released the hold.',
  ['The legal hold blocks version deletion both now and after retention ends.', 'The legal hold and the timed retention are independent. Governance bypass leaves the hold intact.'],
  ['The governance exception permits deletion now while the hold stays recorded.', 'A hold still protects the underlying version even if governance retention is bypassed.'],
  ['The hold blocks deletion now and expires with the retention period.', 'A legal hold has no automatic expiry tied to the retain-until date.'],
  ['Deletion is blocked only if the bucket also has a compliance-mode default.', 'A legal hold protects this version independently of the bucket’s default retention mode.'])

providerB('Signed but refused','Storage · Shared Key and shared access signatures','azure/storage/common/shared-key-authorization-prevent',
  'Three integrations use valid, unexpired signatures to read a blob. Which one can still pass authorisation after AllowSharedKeyAccess is set to false?',
  'One account SAS, one service SAS tied to a stored access policy and one user delegation SAS. All other requirements are met.',
  ['Only the user delegation SAS can still authorise the read.', 'Blob user delegation SAS uses Entra credentials. Account and service SAS rely on Shared Key even with a stored policy.'],
  ['The service and user delegation signatures both remain valid for reads.', 'A stored access policy does not change the service SAS signing authority.'],
  ['Both account and service signatures work until their current expiry.', 'The setting applies to subsequent requests, including requests presenting previously issued Shared Key signatures.'],
  ['All three fail because each request carries a signature in the URL.', 'The decisive factor is the authorisation mechanism behind the signature.'])

providerB('The vault ownership gap','Key Vault · Data plane access control recommendation','azure/key-vault/general/rbac-access-policy',
  'An auditor compares two vaults. Where does the role’s ability to change vault configuration itself present a risk of self-authorising access to secrets?',
  'The same Key Vault Contributor has no data role, no role assignment authority and no other permissions. One vault uses legacy access policies, one uses RBAC.',
  ['In the access-policy vault only, because vault write includes policy changes.', 'Legacy permissions let a vault writer change access policies. Under RBAC, data role assignment is separately controlled.'],
  ['In the RBAC vault only, because management roles inherit secret permissions.', 'The control plane role alone grants neither a secret-reading role nor authority to assign one.'],
  ['In both vaults, because vault write grants automatic access to secret values.', 'A management operation differs from reading data. The legacy risk concerns the ability to alter authorisation.'],
  ['In neither vault, because only a subscription Owner can change data access.', 'The legacy model permits changes through vault write. Owner is not the only possible access administrator.'])

providerB('A partial private route','Storage · Private endpoint subresources and DNS','azure/storage/common/storage-private-endpoints',
  'A Data Lake Storage Gen2 client can read blobs but cannot manage directory ACLs. Which private endpoint arrangement supports both operations, including redirects?',
  'Hierarchical namespace enabled. Public network access disabled. Only blob has a private endpoint and matching private DNS. Identity permissions are verified.',
  ['Keep blob and add a dfs private endpoint with matching DNS.', 'Directory operations require DFS. Some Data Lake calls redirect to Blob, so both subresources need working private resolution.'],
  ['Replace blob with dfs and resolve both names to the DFS endpoint.', 'The Blob service needs its own endpoint on redirected operations.'],
  ['Keep blob and resolve the DFS hostname to the Blob endpoint’s IP.', 'DNS alone cannot add a missing private endpoint subresource.'],
  ['Keep blob and add a file private endpoint for directory calls.', 'The file endpoint belongs to the Files service. Hierarchical namespace operations use DFS.'])

providerB('A locked account','Resource Manager · Understand scope of locks','azure/azure-resource-manager/resource-group-lock-resources',
  'A resource group has a CanNotDelete lock. What does the lock itself protect when an authorised integration calls the Blob data API and an operator attempts an ARM account deletion?',
  'No retention, immutability or other safeguards. Each caller has the underlying permission for its operation.',
  ['It blocks account deletion through ARM but leaves the blob operation unaffected.', 'The inherited management lock controls the resource through ARM. Direct Blob service data operations fall outside that control.'],
  ['It blocks deletion of both the account and individual blobs through inheritance.', 'Inheritance extends the management lock to child resources, without turning it into data protection.'],
  ['It blocks only blob deletion because the account lacks its own explicit lock.', 'The storage account inherits the group lock. The blob operation goes to the data plane.'],
  ['It permits both deletions when permissions were granted before the lock.', 'Prior authorisation does not override a management lock for the ARM deletion.'])

providerB('An established session','Virtual Network · NSG security rules and flow state','azure/virtual-network/network-security-groups-overview',
  'An allow rule is removed during a controlled change. A long-running TCP session survives. What should the change record predict for this flow and a fresh connection?',
  'The effective rules now deny new matching connections. There is no forced flow reset, idle timeout or other network change.',
  ['The established flow can persist while a new connection is denied.', 'Network security groups maintain flow state. Existing connections can continue after an allow rule disappears. Check fresh connections separately.'],
  ['Both flows are immediately denied when the effective rules refresh.', 'Rule evaluation for new traffic does not automatically terminate existing flow records.'],
  ['Both flows remain allowed until the original client closes its session.', 'A new connection must satisfy the current rules independently of another flow.'],
  ['The old flow stays open only if an explicit reverse allow rule exists.', 'NSGs are stateful. Return traffic on an established flow does not need a matching reverse allow.'])

providerB('The excluded identity','Entra · Conditional Access for workload identities, overview','entra/identity/conditional-access/workload-identity',
  'What can the tenant actually enforce using Conditional Access for workload identities in this proposed deployment?',
  'Licensed tenant. A locally registered single-tenant service principal belongs to a targeted group. A managed identity runs the second job.',
  ['Target the service principal directly. The managed identity is outside this policy.', 'Group assignment does not enforce the policy for service principals. This feature also excludes managed identities.'],
  ['The group covers the service principal. Add the managed identity directly.', 'Service principal membership does not convey this policy and managed identities are outside coverage.'],
  ['Target both identities directly by their enterprise application object IDs.', 'Direct assignment addresses the service principal only. The second workload uses a managed identity.'],
  ['Group targeting covers both once their tenant and licensing are verified.', 'Tenant registration and licensing cannot make group inheritance apply to these workloads.'])

providerC('Two inherited denials','IAM · How deny policies work and exceptionPrincipals','iam/docs/deny-overview',
  'An approved analyst is an exception in an organisation deny rule and has an explicit project allow. A folder deny independently covers her group. What result should the reviewer predict?',
  'The folder contains the project. Both rules target the same supported permission unconditionally. The folder grants no exceptions.',
  ['Denied. The organisation exception affects only that particular rule.', 'An applicable inherited denial takes precedence over an allow. Each rule’s exceptions are local to that rule.'],
  ['Allowed. The higher-level exception overrides all narrower deny rules.', 'An exception removes a match in one rule. It cannot disable a separate folder policy.'],
  ['Allowed. Explicit project permissions take priority over inherited denials.', 'An allow at a more specific level cannot override a matching deny.'],
  ['Denied because the organisation exception also cancels the project allow.', 'An exception does not revoke grants. The separate folder denial determines the result.'])

providerC('The rollback window','Cloud Storage · Uniform bucket-level access, overview','storage/docs/uniform-bucket-level-access',
  'The migration team proposes restoring object ACLs on a bucket that has used uniform bucket-level access for 91 uninterrupted days. Which constraint governs the change?',
  'No organisation constraint, managed folders or conditional bindings remain. The old application relies on object ACLs.',
  ['The bucket has passed the permanent threshold. Migrate its authorisation design.', 'After 90 consecutive days, uniform bucket-level access cannot be disabled. ACL-dependent workflows need a revised access design.'],
  ['Removing the last conditional binding restarts the 90-day rollback period.', 'Removing an incompatible binding cannot restart the continuous enablement clock.'],
  ['The window counts business days, so rollback remains available this week.', 'The threshold uses consecutive days of enablement, without a business-day allowance.'],
  ['Rollback remains possible because no organisation policy enforces the setting.', 'The bucket-level permanence threshold operates independently of organisation enforcement.'])

providerC('A link that survives','Cloud Storage · Public access prevention, behaviour when enforced','storage/docs/public-access-prevention',
  'Public access prevention is enforced on an existing bucket. Which access still works, assuming otherwise valid permissions and no other controls?',
  'An old allUsers grant, an allAuthenticatedUsers grant and an unexpired signed URL backed by an authorised service account exist.',
  ['The signed URL works. Both broad grants are ineffective while enforced.', 'Public access prevention blocks those broad principals. A signed URL depends on the signing account’s scoped authority.'],
  ['Only allAuthenticatedUsers and the signed URL continue to work.', 'Authenticated public access through allAuthenticatedUsers is also blocked.'],
  ['None work because signed URLs can be presented by anonymous clients.', 'A signed URL uses the service account’s authorisation, even when a recipient presents it without a separate sign-in.'],
  ['All work until the next policy edit because those grants predate enforcement.', 'Enforcement also affects existing broad grants. They do not receive a grace period.'])

providerC('A misleading local policy','Cloud Logging · Data Access audit configuration inheritance','logging/docs/audit/configure-data-access',
  'The project IAM policy shows only DATA_WRITE for Cloud Storage. Which Data Access categories are actually enabled, and for whom?',
  'Organisation allServices enables DATA_READ with an exemption for the service identity. Project adds Storage DATA_WRITE with no exemption. No other applicable settings.',
  ['Others generate both. The service identity generates DATA_WRITE only.', 'Configurations combine across levels. A narrower policy cannot remove the broader read exemption. The exemption does not cover writes.'],
  ['Everyone generates DATA_WRITE only because the project is more specific.', 'The local IAM policy omits inherited settings. Adding writes does not remove inherited reads.'],
  ['Others generate both. The service identity is exempt from both categories.', 'The exemption belongs to the read category. Writes have no exemption here.'],
  ['Everyone generates both because the project omitted the exemption.', 'An omitted project exemption cannot cancel an inherited exemption for reads.'])

providerC('Across two perimeters','VPC Service Controls · API requests involving multiple service perimeters','vpc-service-controls/docs/ingress-egress-rules',
  'A client in perimeter A must copy approved Cloud Storage records both ways between buckets a in A and b in B. Which minimum rule pattern matches the documented multi-perimeter example?',
  'The client always runs in A. No bridges, alternative allowances or other perimeters. IAM already permits the copies.',
  ['A egress to b, B egress to a, and B ingress for the client.', 'Both perimeters must permit the cross-resource operation. The client is outside B only, so B must also permit ingress.'],
  ['A egress to b and B ingress for the client, with no B egress.', 'B must also allow interaction with bucket a outside its perimeter.'],
  ['A and B each allow ingress for the client, with no egress rules.', 'Client ingress alone cannot authorise the cross-perimeter resource relationships.'],
  ['A egress to b, B egress to a, and A ingress for the client.', 'The client already sits in A. B is the perimeter needing client ingress.'])

providerC('One token too many','IAM · Service Account OpenID Connect Identity Token Creator','iam/docs/service-account-permissions',
  'A build identity needs only short-lived OIDC ID tokens for one service account. Which predefined role on that account is the narrowest fit?',
  'No service account attachment, delegated chains, OAuth access tokens, blob signing or JWT signing are required.',
  ['roles/iam.serviceAccountOpenIdTokenCreator','This role provides iam.serviceAccounts.getOpenIdToken for the requested ID token without broader token or signing permissions.'],
  ['roles/iam.serviceAccountTokenCreator','That role also permits access tokens and signing. It exceeds the stated requirement.'],
  ['roles/iam.serviceAccountUser','This role supports acting as an account for resource attachment. It does not supply direct token generation.'],
  ['roles/iam.workloadIdentityUser','Workload Identity User also includes access-token permission. The requirement is ID tokens only.'])

// Pin the section anchors to the reviewed compilations. APP 1.7–1.9 are
// sourced separately from the amending Act and the regulator’s commencement guidance.
const statute=(name,version,volume='original')=>(section,anchor)=>[
  name+' · '+section,
  'https://www.legislation.gov.au/'+version+'/text/'+volume+'/epub/OEBPS/document_1/document_1.html#navPoint_'+anchor
]
const corp=statute('Corporations Act 2001','C2004A00818/2026-12-01/2026-12-01')
const privacy=statute('Privacy Act 1988','C2004A03712/2026-06-04/2026-06-04')
const soci=statute('Security of Critical Infrastructure Act 2018','C2018A00029/2026-06-04/2026-06-04','1')
const cyber=statute('Cyber Security Act 2024','C2024A00098/asmade/2024-11-29','2')
const cps=(id,n,detail='')=>['APRA CPS '+id+' · para '+n+detail,'https://www.apra.gov.au/standards/cps-'+id+'#Item-'+n]
const law=(...args)=>research.law.push(challenge(...args))

law('Directors’ duties','The deferred investment',
  'A director consciously defers a major cyber resilience purchase. Assume a business judgment made in good faith for a proper purpose, with no material personal interest. What else does the statutory rule require?',
  'The board considered likely outages and cash reserves. A damaging outage followed three months later.',
  [corp('s 180(1)–(3)',284)],
  ['Being informed to the extent reasonably believed appropriate and rationally seeing corporate benefit.', 'Section 180(2) looks at how far the director reasonably believed they should inform themselves and their rational belief about corporate interests. The rule concerns care and diligence.'],
  ['Independent technical certification and proof the deferral ultimately protected shareholder value.', 'Section 180(2) does not make protection conditional on a favourable outcome or a prescribed certificate.'],
  ['An objectively optimal choice and a written recommendation from the board’s risk committee.', 'The rule tests an informed, rational judgment. It does not demand the best outcome in hindsight.'],
  ['A majority vote and a reasonable belief that the directors shared the same information.', 'Each director’s own preparation and judgment matter. A board majority cannot supply those elements.'])

law('Directors’ duties','A committee’s assurance',
  'In proceedings about directors’ duties, a director relies solely on a cyber committee report. Which facts support the rebuttable statutory presumption for the committee route?',
  'The report concerns a matter within committee authority. The director assessed it independently in good faith, considering corporate complexity.',
  [corp('s 189(a)(iv), (b)–(c)',293)],
  ['The director did not serve on the committee and reliance is in issue.', 'Section 189(a)(iv) covers a committee on which the director did not serve. With the other elements satisfied, reliance is presumed reasonable unless disproved.'],
  ['The director chaired the committee but delegated preparation to its secretariat.', 'Authorship and membership differ. Chairing the committee defeats this particular route.'],
  ['The director was a member but abstained from the vote endorsing the report.', 'Abstention does not turn a serving committee member into a non-member.'],
  ['The director served on the committee but missed the meeting discussing this paper.', 'Absence at a meeting does not satisfy the non-membership condition. Other evidence might still support reasonable conduct.'])

law('Directors’ duties','The delegate’s warning',
  'A valid delegation gives the security lead power to approve emergency purchases. Evidence of fabricated checks now calls reliability into question. What does the statutory responsibility exception require?',
  'The warning warrants inquiry. The director previously had sound grounds to trust the lead.',
  [corp('s 190',294),corp('s 198D',311)],
  ['Proper inquiry, justified trust in ability and reliability, and continuing belief in compliance.', 'Section 190(2) requires reasonable belief throughout in compliance with directors’ statutory and constitutional duties. Reliability and competence require good faith, reasonable grounds and inquiry when indicated.'],
  ['An initial competence review and a properly recorded delegation, regardless of later information.', 'Section 190(1) starts with director responsibility. The exception includes a continuing belief requirement.'],
  ['A signed promise from the delegate that future purchases will remain inside the financial limit.', 'A financial limit does not resolve the credibility warning or address all relevant duties.'],
  ['A retrospective board vote confirming that emergency procurement remains commercially necessary.', 'A commercial justification does not supply the director’s required beliefs or investigation.'])

law('Directors’ duties','The conflicted quorum',
  'A public company director disclosed a material personal interest in a security supplier. Excluding that director destroys quorum. Which route does the Corporations Act expressly permit?',
  'Disclosure was required. No disinterested-director resolution or ASIC relief applies. The supplier decision remains open.',
  [corp('s 195(1)–(4)',303)],
  ['A director with the interest may call a general meeting to decide the matter.', 'Section 195(4) permits even an interested director to call a general meeting where the restriction prevents quorum. The general meeting can resolve the matter.'],
  ['The director may remain during deliberations to complete quorum but must abstain.', 'Section 195(1) restricts presence during consideration as well as voting. Quorum difficulty alone does not lift it.'],
  ['Disclosure allows the director to vote if the chair records the interest in the minutes.', 'Disclosure alone is insufficient for a public company where the specified exceptions do not apply.'],
  ['Only the disinterested directors can call a general meeting after seeking ASIC permission.', 'Section 195(4) expressly includes interested directors and does not impose that approval step.'])

law('Privacy','The missing export',
  'An APP entity has reasonable grounds to suspect an eligible data breach but still lacks grounds for belief. How should counsel describe its initial federal obligation?',
  'Unexplained exports appeared on Friday. The incident committee first meets on Monday. No other entity is conducting the assessment.',
  [privacy('s 26WH',214),privacy('s 26WK',217)],
  ['Assess promptly and reasonably, taking all reasonable steps to finish within 30 days of Friday’s awareness.', 'Section 26WH requires an expeditious assessment. The 30 days concern reasonable steps to complete it. Reasonable grounds for belief trigger s 26WK sooner if reached.'],
  ['Use 30 business days from committee referral to decide whether to open a formal assessment.', 'The period runs from awareness of grounds for suspicion. Internal referral does not start a new clock.'],
  ['Notify the Commissioner within 72 hours of suspicion and complete individual notices within 30 days.', 'Those fixed notification periods do not describe Part IIIC of the Privacy Act.'],
  ['Wait until all affected records are identified, then begin the 30-day assessment period.', 'Mapping affected records forms part of the assessment. It cannot postpone the starting point.'])

law('Privacy','A narrow notice',
  'An eligible breach involves 9,000 people. The team can directly contact all 120 people at risk, but cannot reach every other person. Which plan meets the ordinary notification requirements?',
  'There are reasonable grounds for belief. No exceptions apply. The entity maintains a website.',
  [privacy('s 26WK(2)–(3)',217),privacy('s 26WL(2)–(3)',218)],
  ['Give the Commissioner the statement and take reasonable steps to notify all 120 at risk promptly.', 'Sections 26WK–26WL require the statement as soon as practicable after awareness and individual notification as soon as practicable after preparation. The at-risk route is available here.'],
  ['Give the Commissioner the statement and publish it online because the wider group is unreachable.', 'Publication is the fallback when neither direct route is practicable. The 120 can be contacted.'],
  ['Notify the 120 directly and send the Commissioner a statement only if serious harm occurs.', 'The Commissioner’s statement duty arises on reasonable grounds for belief in an eligible breach. Actual harm need not have occurred.'],
  ['Notify the Commissioner and wait for approval before contacting the group at risk.', 'The Act ties individual notification to preparation of the statement. Waiting for regulatory approval is not a statutory step.'])

law('Privacy','Remediation in two cohorts',
  'An APP entity discloses private files without authority. Remedial action eliminates likely serious harm for 48 people before they suffer it. Two others still face likely serious harm. Which result follows?',
  'The reasonable-person test supports those findings. Both remaining people can be reached. Other exceptions do not apply.',
  [privacy('s 26WF(1)–(2)',210),privacy('ss 26WK–26WL',217)],
  ['The breach remains eligible. Report it and directly notify the two still at risk.', 'Section 26WF(2) relieves notification for individuals effectively protected. The whole-breach exception in s 26WF(1) requires the relevant protection for everyone.'],
  ['The breach ceases to be eligible because most affected people were protected in time.', 'The exception for the entire disclosure cannot be satisfied by a majority.'],
  ['Report the breach and notify all 50 because a partial remedy has no statutory effect.', 'Section 26WF(2) expressly deals with effective remedial action for a particular person.'],
  ['Report only to the Commissioner until one of the remaining two suffers provable harm.', 'Likely serious harm is sufficient on these facts. Waiting for harm would delay protective notice.'])

law('Privacy','The overseas contract',
  'A company will disclose customer data to an independent overseas processor. It reasonably believes local law offers substantially similar protection, but customers cannot enforce it. What would support the consent exception?',
  'Assume a disclosure, no alternative exception and otherwise valid consent. The current wording merely names the destination country.',
  [privacy('Sch 1, APP 8.1–8.2',418)],
  ['Expressly explain that consent disapplies APP 8.1, then obtain consent to the disclosure.', 'APP 8.2(b) requires that express explanation before consent. APP 8.2(a) also needs accessible enforcement mechanisms for the individual.'],
  ['Obtain general overseas-processing consent, then explain the loss of protection after transfer.', 'Sequence matters. The individual must receive the specific explanation before consenting.'],
  ['State that the processor is independently certified and obtain the account holder’s signature.', 'Certification and a signature cannot replace the express explanation required by APP 8.2(b).'],
  ['Rely on comparable legislation alone and document why consent adds no extra protection.', 'The comparable-law route has a separate individual-enforcement requirement that these facts exclude.'])

law('Privacy','The archive split',
  'A private APP entity holds two expired sets of identity checks. No permitted purpose remains. A court order requires retention of one set. How should the records team apply APP 11?',
  'Neither set is a Commonwealth record. There is no other retention rule. Both sets remain identifiable.',
  [privacy('Sch 1, APP 11.1–11.3',422)],
  ['Protect the ordered set. Take reasonable technical and organisational steps to destroy or de-identify the other.', 'APP 11.2 excludes information subject to the retention order. APP 11.1 still protects held information and APP 11.3 requires technical and organisational measures.'],
  ['Encrypt both sets indefinitely because encryption satisfies the disposal obligation for personal information.', 'Recoverable encryption protects information but does not by itself destroy or de-identify it.'],
  ['De-identify both sets immediately because the original purpose for collection has ended.', 'The court order requires one set to be retained. Its specific terms must be respected.'],
  ['Retain both until the order expires because they were collected using one verification process.', 'The retention requirement covers only the specified information. Sharing a collection process creates no blanket exception.'])

law('Privacy','Human in the decision',
  'On 12 December 2026, an APP entity uses an automated score as a substantial, direct input to lending decisions. A person signs every refusal. What must its APP privacy policy explain about this workflow?',
  'Personal information feeds the score. Decisions can reasonably be expected to significantly affect an applicant’s interests. No decisions are solely automated.',
  [['Privacy reforms · Sch 1 Pt 15 item 88, APP 1.7–1.9','https://www.legislation.gov.au/C2024A00128/asmade/2024-12-10/text/1/pdf#page=64'],
   ['Privacy and Other Legislation Amendment Act 2024 · s 2, item 7','https://www.legislation.gov.au/C2024A00128/asmade/2024-12-10/text/1/pdf#page=6']],
  ['Describe the kinds of personal information used and the kinds of decisions the program supports.', 'From 10 December 2026, APP 1.7–1.9 also cover qualifying assisted decisions. A human signatory does not remove this transparency duty.'],
  ['Describe the software only after it gains authority to approve or decline without a person.', 'A substantial and direct automated contribution can qualify even where a person makes the final decision.'],
  ['Publish each applicant’s score and the model’s exact decision thresholds in the privacy policy.', 'APP 1.8 concerns categories of information and decisions. Individual scores and model internals are outside that requirement.'],
  ['List only the inputs because the disclosure of decision types applies solely to automated approvals.', 'APP 1.8(c) covers qualifying assisted decisions. Refusals are included too.'])

law('Critical infrastructure','A Friday outage',
  'A responsible entity first knows at 08:00 Friday that a cyber incident is causing a significant availability impact on a covered asset. It reports orally at 10:00 Friday. What are the two outer deadlines?',
  'Part 2B applies. No exemption or clock changes. Give the initial reporting limit and the written follow-up deadline.',
  [soci('s 30BC(1)–(5)',92)],
  ['Friday 20:00 for the first report and Monday 22:00 for the written record.', 'Section 30BC requires reporting as soon as practicable within 12 hours of awareness. The approved written record is due within 84 hours of the actual oral report.'],
  ['Friday 20:00 for the first report and Monday 20:00 for the written record.', 'This calculates the 84 hours from awareness. The oral report starts the second clock.'],
  ['Friday 20:00 for the first report and Sunday 10:00 for the written record.', 'The 48-hour follow-up applies to the other incident category under s 30BD.'],
  ['Monday 08:00 for the first report and Sunday 10:00 for the written record.', 'Those are the 72-hour and 48-hour calculations for the other reporting category.'])

law('Critical infrastructure','Before the event',
  'At 09:00 Monday a responsible entity becomes aware of an imminent cyber incident likely to have a relevant confidentiality impact. What does Part 2B require if the report is oral?',
  'Covered asset. No actual or significant availability impact. No written-record exemption. All times use the same clock.',
  [soci('s 30BD(1)–(5)',93),soci('s 30BC(1)',92)],
  ['Report as soon as practicable by Thursday 09:00, then in writing within 48 hours of reporting.', 'Section 30BD includes imminent incidents with likely relevant impact. The initial outer period is 72 hours. The approved written record follows the oral report within 48 hours.'],
  ['Report by Monday 21:00 and give the written record within 84 hours of reporting.', 'The critical availability trigger under s 30BC is absent.'],
  ['Start a 72-hour reporting clock only after actual loss of confidentiality is confirmed.', 'The duty can arise before the incident occurs where the relevant impact is likely.'],
  ['Report by Thursday 09:00 and provide the written record within 48 hours of awareness.', 'The second period runs from the oral report. It does not start at initial awareness.'])

law('Cyber Security Act','Payment by another party',
  'A small operator is responsible for an asset covered by SOCI Part 2B. Another entity made an extortion payment on its behalf on Monday. The operator learns of it at 14:00 Wednesday. What is its payment-report deadline?',
  'Turnover is below the ordinary business threshold. The incident, demand, connection to Australia and directly related payment satisfy the other conditions. No time change.',
  [cyber('s 26(1)–(2)',37),cyber('s 27(1)–(2)',38)],
  ['Saturday 14:00, measured from awareness of the payment made on its behalf.', 'Section 26(2)(b) covers this responsible entity independently of turnover. Section 27(1) gives 72 hours from awareness where another entity paid on its behalf.'],
  ['Thursday at the original payment time, regardless of the operator’s knowledge.', 'For this operator the relevant event is learning that another entity paid on its behalf.'],
  ['Monday 14:00, allowing three business days from the operator’s awareness.', 'The statute specifies elapsed hours. A weekend does not pause that period.'],
  ['No report by the operator because its annual turnover is below the threshold.', 'Section 26(2)(b) provides a separate route for responsible entities with Part 2B assets.'])

law('Prudential supervision','A regulator abroad',
  'An Australian bank learns about an information security incident and notifies an overseas regulator that same hour. Its own assessment excludes actual and potential material impact. What does CPS 234 require?',
  'The recipient is a regulator. No prior APRA notification covers this incident.',
  [cps(234,35,'(b)')],
  ['Notify APRA as soon as possible, within 72 hours of incident awareness.', 'CPS 234 para 35(b) separately captures an incident notified to another domestic or foreign regulator. The material-impact limb is an alternative.'],
  ['Wait for financial materiality before counting 72 hours from reassessment.', 'Notification to another regulator is an independent trigger on these facts.'],
  ['Notify within 10 business days because no material loss has crystallised.', 'The 10-business-day rule concerns a qualifying material control weakness, a different reporting event.'],
  ['Keep a record only, since the notification went outside Australia.', 'Paragraph 35(b) expressly includes regulators in other jurisdictions.'])

law('Prudential supervision','The long remediation',
  'A bank discovers a material information security control weakness. It already expects the fix cannot be completed in a timely manner. When must it notify APRA under the specific weakness rule?',
  'There is no associated security incident. The next scheduled risk committee meeting is in three weeks.',
  [cps(234,36)],
  ['As soon as possible, within 10 business days after becoming aware.', 'CPS 234 para 36 applies to this material weakness and expected delay. The entity need not wait for remediation to fail.'],
  ['Within 72 hours after a business owner accepts the residual risk.', 'The incident clock does not govern this weakness. Risk-owner acceptance is not the trigger.'],
  ['As soon as possible, within 10 calendar days after committee review.', 'Paragraph 36 uses business days from awareness, independent of the meeting calendar.'],
  ['Within 10 business days after the planned remediation date is missed.', 'Expected inability to remedy in time already exists. A missed deadline is unnecessary.'])

law('Prudential supervision','A disrupted critical service',
  'An APRA-regulated bank’s payment service crosses its approved disruption tolerance at 16:00 Tuesday after a physical equipment failure. Which specific disruption notice must it give?',
  'The service is a critical operation. No information security incident is involved. Use the CPS 230 version effective July 2026.',
  [cps(230,41),cps(230,32)],
  ['Notify as soon as possible by Wednesday 16:00, covering actions, impact, disruption and expected recovery.', 'CPS 230 para 41 requires notice within 24 hours once disruption exceeds tolerance. Include the nature, response, likely business impact and expected time to normal operations.'],
  ['Notify by Friday 16:00 if projected financial loss is material and attach the recovery plan.', 'The separate operational risk incident provision does not displace the specific out-of-tolerance disruption notice.'],
  ['Notify within 24 hours after normal service returns, attaching final reconciliation figures.', 'Recovery does not start this clock. The notice includes an expected recovery timeframe.'],
  ['Notify within 10 business days if engineering expects a delayed equipment replacement.', 'The information security weakness provision does not govern this physical service disruption.'])

law('Prudential supervision','The local counterparty',
  'A bank is about to enter a material arrangement for a service performed entirely overseas. The supplier is incorporated in Australia. When does the offshoring notification to APRA fall due?',
  'The supplier’s Australian office signs the agreement. Staff performing the service and the relevant data are offshore.',
  [cps(230,60,'(b), footnote 16')],
  ['Before the bank enters the arrangement, based on where the service is performed.', 'CPS 230 para 60(b) and footnote 16 include Australian-incorporated providers delivering the service offshore. Prior notification is required.'],
  ['Only after signing, within the 20-business-day window for critical-operation agreements.', 'Paragraph 60(a) concerns a separate trigger. It does not replace prior offshoring notice.'],
  ['Before the first live transfer but after the bank signs its binding agreement.', 'The trigger is entry into the arrangement. A later transfer deadline would be too late.'],
  ['At the annual register submission because the supplier is domestically incorporated.', 'Corporate domicile cannot exclude this arrangement when delivery occurs offshore.'])

law('Prudential supervision','A domestic amendment',
  'A bank materially changes an agreement supporting a critical operation. All services remain physically in Australia, although the supplier is incorporated abroad. Which CPS 230 agreement notice applies?',
  'Assume no other offshoring, relevant offshore personnel or data, exemption or APRA direction.',
  [cps(230,60,'(a)–(b), footnote 16')],
  ['Notify as soon as possible, within 20 business days after the material change.', 'CPS 230 para 60(a) covers material changes to critical-operation service agreements. Under footnote 16, foreign incorporation alone does not constitute offshoring.'],
  ['Notify before signing because foreign incorporation automatically makes the service offshore.', 'The physical location of service delivery controls this distinction.'],
  ['Notify within 20 calendar days after the first invoice under the changed terms.', 'The unit is business days and the relevant event is the material agreement change.'],
  ['Update the annual register only because the agreement was previously reported.', 'The duty covers material changes as well as entry into an agreement.'])
