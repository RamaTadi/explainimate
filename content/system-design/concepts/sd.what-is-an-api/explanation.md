An **API** (application programming interface) is the list of requests a program agrees to accept, and the answers it promises to give back. It lets one program use another without knowing how the other is built.

**A restaurant picture.** You don't walk into the kitchen. You read the menu, tell the waiter your order, and food comes back. The menu is the API: a fixed list of what you may ask for. The kitchen is hidden, and it can change its cooks or ovens without you noticing.

**A real example.** A weather service publishes this API:

```text
GET /weather?city=<name>   ->  the current temperature
GET /forecast?city=<name>  ->  the next days
```

A phone app sends a request that matches the list:

```text
GET /weather?city=Paris
```

and gets back **structured data**, usually **JSON** (a simple text format of names and values) that code can read directly:

```json
{"city": "Paris", "temp_c": 18}
```

The values are illustrative. The app never sees the service's code or database, only this contract.

**Why both sides want it.**
- **The caller** can be written by a different team, in a different language, knowing only the published requests and responses.
- **The provider** can rewrite its code or swap its database freely. As long as the same requests give the same shape of response, every caller keeps working.
- A request that is not on the list, such as "let me read your database", is simply rejected. That protects the internals.

**API vs library.** A **library** is code you load into your own program and call as normal functions, like `math.sqrt(16)` in Python. Its functions are also an API, but they run inside your program. A **web API** runs on someone else's server, and you call it over the network with HTTP. So a web API call can be slow or fail, which a local function call almost never does.

> An API is a contract: the requests a program accepts and the responses it promises. Callers depend only on that contract, so the provider can change its insides freely. A web API is called over the network; a library is called inside your own program.
