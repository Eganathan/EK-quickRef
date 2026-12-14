---
title: "Port Numbers"
date: 2026-12-14T00:00:00Z
draft: false
description: "Which service usually listens on a port, what IANA registered there, and how to see what holds a port."
categories: ["tools"]
tags: ["ports", "networking", "tcp", "udp", "devops"]
---

## Overview

A **port** is a number from 0 to 65535 that says which program on a machine a connection is for. The [IANA registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml) records names for many of them, but any program may listen on any free port.

| Range | Name | Note |
|---|---|---|
| 0 to 1023 | System (well-known) | Listening usually needs administrator rights |
| 1024 to 49151 | Registered (user) | Where your own services normally go |
| 49152 to 65535 | Dynamic (private) | Picked by the system for the client side of a connection |

In the tables, **Registered name** is what IANA lists for that port. A dash means the use shown is a convention: IANA lists nothing there, or lists something else.

## Web and Remote Access

| Port | Usual use | Registered name |
|---|---|---|
| `20` | FTP data | `ftp-data` |
| `21` | FTP control | `ftp` |
| `22` | SSH, SFTP and SCP | `ssh` |
| `23` | Telnet (unencrypted remote login) | `telnet` |
| `80` | Web (HTTP) | `http` |
| `443` | Secure web (HTTPS) | `https` |
| `445` | Windows file sharing (SMB) | `microsoft-ds` |
| `3389` | Windows Remote Desktop | `ms-wbt-server` |
| `5900` | VNC remote screen | - |
| `8080` | Alternative web port, proxies and app servers | `http-alt` |
| `8443` | Alternative secure web port | - |

## Mail

| Port | Usual use | Registered name |
|---|---|---|
| `25` | Email sending between servers | `smtp` |
| `110` | Email download (POP3) | `pop3` |
| `143` | Email access (IMAP) | `imap` |
| `465` | Email sending with TLS from the start | `submissions` |
| `587` | Email sending from a mail program | `submission` |
| `993` | IMAP over TLS | `imaps` |
| `995` | POP3 over TLS | `pop3s` |

## Names, Time and Network

| Port | Usual use | Registered name |
|---|---|---|
| `53` | DNS | `domain` |
| `67` | DHCP server | `bootps` |
| `68` | DHCP client | `bootpc` |
| `69` | Trivial FTP | `tftp` |
| `123` | Network time | `ntp` |
| `161` | Network device monitoring | `snmp` |
| `179` | Internet routing (BGP) | `bgp` |
| `389` | Directory service (LDAP) | `ldap` |
| `514` | System logs | `syslog` |
| `636` | LDAP over TLS | `ldaps` |
| `853` | DNS over TLS | `domain-s` |
| `1194` | OpenVPN | `openvpn` |
| `2049` | Network File System | `nfs` |
| `5353` | Multicast DNS (local network names) | `mdns` |

## Databases, Queues and Caches

| Port | Usual use | Registered name |
|---|---|---|
| `1433` | Microsoft SQL Server | `ms-sql-s` |
| `1521` | Oracle database listener | `ncube-lm` |
| `1883` | MQTT | `mqtt` |
| `3306` | MySQL and MariaDB | `mysql` |
| `5432` | PostgreSQL | `postgresql` |
| `5672` | RabbitMQ and AMQP | `amqp` |
| `6379` | Redis | `redis` |
| `8883` | MQTT over TLS | `secure-mqtt` |
| `9042` | Cassandra | - |
| `9092` | Apache Kafka | - |
| `9200` | Elasticsearch | - |
| `11211` | Memcached | `memcache` |
| `27017` | MongoDB | `mongodb` |

## Developer and Infrastructure

| Port | Usual use | Registered name |
|---|---|---|
| `119` | Usenet news | `nntp` |
| `873` | rsync | `rsync` |
| `2181` | Apache ZooKeeper | - |
| `2375` | Docker API without TLS (do not expose) | `docker` |
| `2376` | Docker API with TLS | `docker-s` |
| `3000` | Development servers (Node, Rails) | - |
| `4000` | Many development servers | - |
| `4200` | Angular development server | - |
| `5000` | Development servers (Flask) | - |
| `5173` | Vite development server | - |
| `6443` | Kubernetes API server | - |
| `8000` | Development servers (Django, Python http.server) | - |
| `8888` | Jupyter and other tools | - |
| `9000` | Many tools (PHP-FPM, SonarQube, MinIO) | - |
| `9090` | Prometheus | - |
| `9418` | Git protocol | `git` |

## Find What Holds a Port

```bash
# macOS and Linux: what is using port 3000
lsof -nP -i :3000

# Linux: every listening TCP port and its program
sudo ss -ltnp

# Windows: the process id is in the last column
netstat -ano | findstr :3000
```

## See Also

- [IANA service name and port registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml) - the full list
- [Nginx](/tools/nginx/) - put several services behind ports 80 and 443
- [Docker](/tools/docker/) - map a container port to a host port
