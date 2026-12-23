DynamoDB has two ways to pay for read and write work. With **provisioned** capacity you reserve a fixed amount per second. With **on-demand** capacity you reserve nothing and pay per request.

**Why care:** the choice decides what happens in a traffic spike: errors, or a bigger bill.

**The units.** Work is measured in capacity units.
- One **read capacity unit (RCU)** = one **strongly consistent** read per second (a read guaranteed to see the latest write) of an item up to 4 KB. An **eventually consistent** read, which may be a moment behind, costs half.
- One **write capacity unit (WCU)** = one write per second of an item up to 1 KB.

Bigger items use more units. Reading a 6 KB item strongly consistent costs 2 RCU; eventually consistent costs 1.

**Provisioned mode.** You set, say, 100 WCU and pay for them every hour, used or not. When a spike asks for more, the extra requests are **throttled**: DynamoDB refuses them with an error, and the SDK (the AWS library in your code) retries after a pause. Users see slow responses or failures. **Auto scaling** can raise the setting, but it watches metrics over minutes, so a sudden spike still throttles first.

**On-demand mode.** You set nothing. Capacity follows traffic and you pay per read and write request. A spike is absorbed. Each request costs more than in provisioned mode, so steady heavy traffic costs more. A jump far beyond anything the table has served before can still briefly throttle.

**Choosing.**
- New, unpredictable, spiky or often idle: **on-demand**.
- Steady, predictable traffic: **provisioned** with auto scaling, which is cheaper per request.

Neither mode fixes a **hot partition**: one partition key that gets most of the traffic is limited either way.

> Provisioned mode reserves read and write units per second: cheaper for steady load, but spikes above it are throttled while auto scaling catches up. On-demand charges per request and absorbs spikes, at a higher unit price. Pick by how predictable traffic is.
