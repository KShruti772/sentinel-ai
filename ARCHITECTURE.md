{% mermaid %}
graph TB
    subgraph Backend["🔧 Backend (FastAPI)"]
        Main["main.py<br/>FastAPI App"]
        AI["AI Detection Service<br/>YOLOv8 Model"]
        Threat["Threat Engine<br/>Rule-Based Logic"]
        AlertMgr["Alert Manager<br/>In-Memory Storage"]
        VideoProc["Video Processor<br/>Frame Handler"]
        
        Main --> AI
        Main --> Threat
        Main --> AlertMgr
        Main --> VideoProc
    end
    
    subgraph WebSocket["🔗 Real-Time Layer"]
        WS["WebSocket Server<br/>/ws/alerts"]
        REST["REST APIs<br/>/api/alerts"]
    end
    
    subgraph Frontend["🎨 Frontend (React)"]
        App["App.jsx"]
        Dashboard["Dashboard Component"]
        ThreatUI["Threat Indicator"]
        AlertsUI["Alerts Panel"]
        LiveUI["Live Feed"]
        
        App --> Dashboard
        Dashboard --> ThreatUI
        Dashboard --> AlertsUI
        Dashboard --> LiveUI
    end
    
    subgraph Services["📡 Services"]
        WSClient["WebSocket Client"]
        APIClient["API Client"]
    end
    
    Backend --> WS
    Backend --> REST
    
    WS --> WSClient
    REST --> APIClient
    
    WSClient --> Services
    APIClient --> Services
    
    Services --> App
    
    subgraph VideoSource["📹 Video Input"]
        Simulator["Synthetic Stream Simulator"]
    end
    
    Simulator --> VideoProc
    
    style Backend fill:#1a3a52
    style WebSocket fill:#2d5a3d
    style Frontend fill:#4a3a6b
    style Services fill:#3a3a2d
    style VideoSource fill:#5a2d2d
