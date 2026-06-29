# Collaborative Real-Time Code Editor

A containerized, multi-user real-time collaborative development workspace featuring concurrent document synchronization, in-room live chat pipelines, and active cursor telemetries.

## 🚀 Technical Highlights

* **CRDT Operational Consistency:** Implements mathematically sound conflict resolution via **Yjs** to handle asynchronous keystroke state distribution deterministically across client instances.
* **Bi-directional WebSockets:** Leverages **Socket.io** pipelines over open TCP layers to ensure sub-100ms message transmissions for editor interactions and chat packets.
* **Distributed Architecture & Persistence:** Utilizes a **Redis** in-memory data store cache layer for ultra-low latency persistence and historical message stream hydration.
* **Orchestration & Containerization:** Fully containerized ecosystem using **Docker Compose** to decouple networking modules and ensure reproducible dev/prod parity.

## 🛠️ Tech Stack

* **Frontend:** React, Monaco Editor, Socket.io-client, Yjs
* **Backend:** Node.js, Express, Socket.io, Redis Client NPM
* **Infrastructure:** Docker, Docker Compose, Redis (Alpine)

## 📦 System Architecture Diagram
## 🖥️ Live Preview

![Colab Editor Interface](assets/colab_editor_1.png)
