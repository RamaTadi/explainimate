You built a container image on your laptop or in a build pipeline. Now ten servers need that exact image. They need somewhere to download it from: a **container registry**, a server that stores images by name and version.

**Amazon ECR** (Elastic Container Registry) is AWS's managed, private registry. Inside it you create a **repository** per app, for example `orders`. Each image you upload to it is identified two ways:

- a **tag**: a label you choose, such as `1.4` or `latest`;
- a **digest**: a fingerprint calculated from the image's contents, like `sha256:9f2c…`. Change one byte and the digest changes.

The workflow is **build, push, pull**:

```bash
docker build -t orders:1.4 .
aws ecr get-login-password | docker login --username AWS --password-stdin <registry-address>
docker tag orders:1.4 <registry-address>/orders:1.4
docker push <registry-address>/orders:1.4
```

`<registry-address>` is your account's ECR address. Note the login step: there is no separate registry password. Access uses **IAM**, so you decide with normal IAM policies who may push (your build pipeline) and who may pull (the roles your containers run under). The images never need to be public.

Then ECS, EKS or Lambda **pull** the image by its address when they start a container. Each server downloads its own copy from ECR, close by in the same region.

**The trap: tags can move.** By default a tag is just a pointer. If someone pushes a new image as `latest`, the tag now points at different contents. A task started yesterday runs the old image; one started today runs the new one; nobody changed your deployment, yet two versions are live. Two fixes:
- give every build a **unique tag** (a version number or the commit ID) and turn on **tag immutability**, which forbids reusing a tag;
- or deploy by **digest**, which always means exactly one image.

**Two useful extras.** ECR can **scan** images for software with known security flaws when they are pushed. **Lifecycle policies** delete old images automatically, for example "keep the last 30", so the repository does not grow forever.

> ECR is AWS's private container registry: build an image, push it to a repository, and ECS, EKS or Lambda pull it, with IAM controlling push and pull. Use unique immutable tags or digests, because a moving tag like latest can run two versions at once.
