---
title: Mermaid 12.4.0 Feature Verification
author: LiquidLogicLabs
date: 2026-11-29
description: Comprehensive verification of Mermaid diagrams including 12.x features
---

# Mermaid 12.4.0 Diagram Verification Document

This document verifies diagram rendering across standard and newer Mermaid diagram types.

## 1. Flowchart with Subgraph and Styling

```mermaid
flowchart LR
    subgraph Client
        UI[Web UI]
        CLI[Terminal CLI]
    end
    subgraph CoreEngine["Core Engine"]
        P[Markdown Parser]
        M[Mermaid Renderer]
        G[PDF Generator]
    end
    Client --> CoreEngine
    P --> M --> G
```

## 2. Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant CLI as CLI App
    participant Conv as Converter
    participant Chrome as Chromium Browser

    User->>CLI: run markdown-mermaidjs-to-pdf
    CLI->>Conv: convertToPdf(input, output)
    Conv->>Chrome: launch & render diagrams
    Chrome-->>Conv: SVG & PDF buffer
    Conv-->>CLI: Finished
    CLI-->>User: PDF ready
```

## 3. XY Chart (Mermaid 10.4+)

```mermaid
xychart-beta
    title "Monthly Document Conversions"
    x-axis ["Jan", "Feb", "Mar", "Apr", "May"]
    y-axis "Conversions" 0 --> 1000
    bar [150, 320, 580, 750, 920]
    line [100, 250, 480, 680, 890]
```

## 4. Block Diagram (Mermaid 10.9+)

```mermaid
block-beta
    columns 3
    A["Input File"]:1 B["Parser"]:1 C["HTML"]:1
    D["Puppeteer"]:2 E["PDF Output"]:1
    A --> B
    B --> C
    C --> D
    D --> E
```

## 5. Packet Diagram (Mermaid 11.0+)

```mermaid
packet-beta
    0-15: "Source Port"
    16-31: "Destination Port"
    32-63: "Sequence Number"
    64-95: "Acknowledgment Number"
```

## 6. Kanban Board (Mermaid 11.4+)

```mermaid
kanban
  Todo
    [Task 1: Update Mermaid]
    [Task 2: Build verification script]
  In Progress
    [Task 3: Run E2E test]
  Done
    [Task 0: Review codebase]
```

## 7. TreeView Diagram (Mermaid 11.14+)

```mermaid
treeView-beta
  my-project/
    src/
      index.js
      converter.js
    docker/
      Dockerfile
    package.json
    README.md
```
