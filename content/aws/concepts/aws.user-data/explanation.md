A new EC2 instance starts from a plain image: an operating system and little else. **User data** is a script you hand to EC2 when you launch the instance. It runs automatically on the **first boot**, so the server sets itself up with nobody logging in. This is called **bootstrapping**.

**Why care.** When ten servers launch at 3 a.m. to handle a traffic spike, no human is there to configure them. User data is how they arrive ready to work.

**The smallest example.** A user data script for a web server:

```bash
#!/bin/bash
dnf install -y nginx
systemctl enable --now nginx
cd /usr/share/nginx/html
echo hello > index.html
```

Launch the instance with this script, wait a minute, and visiting its address shows `hello`.

**How it works.**
1. You launch the instance and attach the script as user data.
2. The operating system boots.
3. A startup program built into the image reads the user data and runs it as **root**, the administrator account. Here it installs the nginx web server, starts it, and writes the page.
4. The server is ready.

**It runs once.** By default the script runs only on the very first boot. Rebooting, or stopping and starting the instance, does **not** run it again. Write it to set up a fresh server, not to run on every start.

**User data vs a baked image.** You can also install everything ahead of time and save the result as an **AMI** (Amazon Machine Image, a template disk for new instances).
- **User data**: flexible, always installs the latest version, but every new server spends time installing, and a failed download leaves it broken.
- **Baked AMI**: boots fast and identical every time, but you must rebuild the image to change anything.

A common mix: bake the heavy, slow parts into the AMI and keep user data for small, last-minute settings.

**Never put secrets in user data.** Anyone who can run code on the instance can read it back. Fetch passwords at boot from a secrets service instead, using the instance's own AWS permissions (its IAM role).

> User data is a script passed at launch that runs once, as root, on the instance's first boot, so servers configure themselves. For fast scaling, bake slow setup into an AMI and keep user data small; never put secrets in it.
