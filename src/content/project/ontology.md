---
title: 'Ontology of Collective Intelligence'
description: 'Collaborative Knowledge Platform'
year: 2025
index: 0
skills:
  - TypeScript
  - Node.js
  - Next.js
  - Firestore
  - Yjs
  - WebSockets
  - Jest
  - GCP
links:
  - name: Website
    url: https://ontology.mit.edu/landing#paper
  - name: GitHub
    url: https://github.com/MIT-Center-for-Collective-Intelligence/1Ontology
---

## Description

***Ontology of Collective Intelligence*** is a collaborative knowledge platform developed as part of my work at [SMART M3S](https://m3s.mit.edu/). It enables researchers and collaborators to create, organize, and explore structured knowledge related to work activities, processes, actors, and human-AI collaboration.

The platform supports collaborative editing, graph and hierarchy visualizations, semantic search, and AI-assisted workflows for managing a knowledge base containing tens of thousands of interconnected entities.

### Motivation

The ontology is a shared map of work activities, built so researchers can study how people and AI work together. Many people edit it at the same time, so it has to stay consistent as it grows.

What I enjoy about the project is that it keeps growing, and each stage of growth has forced a rethink of how the data is stored, loaded and kept in sync.

### Features

- real-time collaborative editing with conflict-safe synchronization
- graph and hierarchy visualizations for exploring large knowledge structures
- AI-assisted content generation and workflow support
- on-demand data loading designed to scale well beyond the current size
- semantic search and knowledge discovery tools
- collaborative workflows for researchers and domain experts

---

## Technical Challenges

### Large Ontology Structures

As the ontology grew to tens of thousands of entities, loading the entire structure into the browser became impractical. To address this, I redesigned data access patterns to fetch only relevant portions of the ontology on demand.

### Firestore Document Limits

Firestore's document size limitations required restructuring how tree and graph data were stored. I introduced data partitioning strategies that allowed large hierarchies to be represented efficiently while preserving query performance.

### Real-Time Collaboration

Supporting collaborative editing required integrating Yjs while ensuring changes remained synchronized and persisted correctly across multiple users. Worked on the WebSocket sync server that persists edits to Firestore and keeps inherited text in sync across related entities, and later fixed document initialization bugs and a memory leak caused by locks that were never released.

### Server-Side Writes

Edits to the hierarchy were originally written to Firestore straight from the browser, which made multi-document changes hard to keep consistent. I moved these writes behind server-side API endpoints, replaced full-subtree walks with indexed queries when propagating changes, and added Jest tests for the underlying model.