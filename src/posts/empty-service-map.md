---
title: The service map was empty and nothing was broken
date: 2026-12-19
summary: One application never appeared on my traffic map. The metrics were there all along, and a filter that is on by default was hiding them.
---

With Beyla sending network metrics to Prometheus, I opened the live traffic page in [Radar](https://github.com/skyhook-io/radar), a Kubernetes interface. Infisical appeared with its database and its cache. Vikunja, my ticket system, did not appear at all.

## First guesses, both wrong

The time window was one minute, so maybe there was no recent traffic. A longer window changed nothing. Then the namespace selection looked suspicious. Adding one did not help either.

## Following the data

Guessing at the screen was slow, so I checked each step between the request and the picture:

```
 Vikunja ──► Beyla ──► Prometheus ──► Radar API ──► Radar page
    ok         ok          ok          4 links       2 links
                                                        ▲
                                              the loss is here
```

The API returned four connections and the page drew two. The problem had to be in the page.

## The cause

The page has a switch named “Hide System”, and it is on by default. It hides infrastructure namespaces, and Traefik is one of them.

Traefik is the only thing that talks to Vikunja. Hide Traefik, and Vikunja has no connection left to draw:

```
 Hide System on              Hide System off

 infisical ─── redis         traefik ───► vikunja
           └── database      infisical ─── redis
                                       └── database
```

## What I take from it

- Compare the numbers at each step before changing settings.
- An empty screen can mean “filtered”, not “no data”.
- Check the filters that are on by default. Nobody remembers turning them on.
