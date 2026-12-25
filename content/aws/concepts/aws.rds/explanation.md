Your app needs a PostgreSQL database. You could start an EC2 instance (a virtual server) and install PostgreSQL on it yourself. Or you could ask AWS for a database and let AWS run it. The second option is **RDS**, the Relational Database Service: a **managed** database, meaning AWS operates it for you.

**What you would do yourself on EC2.** Everything above the hardware: install and patch the operating system, install and upgrade the database engine, schedule backups and test restores, build a standby copy and the failover to it, and watch disk space at 2 a.m.

**What RDS takes over.** You pick an engine (MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2, or Amazon's own Aurora), an instance size and storage. AWS then:
- installs and patches the OS and the engine, in a weekly maintenance window you choose;
- takes **automated backups** so you can restore to a past moment;
- can keep a standby copy in another Availability Zone and fail over to it automatically;
- can grow storage when it fills up.

**What stays your job.** The data itself: schema design, queries, indexes, database users and permissions, the security group that decides who can connect, and choosing a big enough instance. AWS will happily run a slow query on a missing index forever.

**How you connect.** RDS gives you an **endpoint**, a hostname such as `orders.abc123.eu-west-1.rds.amazonaws.com`. Your app connects to it with a normal database driver. You never log in to the server; there is no SSH (remote shell) access. The database normally sits in **private subnets** so that only your app can reach it.

```python
conn = psycopg2.connect(host="orders.abc123.eu-west-1.rds.amazonaws.com",
                        dbname="shop", user="app", password=secret)
```

**The trade-off.** RDS costs more per hour than the same EC2 instance, and you give up control: no OS access, only the engine versions, settings and extensions that RDS supports. Run the database on EC2 only when you truly need that control, such as an unsupported extension or engine.

> RDS is a managed relational database. AWS handles the OS, patching, backups and failover; I handle schema, queries, indexes and access. I'd choose it over a database on EC2 unless I need OS-level control or an unsupported feature, accepting a higher price for much less operational work.
