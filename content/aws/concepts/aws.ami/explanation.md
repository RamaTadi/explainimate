An **AMI** (Amazon Machine Image) is the **template an EC2 instance boots from**. It holds a saved copy of a disk, with the operating system and any software already installed, plus a few launch settings such as which disks to attach. Every EC2 instance (virtual server) starts from some AMI.

**Where AMIs come from.**

- **AWS-provided**: plain operating systems, such as a minimal Linux.
- **Marketplace**: images from vendors with their software preinstalled.
- **Your own**: made from a server you set up yourself.

**Replicating a configured server.**

1. Launch an instance from a plain Linux AMI.
2. Set it up: install a web server, copy in your app, change the settings. This took you an hour.
3. **Create an image** from it. AWS takes a **snapshot** (a point-in-time copy) of its disk and registers a new AMI, say `web-v1`. Teams call this a **golden image**.
4. Launch three instances from `web-v1`. Each boots **already configured**, identical to the original, in about the time a plain server takes.

```python
ec2.create_image(InstanceId="i-...", Name="web-v1")
ec2.run_instances(ImageId="ami-...", InstanceType="t3.small",
                  MinCount=3, MaxCount=3)
```

Without the image you would repeat the hour of setup on every server, and small differences would creep in. With it, Auto Scaling (adding servers automatically under load) can launch a ready server in minutes.

**AMIs belong to one Region.** An image made in one Region cannot launch servers in another until you **copy** it there.

**Bake or bootstrap.** Two ways to get software onto a new server:

- **Bake** it into the AMI: fast, consistent boots, but every change means building a new image.
- **Bootstrap** at boot with a startup script (user data): flexible and always up to date, but slower and it can fail while the server starts.

Many teams bake the slow, stable parts and configure the rest at boot.

> An AMI is the disk template an instance boots from. Configure a server once, create an image, and launch identical copies from it. AMIs are regional; copy them to use elsewhere. Bake for speed and consistency, bootstrap for flexibility.
