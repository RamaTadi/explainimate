An **AWS account** is the container that holds everything you create on AWS and receives one bill for it. You open one with an email address, a password and a payment method.

Why care: the most common beginner story is a surprise bill. "How do you avoid one?" is a real first-round question.

**The free tier.** New accounts get a limited **free tier**: small amounts of some services at no charge, plus a few allowances that never expire. It is an allowance, not a safety net. On a normal paid account, usage beyond it is billed at regular rates, and nothing switches off when you cross the line.

**The example (illustrative numbers).** You try a tutorial, launch a server in a Region you rarely look at, and forget it. For ten days you stay inside the free allowance. Then the free hours run out and the server costs about $1.20 a day. By the end of the month the bill is $24, and you only find out when it arrives.

**The fix: a budget with alerts.** **AWS Budgets** lets you set a monthly amount, say $10, and email you when:
- **actual** spend crosses a share of it, for example 80% or 100%, or
- **forecast** spend, AWS's projection of where the month will end, is heading over it.

In the example, the forecast alert fires on day 14, because spend is growing toward $24. The actual alert fires around day 18, when real spend passes $10. Either email gives you days to react instead of finding out at month end.

**An alert is only a warning.** It does not stop or delete your server. You must find the resource and stop it. Most surprise bills come from things left running: servers, databases, or network add-ons that charge by the hour even when idle.

**Rule of thumb, day one on a new account:**
1. Create a budget with actual and forecast alerts.
2. When you finish an experiment, delete what you created, and check every Region you used.
3. Protect the account's main sign-in; the root user and MFA concepts cover how.

> I set an AWS Budget on day one with alerts on actual and forecast spend, because the free tier is a limited allowance and nothing stops automatically. Alerts only warn, so I also delete unused resources and check every Region.
