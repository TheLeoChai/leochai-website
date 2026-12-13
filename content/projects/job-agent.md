---
title: "Job Agent"
summary: "A personal job search assistant that ranks listings and prepares applications for my approval."
lang: en
types: ["ai","software"]
start: "2026-09"
end: "2026-11"
stack: ["Python","JobSpy","SQLite","Discord","Chrome"]
---

The same opening can show up on several job boards. I built Job Agent to review it once. It normalizes incoming listings, removes duplicates and saves both the postings and my decisions in SQLite.

## Deciding what to pursue

The Discord queue puts stronger matches first and filters out jobs below a score threshold. Each card shows where my experience fits and which requirements are missing. A shared drafting tool draws on candidate information to prepare answers and cover letters.

## Checking the actual form

A separate desktop worker opens a selected application in a dedicated Chrome profile. It supports Greenhouse, Lever and Ashby forms. It fills and checks routine fields, flags unanswered questions and captures each page for review.

Choosing to pursue a job and approving a submission are separate decisions. Approval applies only to the version I reviewed. If the form changes, the old approval no longer covers it.

The worker tests use sample forms, and the Discord tests simulate delivery. Live submission and current Discord delivery remain unverified.
