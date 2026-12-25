A Lambda function receives events, but browsers and mobile apps speak HTTP. **Amazon API Gateway** sits between them: a managed front door that gives your API a public HTTPS address and turns each HTTP request into a function call.

**What it does for every request**
1. **Receives** it at the API's address, for example `GET https://api.example.com/orders/42`. AWS runs and scales the gateway; there are no servers for you to manage.
2. **Matches a route**: the method plus a path pattern, such as `GET /orders/{id}`. Each route points at an **integration**, the backend that does the work, usually a Lambda function.
3. **Runs checks** before your code runs: who is calling (authorisation) and how often (throttling). Failing requests are rejected by the gateway itself.
4. **Calls the integration.** With a **Lambda proxy integration**, the whole request (path, query string, headers, body) arrives as the `event` dict.
5. **Builds the response** from what the function returns.

```python
import json

def handler(event, context):
    order_id = event["pathParameters"]["id"]          # "42"
    return {"statusCode": 200,
            "body": json.dumps({"id": order_id, "status": "shipped"})}
# client receives: HTTP 200  {"id": "42", "status": "shipped"}
```

**One limit to remember.** The gateway waits for the function synchronously, and by default it gives up after about 29 seconds. Long jobs should return quickly ("accepted, here is a job id") and finish in the background.

**HTTP API vs REST API**, a common question. Both are kinds of API Gateway API.
- **HTTP API**: simpler, cheaper and faster. It covers most Lambda-backed APIs, including token-based (JWT) sign-in checks.
- **REST API**: more features, at a higher price: API keys with per-client usage plans, request validation, response caching, and reshaping requests and responses.
- Choose HTTP API unless you need one of those features.

**Why use it** instead of your own web server: no servers to patch or scale, checks applied once for every route, and you pay per request.

> API Gateway is the managed HTTPS front door of a serverless API. It matches method and path to a route, applies auth and throttling, calls the integration (usually Lambda, passing the request as the event) and returns its result as the HTTP response. HTTP APIs are simpler and cheaper; REST APIs add keys, validation and caching.
