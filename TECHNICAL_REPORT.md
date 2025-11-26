# DistCollab – Technical Report  
## Distributed Systems Final Project  
## Authors: Group 8  

---

## 1. Introduction

DistCollab is a distributed real-time collaboration system designed to demonstrate practical distributed systems concepts such as concurrency, scalability, microservices communication, event streaming, and real-time synchronization.  
The system allows multiple users to collaborate by:

- Creating, updating, and deleting documents  
- Viewing changes in real time  
- Sending and receiving chat messages instantly  
- Seeing updates broadcasted across all connected users  

The project uses microservices, Docker containers, REST APIs, WebSockets, MongoDB, and Kafka to simulate a realistic distributed environment.

---

## 2. System Overview

The system consists of **seven independent containers**, each performing a dedicated distributed function:

1. **Frontend** – HTML/JS client for chat + document management  
2. **API Gateway** – Router for all external requests + WebSocket broadcaster  
3. **Document Service** – CRUD microservice using MongoDB  
4. **Chat Service** – Kafka-based real-time chat processor  
5. **Kafka Broker** – Event streaming backbone  
6. **Zookeeper** – Kafka coordination  
7. **MongoDB** – Persistent storage for documents  

All services run inside a shared Docker network to simulate multi-node execution.

---

## 3. Architecture Rationale

### ✔ Microservices  
We selected a microservices architecture to isolate failures and allow services to scale independently.  
Chat and documents run in completely separate services, ensuring that crashes in one area do not affect the rest.

### ✔ REST API  
REST is simple, easy to test, and lightweight for request-response operations.

### ✔ Kafka  
Kafka was chosen because:

- It supports asynchronous distributed communication  
- It provides ordering, durability, and replay of messages  
- It is industry-standard for messaging pipelines  
- It allows horizontal scaling of chat consumers  

Kafka is used specifically for the **chat stream**, where messages must be processed quickly and reliably.

### ✔ WebSockets  
WebSockets allow:

- Real-time broadcasting  
- Live updates to all connected users  
- Low-latency communication  

The API Gateway broadcasts document changes and chat updates to every active client.

---

## 4. Communication Flow

### **1. Frontend → API Gateway (REST)**  
Frontend sends requests for:
- Creating documents  
- Updating documents  
- Deleting documents  
- Sending chat messages  

### **2. API Gateway → Microservices (REST)**  
The API Gateway forwards requests to:
- **Document Service** for CRUD  
- **Chat Service** for message production  

### **3. Kafka → Chat Service (Async Stream)**  
The Chat Service:
- Produces messages into Kafka  
- Listens as a consumer  
- Stores messages in memory  
- Sends history back through the API Gateway  

### **4. API Gateway → Clients (WebSocket)**  
WebSocket broadcasts:
- New chat messages  
- Document created/updated/deleted events  

This ensures real-time collaboration.

---

## 5. Database Model

The Document Service stores records in MongoDB in the following structure:

```
{
  _id: ObjectId,
  title: String,
  content: String,
  timestamp: ISODate
}
```

MongoDB provides:
- High-speed CRUD operations  
- Automatic horizontal scaling  
- Flexible schema design  

Chat data is intentionally stored in memory (short-lived) to demonstrate Kafka streaming.

---

## 6. Distributed Systems Principles Demonstrated

### ✔ **Concurrency**  
Multiple users can edit or delete documents simultaneously.

### ✔ **Fault Tolerance**  
- Containers restart automatically  
- Kafka ensures durable message queuing  
- MongoDB provides persistent storage  
- Stateless microservices recover instantly  

### ✔ **Scalability**  
Any service can be scaled independently:
- Spin up more chat-service instances  
- Scale document-service horizontally  
- Kafka allows multi-consumer scaling  

### ✔ **Decoupling / Isolation**  
If chat-service fails, document-service continues running.  
If document-service fails, chat still works.

### ✔ **Event-Driven Architecture**  
Kafka + WebSockets provide asynchronous, real-time event propagation.

---

## 7. Features Implemented

### **Core Required Features**
- Distributed microservice architecture  
- Real-time chat with Kafka  
- Real-time document collaboration  
- WebSocket broadcasting  
- Fault isolation between services  
- REST + event-driven messaging  

### **Additional Enhancements**
- Username input for chat  
- Document search bar  
- Dark mode toggle  
- Clean, responsive UI  
- Automatic chat refresh  
- Timestamped documents  

These features improve usability without altering the distributed backend.

---

## 8. Conclusion

DistCollab successfully demonstrates modern distributed system design using microservices, Kafka messaging, MongoDB persistence, Docker orchestration, and real-time WebSocket communication.  
The system is scalable, fault-tolerant, concurrent, and event-driven.  
This project meets all course requirements and showcases a fully working distributed collaboration platform suitable for real-world extension.

---
