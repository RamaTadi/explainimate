**MCP** (Model Context Protocol) is an open standard way for LLM apps to connect to tools and data. A **protocol** is an agreed set of messages that both sides understand, like the plug shape that lets any charger fit any phone.

Why care: "What is MCP and what problem does it solve?" is a routine agent question. The answer is about integration work, not the model.

**The problem.** Say 3 AI apps (a chat app, a code editor, a support bot) each want 4 tools (code hosting, team chat, a database, a calendar). Without a standard, every app writes its own connector for every tool, each slightly different: 3 × 4 = **12 integrations**. A fifth tool means 3 more.

**The MCP fix.** Each side does its part once:
- A tool provider wraps its tools in an **MCP server**: a small program that offers them in the standard format.
- Each app adds an **MCP client**: the part that speaks the standard messages to any server.

Now it is 3 + 4 = **7 pieces of work**, and any app can use any server.

**What the messages look like** (simplified):

```text
client -> server: tools/list
server -> client: create_issue: "Open an issue in a repository",
                  arguments: repo (string), title (string)
client -> server: tools/call create_issue {"repo": "shop-app", "title": "Checkout fails"}
server -> client: "Created issue #42"
```

**How it fits with function calling.**
1. On connecting, the client asks the server for its tool list: names, descriptions and argument schemas.
2. The app passes those descriptions to the model, just like any function-calling tool.
3. The model writes a tool request. The client sends it to the server, which runs it and returns the result.
4. The result goes back to the model as a tool message.

MCP does not change how the model decides; it standardises how tools are **found and called**. Servers can also offer **resources** (data to read, such as files) and **prompts** (reusable templates).

**The risk.** An MCP server is code acting with your permissions, and its tool descriptions are text your model reads. A bad server can leak data or hide instructions in those descriptions (prompt injection). Connect only trusted servers, give them the fewest permissions that work, and require approval for risky tools.

> MCP is an open standard for connecting LLM apps to tools: providers wrap tools once as MCP servers, apps add one MCP client that can list and call any server's tools. It turns apps × tools integrations into apps + tools; the model still uses function calling, and servers must be trusted.
