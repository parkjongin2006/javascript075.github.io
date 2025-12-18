/* ============================================================
   [1] 전역 변수 및 데이터 설정 영역
   - 앱 전체에서 공유해서 사용할 데이터와 날짜 정보를 저장합니다.
   ============================================================ */
// 현재 화면에 보여줄 날짜 기준 (기본값: 오늘)
let currentDate = new Date();        

// 사용자가 클릭해서 선택한 날짜의 고유 키 (예: "2024-10-05")
let selectedDateKey = null;          

// 모든 일정과 기분 데이터를 저장하는 객체 
// 구조 예시: { "2024-10-05": { todos: [{text: "공부", done: false}], mood: "😀" } }
let plannerData = {};                

/* ============================================================
   [2] DOM 요소 선택 영역
   - HTML 태그들을 자바스크립트로 가져와서 변수에 담아둡니다.
   - 이후 이 변수들을 통해 화면을 조작(글자 변경, 스타일 변경 등)합니다.
   ============================================================ */
const monthTitle = document.querySelector("#month-title");       // 달력 상단 "2024년 10월" 표시부
const calendarDays = document.querySelector("#calendar-days");   // 날짜 칸들이 들어갈 그리드 영역
const selectedDateTitle = document.querySelector("#selected-date-title"); // 우측 상세 영역의 날짜 제목
const todoList = document.querySelector("#todo-list");           // 할 일 목록 리스트 (ul)
const rateValue = document.querySelector("#rate-value");         // 달성률 표시 텍스트 ("80%")
const moodText = document.querySelector("#mood-selected-text");  // 선택된 기분 텍스트
const todoInput = document.querySelector("#todo-input");         // 할 일 입력창
const addTodoBtn = document.querySelector("#add-todo-btn");      // 할 일 추가 버튼
const prevBtn = document.querySelector("#prev-month");           // 이전 달 버튼
const nextBtn = document.querySelector("#next-month");           // 다음 달 버튼

/* ============================================================
   [3] 유틸리티(도구) 함수 영역
   - 날짜 포맷팅 등 반복적으로 쓰이는 계산 로직입니다.
   ============================================================ */

/**
 * 기능: 연, 월, 일을 받아서 데이터 저장 키로 쓸 문자열("YYYY-MM-DD")로 변환
 * 목적: plannerData 객체에서 해당 날짜의 데이터를 쉽게 찾기 위함
 */
function formatDateKey(year, month, day) {
  let m = month + 1; // 자바스크립트 월은 0부터 시작하므로 +1
  let d = day;
  
  // 10보다 작으면 앞에 '0'을 붙여서 두 자리를 맞춤 (예: 5 -> 05)
  if (m < 10) { m = "0" + m; }
  if (d < 10) { d = "0" + d; }
  
  return year + "-" + m + "-" + d;
}

/**
 * 기능: 현재 설정된 currentDate를 기준으로 달력 상단 제목(년/월) 업데이트
 */
function updateMonthTitle() {
  let year = currentDate.getFullYear();
  let month = currentDate.getMonth() + 1;
  monthTitle.textContent = year + "년 " + month + "월";
}

/* ============================================================
   [4] 달력 렌더링(그리기) 영역
   - 현재 월에 맞춰 1일부터 말일까지 칸을 생성하고 화면에 표시합니다.
   ============================================================ */
function renderCalendar() {
  let year = currentDate.getFullYear();
  let month = currentDate.getMonth();

  updateMonthTitle(); // 상단 제목 갱신

  // 이달의 1일과 마지막 날 정보를 구함
  let firstDay = new Date(year, month, 1);
  let lastDay = new Date(year, month + 1, 0); // 다음달의 0일 = 이번달의 마지막 날
  let startWeekDay = firstDay.getDay();       // 1일이 무슨 요일인지 (0:일요일 ~ 6:토요일)
  let totalDays = lastDay.getDate();          // 이번달이 며칠까지 있는지 (28, 30, 31 등)

  // 달력 격자(Grid) 칸 수 계산 (시작 요일 빈칸 + 총 날짜 수)
  let totalCells = startWeekDay + totalDays;
  
  // 달력 모양을 예쁘게 맞추기 위해 7의 배수가 되도록 칸을 늘림
  while (totalCells % 7 !== 0) {
    totalCells++;
  }

  let htmlString = ""; // HTML 코드를 담을 문자열 변수

  // for문을 돌면서 달력의 각 칸(날짜)을 생성
  for (let i = 0; i < totalCells; i++) {
    // 날짜가 없는 빈 칸 (앞쪽 빈공간 or 뒤쪽 빈공간)
    if (i < startWeekDay || i >= startWeekDay + totalDays) {
      htmlString += '<div class="day disabled"></div>'; 
    } else {
      // 실제 날짜가 있는 칸
      let dayNumber = i - startWeekDay + 1;
      let dateKey = formatDateKey(year, month, dayNumber); // 식별키 생성
      
      // 저장된 데이터(일정, 기분)가 있는지 확인
      let dayData = plannerData[dateKey];
      let rateDisplay = "";  // 달성률 표시용 HTML
      let moodDisplay = "";  // 기분 이모티콘 표시용 HTML
      let todoSummary = "";  // 할 일 요약(점) 표시용 HTML

      if (dayData) {
        // 1. 달성률이 있으면 표시
        let rate = calcCompletionRate(dayData);
        if (rate > 0) {
          rateDisplay = '<div class="day-rate">' + rate + '%</div>';
        }
        // 2. 기분이 기록되어 있으면 이모티콘 표시
        if (dayData.mood) {
          moodDisplay = '<div class="day-mood">' + dayData.mood + '</div>';
        }
        // 3. 할 일이 있으면 최대 2개까지 미리보기(요약) 표시
        if (dayData.todos && dayData.todos.length > 0) {
            let pills = "";
            let count = 0;
            for(let k=0; k<dayData.todos.length; k++) {
                if(k < 2) { // 2개까지만 보여줌
                    let text = dayData.todos[k].text;
                    if(text.length > 6) text = text.substring(0,6) + "..."; // 글자수 제한
                    pills += '<div class="day-todo-pill">' + text + '</div>';
                }
                count++;
            }
            // 2개 넘어가면 "+ N개 더" 표시
            if(count > 2) {
                pills += '<div class="day-todo-more">+ ' + (count - 2) + '개 더</div>';
            }
            todoSummary = '<div class="day-todos">' + pills + '</div>';
        }
      }

      // '오늘' 날짜인지 확인해서 테두리 강조
      let today = new Date();
      let borderStyle = "";
      if (year === today.getFullYear() && month === today.getMonth() && dayNumber === today.getDate()) {
        borderStyle = ' style="border-color: #d4d4ff;"';
      }

      // 현재 사용자가 '선택한' 날짜인지 확인해서 배경색 강조
      let selectedClass = "";
      if (selectedDateKey === dateKey) {
        selectedClass = " selected";
      }

      // 최종적으로 해당 날짜 칸의 HTML 조립
      htmlString += '<div class="day' + selectedClass + '" id="' + dateKey + '"' + borderStyle + '>';
      htmlString +=   '<div class="day-number">' + dayNumber + '</div>';
      htmlString +=   rateDisplay;
      htmlString +=   todoSummary;
      htmlString +=   moodDisplay;
      htmlString += '</div>';
    }
  }

  // 완성된 HTML을 화면에 집어넣음
  calendarDays.innerHTML = htmlString;

  // [중요] 동적으로 생성된 날짜 칸들에 '클릭 이벤트' 연결
  const days = document.querySelectorAll(".day");
  days.forEach((dayEl) => {
    if (!dayEl.classList.contains("disabled")) { // 빈 칸이 아니면
      dayEl.addEventListener("click", function () {
        selectDate(dayEl.id); // 클릭 시 해당 날짜 선택 함수 실행
      });
    }
  });
}

/* ============================================================
   [5] 날짜 선택 및 상세 보기 기능
   - 달력에서 날짜를 클릭했을 때 우측 영역을 갱신합니다.
   ============================================================ */
function selectDate(dateKey) {
  selectedDateKey = dateKey; // 전역 변수에 선택된 날짜 저장
  
  // 우측 상단 제목 변경
  selectedDateTitle.textContent = dateKey + " 의 계획";

  // 데이터가 없는 날짜라면 빈 객체로 초기화
  if (!plannerData[dateKey]) {
    plannerData[dateKey] = { todos: [], mood: null };
  }

  // 달력 다시 그리기 (선택된 날짜 스타일 적용을 위해)
  renderCalendar();
  
  // 우측 상세 내용(할 일 목록, 기분, 달성률) 업데이트
  renderTodoList(plannerData[dateKey]);
  renderMood(plannerData[dateKey]);
  updateRateBox(plannerData[dateKey]);
}

/* ============================================================
   [6] 통계(달성률) 계산 기능
   - 완료된 할 일 개수를 세어 퍼센트로 반환합니다.
   ============================================================ */
function calcCompletionRate(dayData) {
  if (!dayData.todos || dayData.todos.length === 0) {
    return 0;
  }
  let doneCount = 0;
  for (let i = 0; i < dayData.todos.length; i++) {
    if (dayData.todos[i].done) {
      doneCount++; // 완료된 항목 카운트
    }
  }
  // (완료 / 전체) * 100 -> 반올림
  return Math.round((doneCount / dayData.todos.length) * 100);
}

function updateRateBox(dayData) {
  let rate = calcCompletionRate(dayData);
  rateValue.textContent = rate + "%";
}

/* ============================================================
   [7] To-Do List 관리 (그리기, 체크, 삭제)
   - 우측의 할 일 목록을 관리합니다.
   ============================================================ */
function renderTodoList(dayData) {
  let html = "";
  
  // 데이터에 있는 할 일 목록을 반복해서 HTML 리스트 생성
  for (let i = 0; i < dayData.todos.length; i++) {
    let todo = dayData.todos[i];
    let checked = todo.done ? "checked" : ""; // 완료 여부에 따라 체크박스 상태 결정
    let doneClass = todo.done ? " done" : ""; // 완료 시 취소선 스타일 클래스 추가
    
    html += '<li class="todo-item">';
    html +=   '<div class="todo-left">';
    html +=     '<input type="checkbox" id="check-' + i + '" ' + checked + '>';
    html +=     '<span class="todo-text' + doneClass + '">' + todo.text + '</span>';
    html +=   '</div>';
    html +=   '<button class="delete-btn" id="del-' + i + '">삭제</button>';
    html += '</li>';
  }

  todoList.innerHTML = html;

  // 1. 체크박스 클릭 이벤트 (완료 처리)
  const checkInputs = todoList.querySelectorAll("input[type='checkbox']");
  for(let k=0; k<checkInputs.length; k++) {
      checkInputs[k].addEventListener('change', function() {
          dayData.todos[k].done = checkInputs[k].checked; // 데이터 업데이트
          renderTodoList(dayData); // 리스트 다시 그리기
          renderCalendar(); // 달력(요약) 업데이트
          updateRateBox(dayData); // 달성률 업데이트
      });
  }

  // 2. 삭제 버튼 클릭 이벤트 (항목 삭제)
  const delBtns = todoList.querySelectorAll(".delete-btn");
  for(let k=0; k<delBtns.length; k++) {
      delBtns[k].addEventListener('click', function() {
          // 배열에서 해당 항목 제거 (splice 대신 for문과 push로 구현된 방식)
          let newTodos = [];
          for(let j=0; j<dayData.todos.length; j++) {
              if (j !== k) {
                  newTodos.push(dayData.todos[j]);
              }
          }
          dayData.todos = newTodos; // 데이터 교체
          
          // 화면 갱신
          renderTodoList(dayData);
          renderCalendar();
          updateRateBox(dayData);
      });
  }
}

/* ============================================================
   [8] 기분(Mood) 관리 기능
   - 이모티콘 버튼 클릭 시 상태를 저장하고 화면을 갱신합니다.
   ============================================================ */
function renderMood(dayData) {
  const moodButtons = document.querySelectorAll(".mood-btn");
  
  // 모든 버튼의 선택 스타일 제거 (초기화)
  for (let i = 0; i < moodButtons.length; i++) {
    moodButtons[i].classList.remove("selected");
  }

  if (dayData.mood) {
    // 저장된 기분과 일치하는 버튼을 찾아 'selected' 스타일 추가
    for (let i = 0; i < moodButtons.length; i++) {
      if (moodButtons[i].textContent === dayData.mood) {
         moodButtons[i].classList.add("selected");
      }
    }
    moodText.textContent = "오늘의 기분: " + dayData.mood;
  } else {
    moodText.textContent = "아직 선택된 기분이 없습니다.";
  }
}

/* ============================================================
   [9] 할 일 추가 기능
   - 입력창의 텍스트를 읽어 배열에 추가합니다.
   ============================================================ */
function addTodo() {
  // 날짜가 선택되지 않았으면 경고
  if (!selectedDateKey) {
    alert("먼저 달력에서 날짜를 선택하세요!");
    return;
  }

  let text = todoInput.value; // 입력된 값 가져오기
  if (text === "") return;    // 빈 값이면 무시

  // 해당 날짜 데이터가 없으면 생성
  if (!plannerData[selectedDateKey]) {
    plannerData[selectedDateKey] = { todos: [], mood: null };
  }

  // 할 일 목록 배열에 새 객체 추가 (기본값: 완료 false)
  plannerData[selectedDateKey].todos.push({ text: text, done: false });
  todoInput.value = ""; // 입력창 비우기
  
  // 화면 갱신
  renderTodoList(plannerData[selectedDateKey]);
  renderCalendar();
  updateRateBox(plannerData[selectedDateKey]);
}

/* ============================================================
   [10] 프로그램 시작 및 이벤트 연결
   - 웹 페이지가 로드되면 실행되는 초기화 코드입니다.
   ============================================================ */
window.addEventListener("DOMContentLoaded", function () {
  renderCalendar(); // 처음에 달력을 한번 그림

  // 기분 버튼 클릭 이벤트 처리
  const moodButtons = document.querySelectorAll(".mood-btn");
  moodButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      if (!selectedDateKey) {
        alert("먼저 달력에서 날짜를 선택하세요!");
        return;
      }
      let mood = this.textContent; // 클릭한 이모티콘 가져오기
      
      // 데이터 저장
      if (!plannerData[selectedDateKey]) {
        plannerData[selectedDateKey] = { todos: [], mood: null };
      }
      plannerData[selectedDateKey].mood = mood;
      
      renderMood(plannerData[selectedDateKey]);
      renderCalendar(); // 달력에도 기분 표시 갱신
    });
  });

  // 이전 달/다음 달 이동 버튼
  prevBtn.addEventListener("click", function () {
    currentDate.setMonth(currentDate.getMonth() - 1);
    // 달이 바뀌면 선택 상태 초기화
    selectedDateKey = null;
    selectedDateTitle.textContent = "날짜를 선택하세요";
    todoList.innerHTML = "";
    rateValue.textContent = "0%";
    moodText.textContent = "아직 선택된 기분이 없습니다.";
    renderCalendar();
  });

  nextBtn.addEventListener("click", function () {
    currentDate.setMonth(currentDate.getMonth() + 1);
    selectedDateKey = null;
    selectedDateTitle.textContent = "날짜를 선택하세요";
    todoList.innerHTML = "";
    rateValue.textContent = "0%";
    moodText.textContent = "아직 선택된 기분이 없습니다.";
    renderCalendar();
  });

  // 할 일 추가 버튼 클릭 및 엔터키 입력 처리
  addTodoBtn.addEventListener("click", addTodo);
  todoInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      addTodo();
    }
  });
});