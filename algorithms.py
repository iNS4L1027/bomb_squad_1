
import heapq


# =====================================
# 다익스트라 알고리즘
# =====================================


import heapq


def dijkstra(grid):
    N = len(grid)
    M = len(grid[0])

    start = (0, 0)
    end = (N - 1, M - 1)

    distances = {
        (r, c): float("inf")
        for r in range(N)
        for c in range(M)
    }

    previous = {}
    visited = []
    steps = []
    trace = []
    pq = []

    distances[start] = grid[0][0]
    heapq.heappush(pq, (grid[0][0], start))

    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while pq:
        current_cost, current = heapq.heappop(pq)

        trace.append({
            "code_line": 16,
            "current": current,
            "cost": current_cost,
            "visited": visited.copy(),
            "message": f"우선순위 큐에서 {current} 선택"
        })

        if current in visited:
            trace.append({
                "code_line": 18,
                "current": current,
                "cost": current_cost,
                "visited": visited.copy(),
                "message": "이미 방문한 타일인지 확인"
            })
            continue

        visited.append(current)

        trace.append({
            "code_line": 21,
            "current": current,
            "cost": current_cost,
            "visited": visited.copy(),
            "message": f"{current} 타일 방문 처리"
        })

        steps.append({
            "current": current,
            "cost": current_cost,
            "visited": visited.copy()
        })

        if current == end:
            trace.append({
                "code_line": 23,
                "current": current,
                "cost": current_cost,
                "visited": visited.copy(),
                "message": "목적지에 도착했습니다."
            })
            break

        r, c = current

        for dr, dc in directions:
            nr, nc = r + dr, c + dc

            if not (0 <= nr < N and 0 <= nc < M):
                continue

            neighbor = (nr, nc)

            if neighbor in visited:
                continue

            new_cost = current_cost + grid[nr][nc]

            trace.append({
                "code_line": 27,
                "current": current,
                "cost": current_cost,
                "visited": visited.copy(),
                "message": f"{neighbor} 타일의 새로운 비용 계산: {new_cost}"
            })

            if new_cost < distances[neighbor]:
                distances[neighbor] = new_cost
                previous[neighbor] = current

                heapq.heappush(pq, (new_cost, neighbor))

                trace.append({
                    "code_line": 30,
                    "current": current,
                    "cost": current_cost,
                    "visited": visited.copy(),
                    "message": f"{neighbor} 타일의 최소 비용 갱신"
                })

    path = []

    if distances[end] != float("inf"):
        current = end

        while current != start:
            path.append(current)
            current = previous[current]

        path.append(start)
        path.reverse()

    trace.append({
        "code_line": 34,
        "current": end,
        "cost": distances[end],
        "visited": visited.copy(),
        "message": "최단 경로 계산 완료"
    })


    return {
        "cost": distances[end],
        "path": path,
        "visited": visited,
        "visited_count": len(visited),
        "steps": steps,
        "trace": trace,
        "distances": {
            key: value if value != float("inf") else None
            for key, value in distances.items()
        }
    }

