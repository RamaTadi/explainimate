To open a command line on an EC2 instance you use **SSH** (Secure Shell). Instead of a password, EC2 uses a **key pair**, and the clever part is that your secret key never travels over the network.

**Why care.** "How do you SSH into an instance?" is asked in almost every first AWS interview. Knowing what is stored where also explains why a lost key is a real problem.

**What a key pair is.** Two matched keys created together:
- the **private key**, a secret file you keep, such as `my-key.pem`;
- the **public key**, which can be shared freely.

Anything **signed** with the private key can be **checked** with the public key. The public key can check, but it cannot sign.

**Where each key lives.**
1. You create the key pair in EC2. AWS keeps the public key and hands you the private key file **once**. AWS keeps no copy of it.
2. You launch an instance with that key pair. The public key is written into the file `~/.ssh/authorized_keys` of the default user, the list of keys allowed to log in.

**What happens when you connect.**

```bash
chmod 400 my-key.pem      # SSH refuses a key file others can read
ssh -i my-key.pem ec2-user@3.8.14.2
```

1. The server sends a **random challenge**, a value that is different every time.
2. Your laptop **signs** it with the private key.
3. The server **checks** the signature with the public key in `authorized_keys`. It matches, so the shell opens.

Only the challenge and the signature cross the network. The private key stays on your laptop, so there is nothing to steal in transit and no password to guess.

**If you lose the private key.** You cannot download it again. You must get in another way: a login service that needs no key, such as Session Manager, or attach the instance's disk to another instance and add a new public key.

**If it leaks.** Anyone holding it can log in. Remove its public key from `authorized_keys` on every instance.

> A key pair is a public key placed on the instance and a private key you keep. On SSH the server sends a challenge, your laptop signs it with the private key and the server verifies it with the public key, so the private key never leaves your machine.
