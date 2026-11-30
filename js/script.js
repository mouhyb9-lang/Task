// ===== 1. كلاس الطالب =====
class Student {
  constructor(id, name, grades, attendance) {
    this.id = id;
    this.name = name;
    this.grades = grades;
    this.attendance = attendance;
  }

  // حساب المتوسط باستخدام reduce
  calculateAverage() {
    const total = this.grades.reduce((sum, grade) => sum + grade, 0);
    return total / this.grades.length;
  }

  // التقدير بالحروف
  getGrade(average) {
    if (average >= 90) return "A";
    else if (average >= 80) return "B";
    else if (average >= 70) return "C";
    else if (average >= 60) return "D";
    else if (average >= 50) return "E";
    else return "F";
  }

  // النتيجة النهائية
  getFinalResult() {
    const average = this.calculateAverage();
    if (average >= 50 && this.attendance >= 75) {
      return "ناجح";
    }
    return "يحتاج مراجعة";
  }
}

// ===== 2. المصفوفة الرئيسية (تبدأ فاضية، وانت اللي بتضيف) =====
const studentsList = [];

// ===== 3. لجنة الرأفة =====
function getLeniency() {
  // الاستخراج: المتوسط من 40 إلى أقل من 50
  const strugglingStudents = studentsList.filter((student) => {
    const avg = student.calculateAverage();
    return avg >= 40 && avg < 50;
  });

  // المعالجة: إضافة 5 درجات رأفة
  const leniencyResults = strugglingStudents.map((student) => ({
    id: student.id,
    name: student.name,
    oldAverage: student.calculateAverage(),
    newAverage: student.calculateAverage() + 5,
  }));

  // التحليل: جمع المتوسطات الجديدة
  const totalNewAverages = leniencyResults.reduce((sum, s) => sum + s.newAverage, 0);

  // متوسط الرأفة مع درع الحماية من القسمة على صفر
  const leniencyAverage =
    leniencyResults.length > 0 ? totalNewAverages / leniencyResults.length : 0;

  return { leniencyResults, leniencyAverage };
}

// ===== 4. طباعة التقرير في الـ Console =====
function printReport() {
  console.clear();

  if (studentsList.length === 0) {
    console.log("لا يوجد طلاب. أضف طلاب أولاً.");
    return;
  }

  console.log("===== تقرير الطلاب =====");
  studentsList.forEach((student) => {
    const avg = student.calculateAverage();
    console.log(
      `الاسم: ${student.name} | المتوسط: ${avg.toFixed(2)} | التقدير: ${student.getGrade(avg)} | النتيجة: ${student.getFinalResult()}`
    );
  });

  const { leniencyResults, leniencyAverage } = getLeniency();

  console.log("===== الطلاب المتعثرون بعد الرأفة =====");
  console.log(leniencyResults);

  console.log("===== متوسط الطلاب المتعثرين بعد التعديل =====");
  console.log(leniencyAverage.toFixed(2));
}

// ===== 5. عرض الصفحة =====
const form = document.getElementById("studentForm");
const tbody = document.getElementById("tbody");
const msg = document.getElementById("msg");
const lenBox = document.getElementById("lenBox");

function cell(tr, content) {
  const td = document.createElement("td");
  if (content instanceof Node) td.appendChild(content);
  else td.textContent = content;
  tr.appendChild(td);
}

function badge(text, cls) {
  const span = document.createElement("span");
  span.className = cls;
  span.textContent = text;
  return span;
}

function renderTable() {
  tbody.innerHTML = "";

  if (studentsList.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.className = "empty";
    td.textContent = "لا يوجد طلاب بعد. أضف أول طالب من النموذج بالأعلى ☝️";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  let pass = 0;
  studentsList.forEach((s) => {
    const avg = s.calculateAverage();
    const grade = s.getGrade(avg);
    const result = s.getFinalResult();
    if (result === "ناجح") pass++;

    const tr = document.createElement("tr");
    cell(tr, s.id);
    cell(tr, s.name);
    cell(tr, s.grades.join(" - "));
    cell(tr, s.attendance + "%");
    cell(tr, avg.toFixed(2));
    cell(tr, badge(grade, "badge g" + grade));
    cell(tr, badge(result, result === "ناجح" ? "pass" : "review"));
    tbody.appendChild(tr);
  });

  document.getElementById("cCount").textContent = studentsList.length;
  document.getElementById("cPass").textContent = pass;
  document.getElementById("cReview").textContent = studentsList.length - pass;

  // صندوق الرأفة
  const { leniencyResults, leniencyAverage } = getLeniency();
  if (leniencyResults.length > 0) {
    lenBox.style.display = "block";
    lenBox.innerHTML = "";
    const h = document.createElement("h3");
    h.textContent = "🤝 لجنة الرأفة (+5 درجات)";
    lenBox.appendChild(h);
    leniencyResults.forEach((r) => {
      const p = document.createElement("div");
      p.textContent = `${r.name}: ${r.oldAverage.toFixed(2)} ← ${r.newAverage.toFixed(2)}`;
      lenBox.appendChild(p);
    });
    const avgLine = document.createElement("strong");
    avgLine.textContent = `متوسط المتعثرين بعد التعديل: ${leniencyAverage.toFixed(2)}`;
    lenBox.appendChild(avgLine);
  } else {
    lenBox.style.display = "none";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  msg.textContent = "";

  const id = Number(document.getElementById("id").value);
  const name = document.getElementById("name").value.trim();
  const grades = ["g1", "g2", "g3"].map((k) => Number(document.getElementById(k).value));
  const attendance = Number(document.getElementById("attendance").value);

  if (!name) { msg.textContent = "اكتب اسم الطالب."; return; }
  if (studentsList.some((s) => s.id === id)) { msg.textContent = "رقم الجلوس ده موجود قبل كده."; return; }
  if (grades.some((g) => g < 0 || g > 100) || attendance < 0 || attendance > 100) {
    msg.textContent = "الدرجات ونسبة الحضور لازم تكون بين 0 و 100.";
    return;
  }

  studentsList.push(new Student(id, name, grades, attendance));
  renderTable();
  form.reset();
  document.getElementById("id").focus();
});

document.getElementById("reportBtn").addEventListener("click", printReport);

document.getElementById("clearBtn").addEventListener("click", () => {
  studentsList.length = 0;
  renderTable();
  console.clear();
});

renderTable();
