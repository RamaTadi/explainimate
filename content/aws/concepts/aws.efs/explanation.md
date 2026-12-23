**EFS** (Elastic File System) is a shared folder in the cloud: many servers mount it at the same time and all see the same files.

**Why care:** an EBS volume (a network disk) attaches to one EC2 instance in one Availability Zone (AZ). If three web servers must read the same uploaded images, EBS cannot give them one shared copy. EFS can, and "EBS vs EFS vs S3" is a classic interview question.

```bash
# run on each Linux instance
sudo mount -t efs fs-12345678:/ /shared
echo "hello" > /shared/report.txt   # every instance now sees report.txt
```

**How it works**

- EFS speaks **NFS** (Network File System), a standard way for Linux machines to use a folder over the network. To the app it is just a path such as `/shared`, with normal files and folders.
- You create one file system for a Region. In each AZ you add a **mount target**, a network address in one of your subnets. Instances connect through the mount target in their own AZ.
- The data is stored in several AZs, so the files survive the loss of one AZ.
- There is no size to choose. EFS **grows and shrinks automatically** as files are added and deleted, and you pay for what is stored.

**Trade-offs**

- Each read and write crosses the network to shared storage, so EFS has higher latency than an EBS volume. A database's own disk belongs on EBS.
- EFS is for Linux. Windows file shares use a different AWS service (Amazon FSx).
- For huge numbers of files served over HTTP, such as images for a website, S3 is usually cheaper and simpler. Pick EFS when software expects a real shared folder.

**Rule of thumb:** one server needs a fast disk → EBS. Many servers need the same folder → EFS. Apps that fetch files by key over HTTP → S3.

> EFS is a managed NFS file system that many EC2 instances across AZs mount at once and share. It scales automatically and stores data across AZs; choose it over EBS when servers must share files, accepting higher latency.
