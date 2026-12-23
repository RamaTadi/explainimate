Email is not sent straight to the other person's laptop. It is **pushed** from server to server with **SMTP**, waits in a mailbox, and is **pulled** by the reader's app with **IMAP**. All of it runs over TCP.

Why care: "how does an email get delivered?" and "FTP vs SFTP?" are common fresher networking questions.

**The journey of one email**

Alice (`alice@a-mail.example`) writes to `bob@b-mail.example`. Bob's laptop is switched off.

1. Alice's app logs in to her provider's outgoing server and hands over the message with **SMTP** (Simple Mail Transfer Protocol).
2. That server reads the part after the `@` and asks DNS for the **MX record** (mail exchanger) of `b-mail.example`: "which server takes mail for this domain?"
3. It pushes the message to Bob's mail server, again with SMTP. If that server is down, Alice's server keeps the message in a queue and retries later.
4. Bob's server stores it in Bob's **mailbox**. Then the delivery stops: SMTP only pushes, and Bob is offline.
5. Later Bob opens his app. It connects to his server and fetches the mailbox with **IMAP** (Internet Message Access Protocol).

**Push vs pull**

SMTP pushes mail toward the recipient's server. IMAP lets the reader pull it whenever they want. That is why mail arrives even when the recipient is offline.

IMAP keeps messages **on the server** and syncs what is read or deleted, so Bob's phone and laptop show the same inbox. The older **POP3** (Post Office Protocol) downloads mail to one device and usually deletes it from the server.

**FTP vs SFTP**

**FTP** (File Transfer Protocol) moves files between a client and a server. It opens one TCP connection for commands, such as log in or list, and another for each file's data. Everything, including the password, travels as **plain text**, so anyone on the network path can read it.

**SFTP** (SSH File Transfer Protocol) does the same job inside one **SSH** connection, the encrypted channel used for remote logins. Commands, password and file contents are all encrypted. Prefer SFTP, or FTPS (FTP over TLS), on any network you do not fully trust.

> Email is pushed with SMTP: client to its server, then, via the DNS MX record, to the recipient's server. The recipient pulls it with IMAP, which keeps mail on the server. FTP sends files in plain text over two connections; SFTP uses one encrypted SSH connection.
