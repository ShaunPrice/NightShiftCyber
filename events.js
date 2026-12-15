export const events = [
  {
    "id": "offshore",
    "title": "Night Desk Moves Offshore",
    "from": "Grace Okafor · SOC Manager",
    "brief": "From March our overnight monitoring moves to the partner team in Manila. I can pair you with them for a six-week handover, or redeploy you onto day-shift threat hunting now. Which do you want?",
    "choices": [
      [
        "Run the six-week paired handover on overnight hours",
        "The Manila team trusts you fast, but six more weeks of nights leave you hollow.",
        {
          "energy": -12,
          "trust": 8,
          "network": 6,
          "weeks": 6
        }
      ],
      [
        "Take the day-shift threat hunting redeployment now",
        "Daylight feels amazing. The handover runbook you left is thin, and the first overnight incident lands on Grace.",
        {
          "energy": 8,
          "trust": -7,
          "skill": 6
        }
      ],
      [
        "Record a handover pack, then move to days in two weeks",
        "A tidy compromise. Grace approves, though the recordings eat your weekends and some questions still go unanswered.",
        {
          "energy": -6,
          "trust": 4,
          "skill": 3,
          "weeks": 2
        }
      ]
    ]
  },
  {
    "id": "childcare",
    "title": "Newborn Meets the On-Call Roster",
    "from": "Daniel Reyes · Operations Director",
    "brief": "Congratulations again on the baby. The on-call roster for next quarter is due Friday and I need to know where you fit. Do you want to stay on rotation, drop to part-time, or take more leave?",
    "choices": [
      [
        "Stay on the full on-call rotation",
        "Your pager and the baby wake you in shifts. Daniel notices you never miss a page.",
        {
          "energy": -14,
          "trust": 7,
          "skill": 4
        }
      ],
      [
        "Move to four days a week with no on-call",
        "You make bath time most nights. Payroll trims your salary and the promotion conversation quietly pauses.",
        {
          "energy": 10,
          "trust": -5,
          "weeks": 4
        }
      ],
      [
        "Take two extra months of unpaid parental leave",
        "Those months are irreplaceable. You return to new tools, a new colleague and rusty skills.",
        {
          "energy": 14,
          "network": -4,
          "skill": -8,
          "weeks": 8
        }
      ]
    ]
  },
  {
    "id": "automation",
    "title": "The Triage Bot Takes Tier One",
    "from": "Fatima Haddad · Head of Security Operations",
    "brief": "The vendor's AI triage agent now closes most tier-one alerts on its own. The tier-one work you own is shrinking fast and I have to show the board a plan. Will you train it, retrain yourself, or push back?",
    "choices": [
      [
        "Volunteer to tune and supervise the AI triage agent",
        "You become the person who understands its blind spots. Some colleagues think you helped automate them out.",
        {
          "trust": 5,
          "network": -7,
          "skill": 9
        }
      ],
      [
        "Enrol in a cloud detection engineering course after hours",
        "Your evenings vanish into labs, but the new skills travel well. Fatima wanted you on the rollout.",
        {
          "energy": -10,
          "trust": -4,
          "skill": 12,
          "weeks": 6
        }
      ],
      [
        "Document every case the agent got wrong and escalate it",
        "Your evidence slows a risky rollout. Fatima respects it, but the vendor now sees you as an obstacle.",
        {
          "energy": -6,
          "trust": 4,
          "network": -5
        }
      ]
    ]
  },
  {
    "id": "politics",
    "title": "Your Analysis, Liam's Slides",
    "from": "Hana Kowalski · Colleague, Risk Team",
    "brief": "Your manager Liam just presented your fraud-trend analysis to the executive committee without your name on a single slide. The CFO wants a follow-up by Friday. What are you going to do?",
    "choices": [
      [
        "Raise it privately with Liam and ask for co-authorship",
        "Liam apologises smoothly and adds your name. Your next one-on-one feels noticeably cooler.",
        {
          "energy": -4,
          "trust": -6,
          "network": 5
        }
      ],
      [
        "Let it go and send the follow-up through Liam",
        "Liam owes you one and says so. The CFO still has no idea who you are.",
        {
          "trust": 8,
          "network": -6
        }
      ],
      [
        "Email the follow-up to the CFO directly, copying Liam",
        "The CFO replies to you by name within the hour. Liam stops inviting you to planning.",
        {
          "trust": -12,
          "network": 10
        }
      ]
    ]
  },
  {
    "id": "training",
    "title": "One Funded Certification Seat",
    "from": "Ana Silva · Learning and Development Lead",
    "brief": "I've got one funded certification seat this year and your name is on the shortlist. It's a five-week classroom course with an exam, or I can release the money and you self-study. Which suits you?",
    "choices": [
      [
        "Take the funded classroom course and sit the exam",
        "The credential lands on your profile. Five weeks away leaves colleagues covering your queue.",
        {
          "trust": -4,
          "network": 5,
          "skill": 10,
          "weeks": 5
        }
      ],
      [
        "Release the seat to a colleague and build a home lab",
        "Your colleague is genuinely grateful. You learn deeply, but at midnight, with nothing to show recruiters.",
        {
          "energy": -9,
          "trust": 7,
          "skill": 7
        }
      ],
      [
        "Ask to split the budget across two shorter online modules",
        "Ana agrees after some haggling. The modules are practical, but neither carries weight with hiring panels.",
        {
          "trust": 3,
          "network": -4,
          "skill": 6
        }
      ]
    ]
  },
  {
    "id": "freeze",
    "title": "Promotions Frozen Until July",
    "from": "Marcus Bell · Chief Operating Officer",
    "brief": "We're freezing all hiring and promotions until next financial year, so your step up is on hold. I can offer a lead title without the pay rise, or we revisit in July. Which works for you?",
    "choices": [
      [
        "Accept the lead title and the extra responsibility now",
        "The title helps your CV and the team looks to you. The payslip stays exactly the same.",
        {
          "energy": -10,
          "trust": 5,
          "network": 6
        }
      ],
      [
        "Decline the title and wait for the July round",
        "Your evenings stay your own. Marcus notes you declined, and July budgets are never guaranteed.",
        {
          "energy": 6,
          "trust": -5,
          "weeks": 8
        }
      ],
      [
        "Quietly update your CV and take recruiter calls",
        "Two recruiters call back within a week. A colleague spots your refreshed profile and tells Marcus.",
        {
          "energy": -3,
          "trust": -8,
          "network": 9
        }
      ]
    ]
  },
  {
    "id": "illness",
    "title": "Five Hours Each Way",
    "from": "Tom · Your brother",
    "brief": "Dad's scans came back and he needs weekly treatment in Sydney for two months. It's five hours each way from Wagga and I can't do all the driving. Can you take leave, or do we work something else out?",
    "choices": [
      [
        "Take two months of leave and do the driving",
        "You make every appointment with Dad. Work moves on, and your leave balance hits zero.",
        {
          "energy": 5,
          "network": -4,
          "skill": -5,
          "weeks": 8
        }
      ],
      [
        "Split driving with Tom and work remotely on treatment days",
        "Laptop in waiting rooms works, mostly. Your manager appreciates it, but you're running on fumes.",
        {
          "energy": -11,
          "trust": 8
        }
      ],
      [
        "Book patient transport for Dad and visit on weekends",
        "Dad gets there safely and work stays steady. Tom says it feels like outsourcing family.",
        {
          "energy": -8,
          "trust": 5,
          "skill": 4
        }
      ]
    ]
  },
  {
    "id": "travel",
    "title": "No Budget for Melbourne",
    "from": "Rachel Lim · Finance Business Partner",
    "brief": "Finance has knocked back every interstate trip this quarter, including your Melbourne conference. I know you'd lined up meetings there. Do you want to self-fund, watch online, or try a leaner pitch?",
    "choices": [
      [
        "Self-fund the trip and use annual leave days",
        "The hallway conversations are gold. Your savings and leave balance both take a hit.",
        {
          "energy": -8,
          "network": 10,
          "skill": 3
        }
      ],
      [
        "Watch the livestream and share notes with the team",
        "You absorb solid content and Rachel loves the write-up. The people you meant to meet move on.",
        {
          "trust": 5,
          "network": -3,
          "skill": 6
        }
      ],
      [
        "Rebuild the case for Finance as a one-day trip",
        "Finance approves a day trip. You catch two meetings and a 9pm flight home.",
        {
          "energy": -7,
          "trust": 3,
          "network": 5
        }
      ]
    ]
  },
  {
    "id": "talk",
    "title": "Comms reviews your draft",
    "from": "Olivia Mensah · Head of Communications",
    "brief": "You drafted a talk about last year's phishing wave, but Legal and I can't approve it as written. It reveals too much about Meridian's controls. Will you rewrite, withdraw, or go unbranded?",
    "choices": [
      [
        "Rewrite it as a generic lessons talk Comms can approve",
        "Communications clears the revised outline for a future call for papers. The committee will decide who speaks.",
        {
          "energy": -6,
          "trust": 5,
          "network": 6
        }
      ],
      [
        "Withdraw the talk and keep the goodwill with Comms",
        "Olivia promises to back your next proposal. You can wait for another call for papers.",
        {
          "trust": 8,
          "network": -7
        }
      ],
      [
        "Submit an independent proposal without employer branding or examples",
        "Communications flags the submission as skirting policy. The committee has yet to select speakers.",
        {
          "trust": -10,
          "network": 9,
          "skill": 4
        }
      ]
    ]
  },
  {
    "id": "breach",
    "title": "Week Three of the Surge",
    "from": "Jordan Clarke · Incident Commander",
    "brief": "We're three weeks into this attack surge and half the team is running on caffeine. I need someone in the weekend war room again. Can you cover it, or do we need another plan?",
    "choices": [
      [
        "Cover the weekend war room again",
        "The team leans on you and you deliver. By Monday your hands won't stop shaking.",
        {
          "energy": -15,
          "trust": 10,
          "skill": 4
        }
      ],
      [
        "Propose a strict rotation with mandatory days off for everyone",
        "Jordan adopts it and people finally sleep. Executives grumble as response times slip.",
        {
          "energy": 8,
          "trust": -5,
          "network": 4
        }
      ],
      [
        "Say no this time and take the weekend fully offline",
        "You sleep twelve hours and see daylight. Jordan covers it and is curt on Monday.",
        {
          "energy": 12,
          "trust": -9
        }
      ]
    ]
  },
  {
    "id": "boom",
    "title": "Harbourline Offers Thirty Per Cent",
    "from": "Chloe Brennan · Recruiter, Harbourline Capital",
    "brief": "Harbourline is building a new security team and your name keeps coming up. We can offer thirty per cent more and hybrid work, but need an answer within a week. Shall I set up the final interview?",
    "choices": [
      [
        "Take the interview and accept if the offer is real",
        "The recruiter schedules an interview. All five answers must pass before the hiring draw.",
        {
          "energy": -2,
          "network": 2
        }
      ],
      [
        "Use the offer to negotiate a counter-offer at Meridian",
        "Meridian matches most of it. Your manager pays up but quietly starts succession planning.",
        {
          "energy": 6,
          "trust": -7
        }
      ],
      [
        "Decline politely and stay on the project you started",
        "You see the project through and earn credibility. That thirty per cent stings every payday.",
        {
          "trust": 8,
          "network": -4,
          "skill": 5
        }
      ]
    ]
  },
  {
    "id": "redundancy",
    "title": "Your Role Is Redundant",
    "from": "Priyanka Rao · HR Business Partner",
    "brief": "I'm sorry to tell you your role is redundant in the restructure. You can take the package and look outside, or move to fraud operations at the same level. I need your answer by Thursday.",
    "choices": [
      [
        "Take the redundancy package and job-hunt externally",
        "The payout buys breathing room, but the search drags and every rejection stings.",
        {
          "energy": -6,
          "network": 9,
          "weeks": 6
        }
      ],
      [
        "Accept reassignment to fraud operations",
        "Salary and tenure survive. The work is unfamiliar and the learning curve is brutal.",
        {
          "energy": -9,
          "trust": 5,
          "skill": 6
        }
      ],
      [
        "Negotiate a six-week transition project before you decide",
        "Priyanka agrees. You gain time and visibility, but the uncertainty follows you home nightly.",
        {
          "energy": -10,
          "trust": 4,
          "network": 5,
          "weeks": 6
        }
      ]
    ]
  },
  {
    "id": "grief",
    "title": "After Rose's Funeral",
    "from": "Kwame Asante · Your Manager",
    "brief": "I'm so sorry about your grandmother, Rose. You have five days of compassionate leave, and I can approve more unpaid time. Do you want it, or would routine help more?",
    "choices": [
      [
        "Take the full five days and two extra unpaid weeks",
        "You grieve properly with family. Coming back, the backlog feels like a wall.",
        {
          "energy": 12,
          "skill": -4,
          "weeks": 3
        }
      ],
      [
        "Take the five days, then return to a lighter workload",
        "Kwame shields you from escalations. Colleagues absorb the extra load and some notice.",
        {
          "energy": 5,
          "trust": 4,
          "network": -4
        }
      ],
      [
        "Return after two days and throw yourself into work",
        "Busy days keep the sadness at bay. It arrives weeks later, all at once.",
        {
          "energy": -12,
          "trust": 6,
          "skill": 4
        }
      ]
    ]
  },
  {
    "id": "vendor",
    "title": "Partner Team Wants Access",
    "from": "Arjun Mehta · Delivery Lead, Partner Team",
    "brief": "My team in Pune keeps getting left off your incident calls and waiting hours for access. We want to help, but we're working blind. Can you grant standing access, or include us another way?",
    "choices": [
      [
        "Grant standing read access and add them to incident calls",
        "Arjun's team starts catching issues overnight. Risk asks pointed questions about least privilege.",
        {
          "trust": -6,
          "network": 9
        }
      ],
      [
        "Set up just-in-time access with approvals and a shared channel",
        "Safer and fairer, but building it eats three weeks and odd-hour approvals.",
        {
          "energy": -9,
          "trust": 6,
          "network": 5,
          "weeks": 3
        }
      ],
      [
        "Keep access as is and send a weekly written summary",
        "Audit is happy. Arjun's team feels like outsiders and stops flagging things early.",
        {
          "trust": 6,
          "network": -8
        }
      ]
    ]
  },
  {
    "id": "model",
    "title": "New Model Breaks the Playbooks",
    "from": "Wei Zhang · Platform Engineering Lead",
    "brief": "The new AI model release changed how our assistant summarises alerts, and half our playbooks now produce rubbish. Leadership wants it fixed this sprint. Do we roll back, rebuild, or run both?",
    "choices": [
      [
        "Roll back to the old model and freeze changes for a quarter",
        "Everything works again by Friday. Meanwhile other teams learn the new tools without you.",
        {
          "energy": 4,
          "trust": 6,
          "skill": -6
        }
      ],
      [
        "Rebuild the playbooks on the new model this sprint",
        "You learn the new model inside out, via late nights and one embarrassing outage.",
        {
          "energy": -10,
          "trust": -4,
          "skill": 12
        }
      ],
      [
        "Run both models side by side for a month",
        "The evidence settles the debate, but the doubled compute bill needs explaining.",
        {
          "energy": -5,
          "skill": 7,
          "weeks": 4
        }
      ]
    ]
  },
  {
    "id": "network",
    "title": "Breakfasts With Helen",
    "from": "Helen Fraser · Retired CISO",
    "brief": "I'd be happy to mentor you this year, but it's fortnightly 7am breakfasts in North Sydney and real homework. If that's too much, I can just introduce you around. What would help most?",
    "choices": [
      [
        "Commit to a year of fortnightly breakfasts with Helen",
        "Helen's frank advice reshapes your thinking. The 5:45am alarms are brutal.",
        {
          "energy": -10,
          "network": 8,
          "skill": 6
        }
      ],
      [
        "Take a few warm introductions instead of formal mentoring",
        "Three good coffees, three new contacts, but no one helping you decide what's next.",
        {
          "energy": -3,
          "network": 7
        }
      ],
      [
        "Suggest a monthly group circle including two colleagues",
        "Your colleagues are grateful, though Helen's advice gets spread thin across three.",
        {
          "energy": -4,
          "trust": 7,
          "network": 5
        }
      ]
    ]
  },
  {
    "id": "board",
    "title": "Two Projects, One Budget",
    "from": "Margaret Chu · Chief Risk Officer",
    "brief": "The board will fund either your identity security uplift or the CEO's app relaunch next year, not both. The CEO's team is lobbying hard. Will you fight, merge them, or step back?",
    "choices": [
      [
        "Brief board members one by one before the vote",
        "Two directors back you. The CEO hears about the lobbying before the meeting does.",
        {
          "energy": -5,
          "trust": -9,
          "network": 10
        }
      ],
      [
        "Pitch a joint plan securing logins for the relaunched app",
        "Clever framing wins partial funding, but your scope halves and timelines stretch.",
        {
          "energy": -5,
          "trust": 6,
          "skill": 4,
          "weeks": 6
        }
      ],
      [
        "Concede this year for a written commitment next year",
        "The CEO appreciates the grace. A year is a long time to carry known risk.",
        {
          "energy": -4,
          "trust": 9,
          "weeks": 8
        }
      ]
    ]
  },
  {
    "id": "recovery",
    "title": "Graduated Return Before Audit",
    "from": "Aisha Rahman · Your Manager",
    "brief": "Glad you're out of hospital. Your certificate says graduated return, but the audit is in three weeks and only you and Ravi know the controls. How do you want to come back?",
    "choices": [
      [
        "Follow the graduated return plan exactly, starting at three days",
        "Your recovery stays on track. Ravi fronts the audit and collects the praise.",
        {
          "energy": 10,
          "network": -5
        }
      ],
      [
        "Come back full-time to lead the audit preparation",
        "The audit goes smoothly and you're thanked by name. Your recovery stalls for weeks.",
        {
          "energy": -14,
          "trust": 10,
          "network": 4,
          "weeks": 3
        }
      ],
      [
        "Work part-time and coach Ravi to front the audit",
        "Ravi steps up and you share the win, on more calls than your doctor intended.",
        {
          "energy": -6,
          "trust": 5,
          "network": 4
        }
      ]
    ]
  },
  {
    "id": "pay",
    "title": "Pay Cut or Job Cuts",
    "from": "David Osei · Chief Executive",
    "brief": "Revenue is down sharply and I won't pretend otherwise. I'm asking everyone to take a ten per cent cut for six months, or we cut roles instead. Can I count on you?",
    "choices": [
      [
        "Accept the cut and say so publicly to encourage others",
        "Others follow your lead and jobs are saved. Money at home gets very tight.",
        {
          "energy": -10,
          "trust": 10,
          "network": 4
        }
      ],
      [
        "Propose an optional four-day week instead of across-the-board cuts",
        "David adopts it. You get Fridays back, but five days' work squeezes into four.",
        {
          "energy": -6,
          "trust": 7,
          "network": 3
        }
      ],
      [
        "Decline the cut and accept the risk to your role",
        "Your pay stays whole. When the cuts list is drafted, your name comes up.",
        {
          "energy": 6,
          "trust": -12
        }
      ]
    ]
  },
  {
    "id": "keynote",
    "title": "A Keynote Slot Opens Up",
    "from": "Nadia Petrova · Summit Program Chair",
    "brief": "Our opening keynote speaker just pulled out and the committee is seeking proposals. Preparing one clashes with your roundtable. Will you apply?",
    "choices": [
      [
        "Prepare a proposal for the keynote committee",
        "You make time to prepare a proposal. Open Conference papers to choose a topic and check the current deadline.",
        {
          "energy": -12,
          "network": 7,
          "skill": 6
        }
      ],
      [
        "Decline and keep your roundtable seat",
        "Small rooms, real conversations, two genuine allies. Nadia won't ask again soon.",
        {
          "trust": -5,
          "network": 8
        }
      ],
      [
        "Recommend your colleague Tariq for the slot and coach the talk",
        "Your colleague thanks you for the coaching. The committee still has to decide.",
        {
          "energy": -7,
          "trust": 8,
          "network": 4
        }
      ]
    ]
  }
]
