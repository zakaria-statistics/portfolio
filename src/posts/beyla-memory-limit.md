---
title: Beyla kept restarting until I measured it
date: 2026-12-19
summary: I guessed a 256 MiB memory limit for an eBPF agent. Kubernetes killed it 12 seconds after each start. Here is how I found a limit that holds.
---

I wanted to see which services talk to each other in my homelab cluster without changing any application. [Beyla](https://github.com/grafana/beyla) does that: it runs on each node and uses eBPF to watch requests from the kernel.

```
 request ──► Traefik ──► application
                │             │
        ────────┴── kernel ───┴────────
                     │
                   Beyla ──► Prometheus ──► service map
```

## The symptom

My worker nodes have under 4 GiB each, so I capped Beyla at 256 MiB. Both pods went into `CrashLoopBackOff`.

## Reading the cause

The pod status only says it keeps failing. The reason is in the last state of the container:

```text
kubectl describe pod -n beyla <pod>

Last State:  Terminated
  Reason:    OOMKilled
  Exit Code: 137
```

Exit code 137 means the process was killed with signal 9 (128 + 9). Together with `OOMKilled`, it says the container went over its memory limit. Beyla itself was not broken. My limit was.

## The fix

I raised the limit to 512 MiB:

```yaml
env:
  GOMEMLIMIT: 200MiB
resources:
  requests: {cpu: 50m, memory: 128Mi}
  limits: {memory: 512Mi}
```

`GOMEMLIMIT` is a target for Go’s own memory, not a hard cap on the process. It did not keep the container under 256 MiB here.

## What it really uses

After six and a half hours, with three namespaces watched and no restarts:

| Node | Now | Highest seen |
|---|---|---|
| Worker 1 | 261 MiB | 278 MiB |
| Worker 2 | 432 MiB | 459 MiB |

The same agent with the same settings uses far more on one node than on the other. One node’s number would have given me the wrong limit.

## What I got wrong

I left the memory request at 128 MiB, but both pods use at least twice that all the time. The request is what the scheduler reserves, so it believes the nodes have more free memory than they do. If a node runs short, a pod using more than its request is also among the first candidates for eviction. The request should sit close to normal use.

## What I take from it

- Read `Last State` before changing anything.
- Set the limit from the busiest node, not the average.
- Set the request from normal use, not from hope.
- 459 out of 512 MiB is close. I will watch it before adding more namespaces.
