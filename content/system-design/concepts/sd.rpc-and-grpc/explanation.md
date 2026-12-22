An **RPC** (remote procedure call) lets your code call a function that runs on another machine, using the same syntax as calling a local function. It is REST's main alternative between services.

**What it looks like.** In an orders service:

```python
user = stub.GetUser(GetUserRequest(id=7))  # runs on the users service
print(user.name)                           # Ana
```

It reads like a local call, but `GetUser` runs on another computer.

**How it works.** A **stub** is helper code generated for you that stands in for the remote function.
1. The client stub packs the function name and arguments into a message. Turning data into bytes like this is called **serialisation**.
2. The message travels over the network to the users service.
3. A server stub unpacks it, calls the real `GetUser`, and packs the result.
4. The reply travels back, and the client stub hands you an ordinary return value.

**gRPC** is a widely used open-source RPC framework. You describe the service once, in a schema file written in **Protocol Buffers** (protobuf), a language for defining messages:

```proto
service Users { rpc GetUser (GetUserRequest) returns (User); }
message GetUserRequest { int32 id = 1; }
message User { int32 id = 1; string name = 2; }
```

Code for both sides is generated from this file, so both sides agree on the types. Messages are **binary**: each field is sent as its number (`1`, `2`) plus a compact value, not as text with field names like JSON. That makes them smaller and faster for computers to read, but not human-readable.

**REST vs gRPC.**
- **REST with JSON:** resources and HTTP methods, readable text, easy to try with simple tools, and works directly from browsers. Best for public APIs.
- **gRPC:** function calls, binary messages, a strict shared schema, and support for **streaming** (many messages over one call). Best for fast internal service-to-service calls. Browsers cannot call it directly without a translating proxy.

**The trap.** An RPC only *looks* local. It still crosses the network, so it can be slow or fail. Every call needs a timeout and error handling.

> An RPC calls a remote function as if it were local: a stub serialises the arguments, sends them, and unpacks the reply. gRPC defines calls in a protobuf schema and sends compact binary messages, so it suits internal service calls; REST with JSON suits public and browser APIs.
