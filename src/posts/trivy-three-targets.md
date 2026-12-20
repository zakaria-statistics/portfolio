---
title: One scanner, three targets: 4 findings, then 2, then 98
date: 2026-12-20
summary: I scanned the same small app three ways with Trivy. The source folder looked almost clean. The image I would really run had 98 known vulnerabilities, and only 4 came from my app.
---

```
 source folder ──► trivy fs ──────► 4   npm packages I chose
 Dockerfile ─────► trivy config ──► 2   rules I broke
      │
 docker build
      │
      ▼
 built image ────► trivy image ───► 98  everything that ships
                                     ├── 42  Alpine packages
                                     ├── 52  npm, from the base image
                                     └──  4  my app
```

“We scan with Trivy” does not say much until you know what it was pointed at. I made a tiny Node.js app with one old dependency and an old base image, then scanned it three ways.

```text
FROM node:20.11.0-alpine3.19
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js ./
CMD ["node", "server.js"]
```

## 1. The source folder

```text
docker run --rm -v trivy-cache:/root/.cache -v "$PWD":/work:ro \
  aquasec/trivy:0.77.0 fs --scanners vuln /work
```

**4 vulnerabilities, all in `lodash` 4.17.20.** Trivy read `package-lock.json` and looked up each package.

That file only lists npm packages. It says nothing about Alpine or Node.js, so neither does the scan.

## 2. The Dockerfile

```text
docker run --rm -v trivy-cache:/root/.cache -v "$PWD":/work:ro \
  aquasec/trivy:0.77.0 config /work
```

**2 broken rules:** no `USER` line, so the container runs as root (`DS-0002`, high), and no health check (`DS-0026`, low).

This scan checks how the file is written. It does not open the old base image named on the first line.

## 3. The built image

```text
docker run --rm -v trivy-cache:/root/.cache \
  -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:0.77.0 image --scanners vuln trivy-targets:lab
```

**98 vulnerabilities.** I grouped them by where they are in the image:

| Where | Findings |
|---|---|
| Alpine packages | 42 |
| npm, which comes with the Node.js image | 52 |
| My app | 4 |

The two critical ones were both inside npm. The app starts with `node server.js`, so it never uses npm once it is running.

One warning: mounting `docker.sock` gives the container full control over Docker. Only do it with a tool you trust, at a version you chose.

## What brought the number down

I changed one thing at a time and scanned the image again:

| Change | Findings left |
|---|---|
| Start | 98 |
| Update `lodash` | 94 |
| Also remove npm from the image | 42 |
| Also move to a current base image, and run as `node` | 12 |

Fixing my own dependency removed 4. The rest came from choices I had not thought of as dependencies.

```text
FROM node:24.24.0-alpine3.25
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev \
  && rm -rf /usr/local/lib/node_modules/npm \
     /usr/local/bin/npm /usr/local/bin/npx
COPY server.js ./
USER node
CMD ["node", "server.js"]
```

The app still answers, and it now runs as user 1000 instead of root. The health check rule is still open.

## Limits

- These are the results from 20 December 2026. The same image will give other numbers later, because new vulnerabilities are published all the time.
- A finding means a vulnerable version is present. It does not prove that someone can exploit it here.
- Deleting npm hides it from the running container, but the files stay in the base image’s layer. The image does not get smaller.

## What I take from it

- Scan the folder for fast feedback, and the image for what you really ship.
- The base image is a dependency. Update it like one.
- Remove tools the app does not need at run time.
