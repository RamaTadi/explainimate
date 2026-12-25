Four classic web attacks, each abusing a different kind of trust, each with a standard defence.

**SQL injection: input becomes code.** The app pastes user input straight into a SQL query:

```python
name = "' OR '1'='1"                     # what the attacker types
sql = f"SELECT * FROM users WHERE name = '{name}'"
# SELECT * FROM users WHERE name = '' OR '1'='1'   -> every row
cur.execute("SELECT * FROM users WHERE name = ?", (name,))   # -> no rows
```

The quote in the input closes the string, and `OR '1'='1'` is always true. **Defence: parameterized queries.** The `?` placeholder sends the input separately, as a value, so it can never become part of the SQL.

**XSS (cross-site scripting): the attacker's script runs in other users' browsers.** An attacker posts a comment containing `<script>…</script>`. The site shows it to every visitor. Their browsers run it as if the site wrote it, so it can read their data or act as them. **Defence: escape output.** Turn `<` into `&lt;` so the comment shows as text.

**CSRF (cross-site request forgery): another site makes your browser send a request.** You are logged in to your bank, so your browser holds its cookie (a value it sends to that site on every request). You visit an evil page. It contains a hidden form that posts `transfer?to=attacker` to your bank. Your browser attaches the bank cookie automatically, so the bank sees a genuine-looking request. The evil site never read the cookie; it did not need to. **Defence: a CSRF token**, a random value the bank puts in its own forms and checks on submit, which other sites cannot read. **SameSite cookies** also tell the browser not to send the cookie on requests started by other sites.

XSS runs the attacker's code *inside* the trusted site. CSRF stays on the attacker's site and borrows your browser's cookies.

**DDoS (distributed denial of service): a flood.** Thousands of hijacked machines send traffic, so real users cannot get through. **Defence:** absorb and filter traffic at the edge (a CDN or scrubbing service in front of you), rate-limit each client, and keep spare capacity to scale out.

> SQL injection: input becomes code, so use parameterized queries. XSS: attacker script runs in victims' browsers, so escape output. CSRF: another site sends requests with your cookies, so use CSRF tokens and SameSite. DDoS: a flood, so filter, rate-limit, scale.
