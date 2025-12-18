// 현재 지갑(통장)에 남은 돈을 기억하는 변수입니다.
// 프로그램이 처음 시작될 때는 0원으로 시작합니다.
let currentBalance = 0;

// 사용자가 '입력' 버튼을 클릭하면 이 함수가 실행됩니다.
function addTransaction() {

//화면에 있는 입력칸들을 자바스크립트로 데려오기
    // "HTML 화면에 있는 id가 'dateInput'인 녀석을 찾아서 dateInput이라고 부르겠다"는 뜻입니다.
    const dateInput = document.getElementById('dateInput');       // 날짜 입력칸
    const descInput = document.getElementById('descInput');       // 내용 입력칸
    const incomeInput = document.getElementById('incomeInput');   // 수입 입력칸
    const expenseInput = document.getElementById('expenseInput'); // 지출 입력칸
    const tableBody = document.getElementById('accountTableBody'); // 가계부 표의 몸통 부분

//사용자가 칸에 적은 실제 내용 가져오기
    const date = dateInput.value;  // 날짜 칸에 적힌 값
    const desc = descInput.value;  // 내용 칸에 적힌 값
    
    // 컴퓨터는 입력칸에 적힌 숫자를 '글자'로 착각할 수 있어서,
    // 확실하게 계산 가능한 '숫자(Number)'로 바꿔서 가져옵니다.
    const income = Number(incomeInput.value); 
    const expense = Number(expenseInput.value);

//필수 입력 확인 (유효성 검사)
    // 날짜나 내용 중 하나라도 비어있다면?
    if(date === "" || desc === "") {
        alert("날짜와 내용을 입력해주세요!"); // 경고창을 띄우고
        return; // 여기서 함수를 강제로 종료합니다.
    }

//잔고 계산핵심
    // 내 잔고 = 현재 잔고 + 들어온 돈(수입) - 나간 돈(지출)
    currentBalance = currentBalance + income - expense;
//가계부 표에 들어갈 '새로운 한 줄' 만들기
    const newRow = document.createElement('tr'); // 표의 행(tr)을 하나 만듭니다.

    // 그 줄 안에 들어갈 내용을 HTML로 작성합니다.
    // toLocaleString()은 숫자 1000을 보기 좋게 "1,000"으로 바꿔주는 기능입니다.
    // ${income === 0 ? '-' : ...} 부분은 "금액이 0원이면 그냥 '-'로 표시해라"라는 뜻입니다.
    newRow.innerHTML = `
        <td>${date}</td>
        <td>${desc}</td>                       
        <td style="color: blue">${income === 0 ? '-' : income.toLocaleString()}</td>
        <td style="color: red">${expense === 0 ? '-' : expense.toLocaleString()}</td>
        <td><b>${currentBalance.toLocaleString()}</b></td>`;
//화면에 표시하기
    // 방금 만든 새 줄(newRow)을 표(tableBody)의 '맨 앞(prepend)'에 끼워 넣습니다.
    // 최신 내역이 위로 올라옵니다
    tableBody.prepend(newRow);

//뒷정리 (입력칸 비우기)
    // 다음 내용을 또 입력해야 하니까, 방금 쓴 내용들은 지우개로 지워줍니다.
    descInput.value = "";    // 내용 지우기
    incomeInput.value = "";  // 수입 지우기
    expenseInput.value = ""; // 지출 지우기
    
    // 마우스를 다시 '내용' 입력칸으로 옮겨줘서 바로 타이핑할 수 있게 합니다.
    descInput.focus(); 
}