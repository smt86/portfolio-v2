---
title: 'Activity Feed Service'
description: 'Migration Design & Backend Service Rebuild'
year: 2023
index: 0
skills:
  - NestJS
  - TypeScript
  - PostgreSQL
  - TypeORM
  - Elasticsearch
  - Jest
---

## Description

***Activity Feed Service*** was a project I worked on during my internship at [Saltmine](https://www.saltmine.com/). The goal was to move the product's activity feed (comments, approval requests, mentions, threaded replies and automatic updates logged by the system) from Elasticsearch to PostgreSQL, to make it easier to maintain and extend.

I took the migration from analysis through to testing, documenting the plan, designing the relational model and building the new NestJS service. By the end of my internship the service was deployed to the testing environment and ready for integration testing by the QA team.

### Motivation

Elasticsearch was being used solely as the data store for activity posts, which meant running and paying for a search cluster to do a database's job. Moving the feed to PostgreSQL removed that dependency and its maintenance cost. The migration had to keep every existing post and avoid disrupting users while the switch happened.

It also gave me the opportunity to work on a real-world migration and learn how architectural decisions affect maintainability, performance and future development.

### Features

- relational schema replacing Elasticsearch documents, normalised across posts, approvals, mentions and contexts
- NestJS service split into controller, service and repository layers behind interfaces
- transactional multi-table writes with rollback on failure
- approval workflow supporting "any approver" and "all approvers" rules
- unit tests for the service and repository layers, with Swagger API docs

### Approach

The new service returns posts in the same format the web app already used, so the frontend needed few changes to switch over.

In Elasticsearch each post was a single document. I went through that document field by field and split it into related tables for posts, replies, mentions and approvals.

Each post also records where in the product it was written. That used to be a text path saved on the post, such as `projects/123/files/456`. I moved these contexts into their own tables so that posts link to them and other features can reuse them.

---

## Key Contributions

- Analysed the existing Elasticsearch-backed feed and mapped its dependencies.
- Documented the migration plan and the type conversions from documents to relational tables.
- Designed the PostgreSQL schema and TypeORM entities.
- Set up the NestJS module structure and implemented the feed, approval and mention logic.
- Wrote Jest unit tests for the service and repository layers.