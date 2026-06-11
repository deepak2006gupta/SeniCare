from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self.connections: dict[int, list[WebSocket]] = {}

    async def connect(self, elder_id: int, websocket: WebSocket) -> None:
        await websocket.accept()
        self.connections.setdefault(elder_id, []).append(websocket)

    def disconnect(self, elder_id: int, websocket: WebSocket) -> None:
        if elder_id in self.connections:
            self.connections[elder_id] = [
                item
                for item in self.connections[elder_id]
                if item is not websocket
            ]

    async def broadcast(self, elder_id: int, payload: dict) -> None:
        stale: list[WebSocket] = []
        for connection in self.connections.get(elder_id, []):
            try:
                await connection.send_json(payload)
            except Exception:
                stale.append(connection)
        for connection in stale:
            self.disconnect(elder_id, connection)


manager = ConnectionManager()
