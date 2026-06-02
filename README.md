# DockOps mobile app prototype

A mobile-first static prototype for a streamlined marine construction operations
app. The interface is intentionally organized around the actions that matter most
in the field and office:

- Daily labor entry and assignment to active jobs
- Alerts for jobs missing expected labor or materials
- Cash-flow view: US Bank balance - future expenses over $1k + outstanding invoices
- Project alerts, task deadlines, P&L glance, and voice-to-next-step drafting
- Sales/CRM lead view with QuickBooks estimate access and click-to-call/SMS/email
- Email triage with suggested replies tied to sales and project follow-up
- Pricing page for QuickBooks estimate items plus manual categorization

## Run locally

No build step is required.

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
