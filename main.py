
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi import Request

from pydantic import BaseModel

import uvicorn
import threading
import webbrowser

from pathlib import Path

from algorithms import dijkstra


# =====================================
# 기본 경로 설정
# =====================================

BASE_DIR = Path(__file__).resolve().parent


# =====================================
# FastAPI 설정
# =====================================

app = FastAPI()

app.mount(
    "/static",
    StaticFiles(directory=str(BASE_DIR / "static")),
    name="static"
)

templates = Jinja2Templates(
    directory=str(BASE_DIR / "templates")
)


# =====================================
# 요청 데이터 모델
# =====================================

class GridRequest(BaseModel):
    grid: list[list[int]]


# =====================================
# 메인 페이지
# =====================================

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"request": request}
    )

# =====================================
# 다익스트라 실행 API
# =====================================

@app.post("/api/solve")
async def solve(request: GridRequest):

    grid = request.grid

    # 행렬 검사
    if not grid or not grid[0]:
        raise HTTPException(
            status_code=400,
            detail="행렬이 비어 있습니다."
        )

    N = len(grid)
    M = len(grid[0])

    # 행 길이 검사
    if any(len(row) != M for row in grid):
        raise HTTPException(
            status_code=400,
            detail="행렬의 크기가 일정하지 않습니다."
        )

    # 양의 정수 검사
    if any(
        type(value) is not int or value <= 0
        for row in grid
        for value in row
    ):
        raise HTTPException(
            status_code=400,
            detail="모든 타일은 양의 정수여야 합니다."
        )

    # 다익스트라 실행
    result = dijkstra(grid)

    # 거리 행렬 변환
    distance_matrix = [
        [
            result["distances"][(r, c)]
            for c in range(M)
        ]
        for r in range(N)
    ]

    return {
        "grid": grid,

        "cost": result["cost"],
        "path": result["path"],
        "visited": result["visited"],
        "steps": result["steps"],
        "trace": result["trace"],
        "visited_count": result["visited_count"],
        "distances": distance_matrix

    }


# =====================================
# 서버 실행
# =====================================

if __name__ == "__main__":

    threading.Timer(
        1.5,
        lambda: webbrowser.open("http://127.0.0.1:8001")
    ).start()

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8001
    )
