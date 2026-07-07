# Day 3: OSI Model and TCP/IP Suite

JITL topic: OSI Model and TCP/IP Suite

## The Big Idea

The OSI model is a way to organize networking.

It breaks network communication into 7 layers so we can understand what is happening step by step.

Do not think of the OSI model as a physical thing inside the computer. It is more like a map.

Simple version:

> The OSI model helps us understand what job each part of networking is doing.

## The 7 OSI Layers

From top to bottom:

7. Application
6. Presentation
5. Session
4. Transport
3. Network
2. Data Link
1. Physical

Most CCNA work focuses heavily on Layers 1 to 4.

## Layer 7: Application

This is closest to the user.

Examples:

- HTTP
- HTTPS
- web browsers
- apps that need network access

Simple version:

> Layer 7 is where applications use the network.

## Layer 6: Presentation

This layer deals with data format.

Example ideas:

- translating data
- formatting data
- encryption/decryption concepts

Simple version:

> Layer 6 makes sure data is in a usable format.

## Layer 5: Session

This layer manages sessions between devices.

Simple version:

> Layer 5 starts, manages, and ends conversations between applications.

## Layer 4: Transport

This layer provides end-to-end communication between hosts.

Important protocols:

- TCP
- UDP

Layer 4 breaks large data into smaller pieces.

At Layer 4, the PDU is called a segment.

Simple version:

> Layer 4 controls communication between two end devices.

## Layer 3: Network

This layer deals with IP addresses and routing.

Routers operate at Layer 3.

At Layer 3, the PDU is called a packet.

Simple version:

> Layer 3 gets traffic from one network to another network.

## Layer 2: Data Link

This layer deals with local network delivery.

Switches operate at Layer 2.

Layer 2 uses MAC addresses.

At Layer 2, the PDU is called a frame.

Simple version:

> Layer 2 moves traffic inside the local network.

## Layer 1: Physical

This is the real physical stuff.

Examples:

- cables
- connectors
- electrical signals
- radio signals
- bits

At Layer 1, the PDU is bits.

Simple version:

> Layer 1 sends 0s and 1s over cables or wireless.

## Encapsulation

Encapsulation means data is moving down the OSI model before being sent.

Each layer adds its own information.

Simple version:

> Encapsulation is packaging the data before sending it.

Example:

- Layers 7 to 5: data
- Layer 4 adds a header: segment
- Layer 3 adds a header: packet
- Layer 2 adds a header and trailer: frame
- Layer 1 sends bits

## De-Encapsulation

De-encapsulation is the reverse.

The receiving device removes each layer's information as the data moves upward.

Simple version:

> De-encapsulation is unpacking the data after receiving it.

## PDU Names

PDU means Protocol Data Unit.

You need to remember these:

- Layers 7 to 5: data
- Layer 4: segment
- Layer 3: packet
- Layer 2: frame
- Layer 1: bits

## TCP/IP Suite

The TCP/IP model is the model actually used by modern networks and the internet.

It is similar to OSI, but it has fewer layers.

Simple version:

> OSI is the learning map. TCP/IP is what real networks actually use.

Network engineers still talk using OSI layers because it makes troubleshooting easier.

## Same-Layer Interaction

Same-layer interaction means the same layer on two devices is logically communicating.

Example:

Your browser and a web server are both using Layer 7 protocols like HTTPS.

Simple version:

> Same layer on different devices talking to each other.

## Adjacent-Layer Interaction

Adjacent-layer interaction means layers on the same device are working with the layer above or below.

Example:

Layer 7 gives data to Layer 4. Layer 4 adds a header.

Simple version:

> Neighboring layers on the same device helping each other.

## What You Must Remember

- OSI has 7 layers.
- Layer 1 is physical signals and bits.
- Layer 2 is switching, frames, and MAC addresses.
- Layer 3 is routing, packets, and IP addresses.
- Layer 4 is TCP/UDP, segments, and end-to-end communication.
- Encapsulation means adding layer information before sending.
- De-encapsulation means removing layer information after receiving.
- TCP/IP is the real-world model, but OSI is still used for learning and troubleshooting.

## Mini Quiz

1. Which OSI layer do routers operate at?
2. Which OSI layer do switches operate at?
3. What is the PDU at Layer 4?
4. What is the PDU at Layer 3?
5. What is the PDU at Layer 2?
6. What is the PDU at Layer 1?
7. What does encapsulation mean?
8. What does de-encapsulation mean?
9. Which model is actually used in modern networks, OSI or TCP/IP?
10. Why do network engineers still talk about OSI?

## Answers

1. Layer 3, Network.
2. Layer 2, Data Link.
3. Segment.
4. Packet.
5. Frame.
6. Bits.
7. Data moving down the layers and getting headers/trailers added.
8. Data moving up the layers and having headers/trailers removed.
9. TCP/IP.
10. Because OSI is useful for understanding and troubleshooting networks.

