---
title: Real HTTPS certificates on a server nobody can reach
date: 2026-12-19
summary: My homelab applications have trusted certificates, but their addresses are private. Let’s Encrypt never connects to them. It checks a DNS record instead.
---

```
 cert-manager ──1. ask for a certificate──► Let’s Encrypt
      │                                          │
 2. write a TXT record                   3. read the record
      │                                          │
      └──────────────► Cloudflare DNS ◄──────────┘

 4. certificate issued ──► stored in the cluster ──► Traefik
```

I run a few applications at home, such as a ticket system and a secrets manager. I wanted `https://` without a browser warning, and I did not want to put them on the internet.

## Why the usual check does not work

Let’s Encrypt only gives a certificate to someone who controls the name. With the common check, HTTP-01, it opens a connection to your server and looks for a file.

My names point to a private address on my home network. Let’s Encrypt cannot connect to it, so that check can never pass.

## Prove it in DNS instead

The DNS-01 check asks for a TXT record in the domain’s DNS zone. If you can write that record, you control the domain. Nothing has to connect to the server.

cert-manager does the work in Kubernetes. It needs an API token for the DNS provider, here Cloudflare:

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-account-key
    solvers:
      - dns01:
          cloudflare:
            apiTokenSecretRef:
              name: cloudflare-api-token
              key: api-token
        selector:
          dnsZones: [example.com]
```

Each application then names the secret that holds its certificate, and Traefik serves it:

```yaml
spec:
  ingressClassName: traefik
  tls:
    - hosts: [app.example.com]
      secretName: app-tls
```

## Check the result

```text
kubectl get certificate -A

NAMESPACE   NAME            READY
infisical   infisical-tls   True
vault       vault-tls       True
vikunja     vikunja-tls     True
```

The certificates are valid for 90 days. cert-manager is meant to renew them before they expire. Mine are a week old, so I have not seen a renewal yet.

## What to watch

- The token can change your DNS. Limit it to one zone and keep it in a secret, never in Git.
- Certificates are listed in public logs, so the names you choose are public even if the server is not.
- A private address in public DNS tells people which range you use at home. I accept that here.
