Every S3 object has a **storage class**: a price plan that trades how cheap it is to keep the data against how costly and how quick it is to read.

**Why care:** most data cools down. An invoice is read daily in its first week, rarely after a month, and almost never after a year, yet it must be kept for years. Paying "hot data" prices for cold data is one of the easiest cloud costs to cut, and "Standard vs IA vs Glacier" is a classic interview question.

**The main classes, hot to cold**

- **S3 Standard**: for data read often. Reads take milliseconds and have no per-GB retrieval fee, but storage is the most expensive.
- **S3 Standard-IA** (Infrequent Access): cheaper storage, still millisecond reads, but each GB read costs a **retrieval fee**, and you pay for a minimum number of days even if you delete sooner.
- **S3 Glacier Instant Retrieval**: cheaper again, for archives read a few times a year, still in milliseconds, with a higher retrieval fee.
- **S3 Glacier Flexible Retrieval** and **S3 Glacier Deep Archive**: the cheapest storage. You cannot read the object directly: you first ask S3 to **restore** a temporary copy, which takes minutes to hours (Deep Archive: hours). For backups and records you hope never to read.

**Two special cases**

- **S3 One Zone-IA** keeps data in a single Availability Zone (AZ). It is cheaper, but the data is lost if that AZ is destroyed, so use it only for data you can re-create.
- **S3 Intelligent-Tiering** watches each object and moves it between tiers based on access, for a small monitoring fee per object. Use it when you can't predict access.

**The trade-off in one line:** colder classes lower the storage bill but raise the cost and wait of each read. A cold class for data you read often can cost *more* than Standard.

**Rule of thumb:** choose by how often and how fast you need the data. Then let lifecycle rules (the next concept) move objects to colder classes as they age.

> Storage classes trade storage price against retrieval cost and speed: Standard for frequent access, Standard-IA and Glacier Instant for rare but fast reads, Glacier Flexible and Deep Archive for archives that need a restore, and Intelligent-Tiering when access is unpredictable.
