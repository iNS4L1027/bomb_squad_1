
/* =====================================
   1. HTML 요소 가져오기
===================================== */

const rowsInput = document.getElementById("rows");
const colsInput = document.getElementById("cols");

const minInput = document.getElementById("minValue");
const maxInput = document.getElementById("maxValue");

const generateBtn = document.getElementById("generateBtn");
const solveBtn = document.getElementById("solveBtn");

const gridContainer = document.getElementById("gridContainer");
const resultContainer = document.getElementById("resultContainer");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const speedRange = document.getElementById("speedRange");
const speedValue = document.getElementById("speedValue");
const stepInfo = document.getElementById("stepInfo");


/* =====================================
   2. 전역 변수
===================================== */

let currentGrid = [];

let animationData = null;

let currentStep = 0;

let isPlaying = false;

let animationToken = 0;

let animationFinished = false;


/* =====================================
   3. 행렬 생성
===================================== */

function generateGrid() {

    // 입력값 가져오기
    const N = Number(rowsInput.value);
    const M = Number(colsInput.value);

    const minValue = Number(minInput.value);
    const maxValue = Number(maxInput.value);


    // 입력값 검사
    if (
        !Number.isInteger(N) ||
        !Number.isInteger(M) ||
        N < 2 || N > 10 ||
        M < 2 || M > 10
    ) {
        alert("행렬 크기는 2부터 10까지 입력해 주세요.");
        return;
    }

    if (
        !Number.isInteger(minValue) ||
        !Number.isInteger(maxValue) ||
        minValue < 1 ||
        maxValue < minValue
    ) {
        alert("숫자 범위를 올바르게 입력해 주세요.");
        return;
    }


    // 기존 행렬 초기화
    gridContainer.innerHTML = "";


    // CSS Grid 열 개수 설정
    gridContainer.style.gridTemplateColumns =
        `repeat(${M}, 65px)`;


    // 2차원 배열 생성
    const grid = [];


    // 랜덤 숫자 생성
    for (let i = 0; i < N; i++) {

        const row = [];

        for (let j = 0; j < M; j++) {

            const randomValue =
                Math.floor(
                    Math.random() * (maxValue - minValue + 1)
                ) + minValue;

            row.push(randomValue);
        }

        grid.push(row);
    }


    // 화면에 타일 출력
    for (let i = 0; i < N; i++) {

        for (let j = 0; j < M; j++) {

            const tile = document.createElement("div");

            tile.classList.add("tile");

            // 타일 정보 저장
            tile.dataset.row = i;
            tile.dataset.col = j;
            tile.dataset.value = grid[i][j];


            // 숫자 표시
            const value = document.createElement("span");

            value.classList.add("tile-value");
            value.textContent = grid[i][j];

            tile.appendChild(value);


            // 시작 지점
            if (i === 0 && j === 0) {

                tile.classList.add("start");

                const label = document.createElement("span");

                label.classList.add("tile-label");
                label.textContent = "택배";

                tile.appendChild(label);
            }


            // 도착 지점
            if (i === N - 1 && j === M - 1) {

                tile.classList.add("end");

                const label = document.createElement("span");

                label.classList.add("tile-label");
                label.textContent = "수취인";

                tile.appendChild(label);
            }


            gridContainer.appendChild(tile);
        }
    }


    // 현재 행렬 저장
    currentGrid = grid;

    // 이전 분석 결과 초기화
    animationData = null;
    resetAnimation();

    resultContainer.innerHTML =
        "<p>새로운 행렬이 생성되었습니다. 최단 경로 분석을 실행해 주세요.</p>";

    console.log("생성된 행렬:", currentGrid);
    updateCodeLine(null, "실행 단계: 대기 중");
}


/* =====================================
   4. 경로 좌표 변환
===================================== */

function formatPath(path) {

    return path
        .map(([r, c]) => `(${r + 1}, ${c + 1})`)
        .join(" → ");
}


/* =====================================
   5. 최단 경로 분석
===================================== */

async function solveAlgorithm() {

    if (currentGrid.length === 0) {
        alert("먼저 행렬을 생성해 주세요.");
        return;
    }

    solveBtn.disabled = true;

    try {

        const response = await fetch("/api/solve", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                grid: currentGrid
            })

        });


        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "알고리즘 실행에 실패했습니다."
            );
        }


        // 애니메이션 데이터 저장
        animationData = data;

        resetAnimation();


        // 결과 출력

        resultContainer.innerHTML = `
        
            <h3>다익스트라 알고리즘 분석 결과</h3>
        
            <div class="result-summary">
        
                <div class="result-card">
                    <span>최소 비용</span>
                    <strong class="cost">${data.cost}</strong>
                </div>
        
                <div class="result-card">
                    <span>탐색 타일 수</span>
                    <strong class="visited-count">${data.visited_count}개</strong>
                </div>
        
            </div>
        
            <div class="result-path">
        
                <h4>최단 경로</h4>
        
                <p>${formatPath(data.path)}</p>
        
            </div>
        
            <div class="result-footer">
                전체 타일 ${currentGrid.length * currentGrid[0].length}개 중
                ${data.visited_count}개 탐색
            </div>
        
        `;


    } catch (error) {

        console.error("분석 오류:", error);

        alert("오류: " + error.message);

    } finally {

        solveBtn.disabled = false;

    }
}


/* =====================================
   6. 타일 요소 가져오기
===================================== */

function getTile(row, col) {

    return gridContainer.querySelector(
        `.tile[data-row="${row}"][data-col="${col}"]`
    );
}


/* =====================================
   7. 애니메이션 초기화
===================================== */

function resetAnimation() {

    // 실행 중인 애니메이션 중단
    animationToken++;

    isPlaying = false;

    currentStep = 0;

    animationFinished = false;


    // 모든 타일 색상 초기화
    const tiles = gridContainer.querySelectorAll(".tile");

    tiles.forEach(tile => {

        tile.classList.remove(
            "visited",
            "path",
            "current",
            "moving"
        );

    });


    stepInfo.textContent = "탐색 대기 중";

    playBtn.textContent = "▶ 재생";
}


/* =====================================
   8. 탐색 단계 표시
===================================== */


function showAnimationStep(step) {

    // 이전 현재 타일 제거
    const tiles = gridContainer.querySelectorAll(".tile");

    tiles.forEach(tile => {
        tile.classList.remove("current");
    });

    // 방문 완료 타일 표시
    step.visited.forEach(([r, c]) => {
        const tile = getTile(r, c);

        if (tile) {
            tile.classList.add("visited");
        }
    });

    // 현재 타일 표시
    const [r, c] = step.current;
    const currentTile = getTile(r, c);

    if (currentTile) {
        currentTile.classList.remove("visited");
        currentTile.classList.add("current");
    }

    // 실제 방문 타일 기준 진행 상황
    stepInfo.textContent =
        `탐색 ${step.stepNumber} / ${animationData.visited.length} | ` +
        `현재 위치: (${r + 1}, ${c + 1}) | ` +
        `누적 비용: ${step.cost}`;
}



/* =====================================
   9. 최종 경로 표시
===================================== */

async function showFinalPath(token) {

    // 기존 탐색 표시 제거
    const tiles = gridContainer.querySelectorAll(".tile");

    tiles.forEach(tile => {

        tile.classList.remove(
            "visited",
            "current",
            "moving"
        );

    });


    // 최단 경로 순서대로 표시
    for (const [r, c] of animationData.path) {

        if (token !== animationToken) return;

        const tile = getTile(r, c);

        if (tile) {

            tile.classList.add("path");
            tile.classList.add("moving");

        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }


    if (token !== animationToken) return;


    // 이동 표시 제거
    tiles.forEach(tile => {
        tile.classList.remove("moving");
    });


    stepInfo.textContent =
        `탐색 완료! 최단 경로 비용: ${animationData.cost}`;

    animationFinished = true;

    isPlaying = false;

    playBtn.textContent = "▶ 재생";
}


/* =====================================
   10. 애니메이션 재생
===================================== */


async function playAnimation() {
    if (!animationData || !animationData.trace) {
        alert("먼저 최단 경로 분석을 실행해 주세요.");
        return;
    }

    if (isPlaying) return;

    if (animationFinished) {
        resetAnimation();
    }

    isPlaying = true;
    stepInfo.textContent = stepInfo.textContent.replace(
    /(\s*\(일시정지\))+$/g,
    ""
    );
    animationToken++;

    const token = animationToken;
    const trace = animationData.trace;

    // 실제 방문 타일 진행 횟수
    let visitedStep = 0;

    for (let i = currentStep; i < trace.length; i++) {
        if (token !== animationToken) return;

        const event = trace[i];

        // 오른쪽 Python 코드는 모든 실행 단계 표시
        updateCodeLine(
            event.code_line,
            event.message
        );

        // 실제 방문 처리 단계에서만 왼쪽 행렬 갱신
        if (event.code_line === 21) {
            visitedStep++;

            showAnimationStep({
                ...event,
                stepNumber: visitedStep
            });
        }

        currentStep = i + 1;

        const currentSpeed = Number(speedRange.value);
        const currentDelay = 2100 - currentSpeed * 200;

        await new Promise(resolve =>
            setTimeout(resolve, currentDelay)
        );
    }

    if (token !== animationToken) return;

    await showFinalPath(token);

    if (token !== animationToken) return;

    updateCodeLine(34, "최단 경로 계산 완료");

    isPlaying = false;
    animationFinished = true;
}



/* =====================================
   11. 애니메이션 일시정지
===================================== */

function pauseAnimation() {

    if (!isPlaying) return;

    isPlaying = false;

    // 실행 중인 비동기 애니메이션 중단
    animationToken++;

    playBtn.textContent = "▶ 재생";

    stepInfo.textContent = stepInfo.textContent.replace(
        /(\s*\(일시정지\))+$/g,
        ""
    ) + " (일시정지)";
}


/* =====================================
   12. 이벤트 연결
===================================== */

function updateCodeLine(line, message = "") {
    document.querySelectorAll(".code-line").forEach(element => {
        element.classList.remove("active");
    });

    if (line !== null) {
        const activeLine = document.querySelector(
            `.code-line[data-line="${line}"]`
        );

        if (activeLine) {
            activeLine.classList.add("active");
        }
    }

    const codeStatus = document.getElementById("codeStatus");
    const codeStep = document.getElementById("codeStep");

    if (codeStatus) {
        codeStatus.textContent = line === null ? "대기 중" : "실행 중";
    }

    if (codeStep) {
        codeStep.textContent = message || "실행 단계: 대기 중";
    }
}


// 행렬 생성
generateBtn.addEventListener("click", generateGrid);


// 최단 경로 분석
solveBtn.addEventListener("click", solveAlgorithm);


// 애니메이션 재생
playBtn.addEventListener("click", playAnimation);


// 애니메이션 일시정지
pauseBtn.addEventListener("click", pauseAnimation);


// 애니메이션 초기화
resetBtn.addEventListener("click", resetAnimation);


// 속도 조절
speedRange.addEventListener("input", () => {

    speedValue.textContent = speedRange.value;

});


// =====================================
// 최초 실행
// =====================================

generateGrid();
